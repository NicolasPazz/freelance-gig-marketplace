// decode-uri-component is ESM-only since its patched releases, but query-string 7
// (used by expo-router) loads it with require() and calls the result directly.
const decodeUriComponent = require('decode-uri-component');

module.exports = decodeUriComponent.default ?? decodeUriComponent;
