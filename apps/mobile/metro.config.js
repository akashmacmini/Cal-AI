const { getDefaultConfig } = require("expo/metro-config");
const path = require("path");

const projectRoot = __dirname;
const monorepoRoot = path.resolve(projectRoot, "../..");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(projectRoot);

// Monorepo support
config.watchFolders = [monorepoRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, "node_modules"),
  path.resolve(monorepoRoot, "node_modules"),
];

const defaultResolveRequest = config.resolver.resolveRequest;

// Keep known package-exports compatibility overrides only.
config.resolver.resolveRequest = (context, moduleName, platform) => {
  // Packages that need exports DISABLED
  if (moduleName === "isows" || moduleName.startsWith("zustand")) {
    const nextContext = { ...context, unstable_enablePackageExports: false };
    const resolver = defaultResolveRequest ?? nextContext.resolveRequest;
    return resolver(nextContext, moduleName, platform);
  }

  // Privy and StarkZap need exports ENABLED
  if (
    moduleName.startsWith("@privy-io/") ||
    moduleName.startsWith("starkzap")
  ) {
    const nextContext = { ...context, unstable_enablePackageExports: true };
    const resolver = defaultResolveRequest ?? nextContext.resolveRequest;
    return resolver(nextContext, moduleName, platform);
  }

  // jose needs browser condition
  if (moduleName.startsWith("jose")) {
    const nextContext = {
      ...context,
      unstable_enablePackageExports: true,
      unstable_conditionNames: ["browser", "require", "import"],
    };
    const resolver = defaultResolveRequest ?? nextContext.resolveRequest;
    return resolver(nextContext, moduleName, platform);
  }

  const resolver = defaultResolveRequest ?? context.resolveRequest;
  return resolver(context, moduleName, platform);
};

// Privy requires browser conditions and package exports handling
config.resolver.unstable_conditionNames = ["browser", "require", "import"];

module.exports = config;
