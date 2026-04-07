const { withPlugins, withAndroidBuildGradle } = require("expo/config-plugins");

module.exports = function withNativeNavbar(config) {
  // Configure Android build settings for native navbar module
  return withPlugins(config, [withAndroidBuildGradle]);
};
