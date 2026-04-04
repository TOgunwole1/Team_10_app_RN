const { withPlugins } = require("expo/config-plugins");

module.exports = function withNativeNavbar(config) {
  return withPlugins(config, []);
};
