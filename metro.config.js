const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

config.resolver.blockList = [
  /backend\/.*/,
];

config.watchFolders = [__dirname].filter(Boolean);
config.resolver.blacklistRE = config.resolver.blockList;

module.exports = config;
