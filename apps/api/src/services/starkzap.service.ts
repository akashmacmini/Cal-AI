// StarkZap SDK integration - supports both mock mode and real SDK mode
// Set STARKZAP_MOCK=true in env for development without the SDK
// When STARKZAP_MOCK=true, all operations return mock data without importing starkzap

const MOCK_MODE = process.env.STARKZAP_MOCK !== 'false';
const SERVER_URL = process.env.SERVER_URL || 'http://localhost:3001';
const BASE_APY = 4.5;

// Mock validator data matching the real starkzap SDK shape
const MOCK_VALIDATORS = [
  { name: 'Keplr', stakerAddress: '0xkeplr_staker', logoUrl: '' },
  { name: 'Nethermind', stakerAddress: '0xnethermind_staker', logoUrl: '' },
  { name: 'Chorus One', stakerAddress: '0xchorus_staker', logoUrl: '' },
];

// Lazy-loaded SDK references (only populated in real mode)
let _sdk: any = null;
let _starkzapModule: any = null;

async function loadSDK() {
  if (_starkzapModule) return _starkzapModule;
  _starkzapModule = await import('starkzap');
  return _starkzapModule;
}

async function getSDKInstance() {
  if (_sdk) return _sdk;
  const { StarkSDK } = await loadSDK();
  const NETWORK = (process.env.STARKZAP_NETWORK as 'sepolia' | 'mainnet') || 'sepolia';
  const PAYMASTER_PROXY_URL = process.env.PAYMASTER_PROXY_URL || '';
  _sdk = new StarkSDK({
    network: NETWORK,
    paymaster: { nodeUrl: PAYMASTER_PROXY_URL },
  });
  return _sdk;
}

export async function getValidators() {
  if (MOCK_MODE) return MOCK_VALIDATORS;
  const mod = await loadSDK();
  const validators = [
    mod.sepoliaValidators.KEPLR,
    mod.sepoliaValidators.NETHERMIND,
    mod.sepoliaValidators.CHORUS_ONE,
  ];
  return validators;
}

// Re-export for routes that need validator list synchronously in mock mode
export const VALIDATORS = MOCK_VALIDATORS;

export class StarkZapService {
  private static instance: StarkZapService;

  static getInstance(): StarkZapService {
    if (!StarkZapService.instance) {
      StarkZapService.instance = new StarkZapService();
    }
    return StarkZapService.instance;
  }

  private async resolveWallet(params: {
    walletId: string;
    publicKey: string;
    accessToken: string;
  }) {
    const sdk = await getSDKInstance();
    const { OnboardStrategy } = await loadSDK();
    const { wallet } = await sdk.onboard({
      strategy: OnboardStrategy.Privy,
      privy: {
        resolve: async () => ({
          walletId: params.walletId,
          publicKey: params.publicKey,
          serverUrl: `${SERVER_URL}/api/wallet/sign`,
          headers: { Authorization: `Bearer ${params.accessToken}` },
        }),
      },
      deploy: 'never',
      feeMode: 'sponsored',
    });
    return wallet;
  }

  async createWallet(privyContext: {
    privyId: string;
    walletId?: string;
    publicKey?: string;
    accessToken?: string;
  }): Promise<{ address: string; walletId?: string; publicKey?: string }> {
    if (MOCK_MODE) {
      const crypto = await import('crypto');
      const hash = crypto.createHash('sha256').update(privyContext.privyId + Date.now().toString()).digest('hex');
      return { address: `0x${hash}` };
    }

    const sdk = await getSDKInstance();
    const { OnboardStrategy } = await loadSDK();
    const { walletId, publicKey, accessToken } = privyContext;

    if (!walletId || !publicKey || !accessToken) {
      throw new Error('walletId, publicKey, and accessToken are required for real SDK mode');
    }

    const { wallet } = await sdk.onboard({
      strategy: OnboardStrategy.Privy,
      privy: {
        resolve: async () => ({
          walletId,
          publicKey,
          serverUrl: `${SERVER_URL}/api/wallet/sign`,
          headers: { Authorization: `Bearer ${accessToken}` },
        }),
      },
      deploy: 'never',
      feeMode: 'sponsored',
    });

    // Deploy separately
    const deployed = await wallet.isDeployed();
    if (!deployed) {
      try {
        const tx = await wallet.deploy({ feeMode: 'sponsored' });
        await tx.wait();
      } catch (e) {
        console.warn('Wallet deploy failed (may already be deployed):', e);
      }
    }

    const address = wallet.address.toString();
    return { address, walletId, publicKey };
  }

  async getBalance(walletAddress: string, walletParams?: {
    walletId: string;
    publicKey: string;
    accessToken: string;
  }): Promise<{ strk: number; usd: number }> {
    if (MOCK_MODE) {
      return { strk: 0, usd: 0 };
    }

    if (!walletParams) throw new Error('walletParams required in real SDK mode');

    const mod = await loadSDK();
    const wallet = await this.resolveWallet(walletParams);
    const bal = await wallet.balanceOf(mod.sepoliaTokens.STRK);
    const strk = parseFloat(bal.toFormatted().replace(/[^0-9.]/g, '')) || 0;
    return { strk, usd: 0 };
  }

  async distributeReward(
    toAddress: string,
    amount: number,
    senderWalletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<string> {
    if (MOCK_MODE) {
      return `0x${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
    }

    if (!senderWalletParams) throw new Error('senderWalletParams required in real SDK mode');

    const mod = await loadSDK();
    const wallet = await this.resolveWallet(senderWalletParams);
    const tx = await wallet.transfer(
      mod.sepoliaTokens.STRK,
      [{ to: mod.fromAddress(toAddress), amount: mod.Amount.parse(amount.toString(), mod.sepoliaTokens.STRK) }],
      { feeMode: 'sponsored' },
    );
    await tx.wait();
    return tx.hash;
  }

  async batchDistributeRewards(
    transfers: { to: string; amount: number }[],
    senderWalletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<string> {
    if (MOCK_MODE) {
      return `0x${Date.now().toString(16)}batch`;
    }

    if (!senderWalletParams) throw new Error('senderWalletParams required in real SDK mode');

    const mod = await loadSDK();
    const wallet = await this.resolveWallet(senderWalletParams);
    const recipients = transfers.map((t) => ({
      to: mod.fromAddress(t.to),
      amount: mod.Amount.parse(t.amount.toString(), mod.sepoliaTokens.STRK),
    }));

    const tx = await wallet.transfer(mod.sepoliaTokens.STRK, recipients, { feeMode: 'sponsored' });
    await tx.wait();
    return tx.hash;
  }

  async stakeTokens(
    poolAddress: string,
    amount: number,
    walletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<string> {
    if (MOCK_MODE) {
      return `0x${Date.now().toString(16)}stake`;
    }

    if (!walletParams) throw new Error('walletParams required in real SDK mode');

    const mod = await loadSDK();
    const wallet = await this.resolveWallet(walletParams);
    const tx = await wallet.stake(
      poolAddress,
      mod.Amount.parse(amount.toString(), mod.sepoliaTokens.STRK),
      { feeMode: 'sponsored' },
    );
    await tx.wait();
    return tx.hash;
  }

  async getStakingPosition(
    poolAddress: string,
    walletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<{ staked: number; rewards: number; apy: number }> {
    if (MOCK_MODE) {
      return { staked: 0, rewards: 0, apy: 5.2 };
    }

    if (!walletParams) throw new Error('walletParams required in real SDK mode');

    const wallet = await this.resolveWallet(walletParams);

    try {
      const position = await wallet.getPoolPosition(poolAddress);
      if (position) {
        const staked = parseFloat(position.staked.toFormatted().replace(/[^0-9.]/g, '')) || 0;
        const rewards = parseFloat(position.rewards.toFormatted().replace(/[^0-9.]/g, '')) || 0;
        const commission = await wallet.getPoolCommission(poolAddress);
        const effectiveAPY = BASE_APY * (1 - commission / 100);
        return { staked, rewards, apy: effectiveAPY };
      }
    } catch {
      // No position exists for this pool
    }

    return { staked: 0, rewards: 0, apy: 0 };
  }

  async claimStakingRewards(
    poolAddress: string,
    walletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<string> {
    if (MOCK_MODE) {
      return `0x${Date.now().toString(16)}claim`;
    }

    if (!walletParams) throw new Error('walletParams required in real SDK mode');

    const wallet = await this.resolveWallet(walletParams);
    const tx = await wallet.claimPoolRewards(poolAddress, { feeMode: 'sponsored' });
    await tx.wait();
    return tx.hash;
  }

  async sendTokens(
    toAddress: string,
    amount: number,
    walletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<string> {
    if (MOCK_MODE) {
      return `0x${Date.now().toString(16)}send`;
    }

    if (!walletParams) throw new Error('walletParams required in real SDK mode');

    const mod = await loadSDK();
    const wallet = await this.resolveWallet(walletParams);
    const tx = await wallet.transfer(
      mod.sepoliaTokens.STRK,
      [{ to: mod.fromAddress(toAddress), amount: mod.Amount.parse(amount.toString(), mod.sepoliaTokens.STRK) }],
      { feeMode: 'sponsored' },
    );
    await tx.wait();
    return tx.hash;
  }

  async getPoolForValidator(
    stakerAddress: string,
    walletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<{ poolAddress: string } | null> {
    if (MOCK_MODE) {
      return { poolAddress: `0xmockpool_${stakerAddress.slice(0, 8)}` };
    }

    if (!walletParams) throw new Error('walletParams required in real SDK mode');

    const mod = await loadSDK();
    const wallet = await this.resolveWallet(walletParams);
    const staking = await wallet.stakingInStaker(stakerAddress, mod.sepoliaTokens.STRK);
    return { poolAddress: staking.poolAddress };
  }
}
