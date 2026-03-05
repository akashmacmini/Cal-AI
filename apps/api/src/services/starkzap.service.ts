// StarkZap SDK integration - supports both mock mode and real SDK mode
// Set STARKZAP_MOCK=true in env for development without the SDK

import {
  StarkSDK,
  OnboardStrategy,
  Amount,
  fromAddress,
  sepoliaTokens,
  sepoliaValidators,
} from 'starkzap';

const MOCK_MODE = process.env.STARKZAP_MOCK === 'true';
const NETWORK = (process.env.STARKZAP_NETWORK as 'sepolia' | 'mainnet') || 'sepolia';
const PAYMASTER_PROXY_URL = process.env.PAYMASTER_PROXY_URL || '';
const SERVER_URL = process.env.SERVER_URL || 'http://localhost:3001';
const BASE_APY = 4.5;

export const VALIDATORS = [
  sepoliaValidators.KEPLR,
  sepoliaValidators.NETHERMIND,
  sepoliaValidators.CHORUS_ONE,
];

export class StarkZapService {
  private static instance: StarkZapService;
  private sdk: StarkSDK | null = null;

  static getInstance(): StarkZapService {
    if (!StarkZapService.instance) {
      StarkZapService.instance = new StarkZapService();
    }
    return StarkZapService.instance;
  }

  private getSDK(): StarkSDK {
    if (!this.sdk) {
      this.sdk = new StarkSDK({
        network: NETWORK,
        paymaster: { nodeUrl: PAYMASTER_PROXY_URL },
      });
    }
    return this.sdk;
  }

  /**
   * Onboard a wallet via Privy strategy.
   * Returns the wallet address and the wallet instance for further operations.
   * Caller must provide walletId, publicKey, and accessToken from Privy.
   */
  async createWallet(privyContext: {
    privyId: string;
    walletId?: string;
    publicKey?: string;
    accessToken?: string;
  }): Promise<{ address: string; walletId?: string; publicKey?: string }> {
    if (MOCK_MODE) {
      const hash = Buffer.from(privyContext.privyId).toString('hex').padEnd(64, '0');
      return { address: `0x${hash.slice(0, 64)}` };
    }

    const sdk = this.getSDK();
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

  /**
   * Resolve a wallet instance for an existing user.
   * Requires stored walletId, publicKey, and a valid accessToken.
   */
  private async resolveWallet(params: {
    walletId: string;
    publicKey: string;
    accessToken: string;
  }) {
    const sdk = this.getSDK();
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

  async getBalance(walletAddress: string, walletParams?: {
    walletId: string;
    publicKey: string;
    accessToken: string;
  }): Promise<{ strk: number; usd: number }> {
    if (MOCK_MODE) {
      return { strk: 0, usd: 0 };
    }

    if (!walletParams) {
      throw new Error('walletParams required in real SDK mode');
    }

    const wallet = await this.resolveWallet(walletParams);
    const bal = await wallet.balanceOf(sepoliaTokens.STRK);
    const strk = parseFloat(bal.toFormatted().replace(/[^0-9.]/g, '')) || 0;
    return { strk, usd: 0 }; // USD conversion handled by caller
  }

  async distributeReward(
    toAddress: string,
    amount: number,
    senderWalletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<string> {
    if (MOCK_MODE) {
      const mockHash = `0x${Date.now().toString(16)}${Math.random().toString(16).slice(2, 10)}`;
      return mockHash;
    }

    if (!senderWalletParams) {
      throw new Error('senderWalletParams required in real SDK mode');
    }

    const wallet = await this.resolveWallet(senderWalletParams);
    const tx = await wallet.transfer(
      sepoliaTokens.STRK,
      [{ to: fromAddress(toAddress), amount: Amount.parse(amount.toString(), sepoliaTokens.STRK) }],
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

    if (!senderWalletParams) {
      throw new Error('senderWalletParams required in real SDK mode');
    }

    const wallet = await this.resolveWallet(senderWalletParams);
    const recipients = transfers.map((t) => ({
      to: fromAddress(t.to),
      amount: Amount.parse(t.amount.toString(), sepoliaTokens.STRK),
    }));

    const tx = await wallet.transfer(sepoliaTokens.STRK, recipients, { feeMode: 'sponsored' });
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

    if (!walletParams) {
      throw new Error('walletParams required in real SDK mode');
    }

    const wallet = await this.resolveWallet(walletParams);
    const tx = await wallet.stake(
      poolAddress,
      Amount.parse(amount.toString(), sepoliaTokens.STRK),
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

    if (!walletParams) {
      throw new Error('walletParams required in real SDK mode');
    }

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

    if (!walletParams) {
      throw new Error('walletParams required in real SDK mode');
    }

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

    if (!walletParams) {
      throw new Error('walletParams required in real SDK mode');
    }

    const wallet = await this.resolveWallet(walletParams);
    const tx = await wallet.transfer(
      sepoliaTokens.STRK,
      [{ to: fromAddress(toAddress), amount: Amount.parse(amount.toString(), sepoliaTokens.STRK) }],
      { feeMode: 'sponsored' },
    );
    await tx.wait();
    return tx.hash;
  }

  /**
   * Get pool info for a validator (staker address -> pool address).
   */
  async getPoolForValidator(
    stakerAddress: string,
    walletParams?: { walletId: string; publicKey: string; accessToken: string },
  ): Promise<{ poolAddress: string } | null> {
    if (MOCK_MODE) {
      return { poolAddress: `0xmockpool_${stakerAddress.slice(0, 8)}` };
    }

    if (!walletParams) {
      throw new Error('walletParams required in real SDK mode');
    }

    const wallet = await this.resolveWallet(walletParams);
    const staking = await wallet.stakingInStaker(stakerAddress, sepoliaTokens.STRK);
    return { poolAddress: staking.poolAddress };
  }
}
