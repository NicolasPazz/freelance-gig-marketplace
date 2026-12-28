const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
const shim = path.join(__dirname, 'shims', 'decode-uri-component.js');

config.resolver.resolveRequest = (context, moduleName, platform) => {
  if (moduleName === 'decode-uri-component' && context.originModulePath !== shim) {
    return { type: 'sourceFile', filePath: shim };
  }
  return context.resolveRequest(context, moduleName, platform);
};

module.exports = config;
