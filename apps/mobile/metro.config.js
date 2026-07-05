const { getDefaultConfig } = require('expo/metro-config');
const { withNativeWind } = require('nativewind/metro');
const path = require('path');

const projectRoot = __dirname;
const workspaceRoot = path.resolve(projectRoot, '../..');

const config = getDefaultConfig(projectRoot);

// Monorepo: workspace kökündeki paketleri (packages/types) izle ve çözümle.
// disableHierarchicalLookup KULLANILMAZ (Expo'nun önerdiği metro-config'i bozar,
// duplicate native module hatalarına yol açar) — sadece watchFolders + nodeModulesPaths yeterli.
config.watchFolders = [workspaceRoot];
config.resolver.nodeModulesPaths = [
  path.resolve(projectRoot, 'node_modules'),
  path.resolve(workspaceRoot, 'node_modules'),
];

module.exports = withNativeWind(config, { input: './src/global.css' });
