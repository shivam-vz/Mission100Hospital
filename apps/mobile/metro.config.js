const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// 1. Watch all files within the monorepo
config.watchFolders = [workspaceRoot];

// 2. Let Metro know where to resolve packages — include both the project
//    and workspace-level node_modules so pnpm hoisted deps are found
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

// 3. CRITICAL for pnpm: enable symlink resolution so Metro can follow
//    pnpm's symlinked node_modules structure
config.resolver.unstable_enableSymlinks = true;

// 4. Do NOT disable hierarchical lookup — pnpm relies on symlinks that
//    point into the .pnpm store, and Metro needs to walk up from there
config.resolver.disableHierarchicalLookup = false;

// 5. CRITICAL for monorepo: ensure Metro uses the correct project root
//    for resolving the entry point. Without this, Metro may pick up the
//    workspace-level `app/` folder and report wrong routerRoot.
config.projectRoot = projectRoot;

module.exports = config;
