module.exports = function (api) {
  api.cache(true);
  // babel-preset-expo worklets eklentisini de kapsar (Reanimated 4 / PanelUI) — ek preset gerekmez.
  return { presets: ['babel-preset-expo'] };
};
