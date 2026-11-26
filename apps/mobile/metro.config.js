const { getDefaultConfig } = require('expo/metro-config');
const { withUniwindConfig } = require('uniwind/metro');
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

// SVG'leri React bileşeni olarak import et (bayraklar için) — react-native-svg-transformer.
config.transformer.babelTransformerPath = require.resolve('react-native-svg-transformer/expo');
config.resolver.assetExts = config.resolver.assetExts.filter((ext) => ext !== 'svg');
config.resolver.sourceExts = [...config.resolver.sourceExts, 'svg'];

// PanelUI stil hattı (Uniwind = Tailwind v4). Yollar bu dosyaya göredir; yanlış yol hata vermez,
// yalnızca hiçbir sınıf çözülmez (bkz. .claude/skills/panelui/setup.md).
module.exports = withUniwindConfig(config, {
  cssEntryFile: './src/global.css',
  dtsFile: './uniwind-types.d.ts',
});
