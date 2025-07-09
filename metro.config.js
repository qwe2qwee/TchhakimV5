const { getDefaultConfig } = require("expo/metro-config");
const { withNativeWind } = require("nativewind/metro");

const config = getDefaultConfig(__dirname);

// Add wasm asset support
config.resolver.assetExts.push("wasm");

// إضافة aliases لحل مشاكل Node.js modules
config.resolver.alias = {
  ...config.resolver.alias,
  crypto: "react-native-get-random-values",
  stream: "readable-stream",
  buffer: "@craftzdog/react-native-buffer",
  process: "process",
  util: "util",
  url: "react-native-url-polyfill",
  querystring: "querystring-es3",
};

// دعم أفضل للـ Node.js modules
config.resolver.nodeModulesPaths = [
  ...config.resolver.nodeModulesPaths,
  "./node_modules",
];

// إضافة platform-specific extensions
config.resolver.platforms = ["ios", "android", "native", "web"];

// Add COEP and COOP headers to support SharedArrayBuffer
config.server.enhanceMiddleware = (middleware) => {
  return (req, res, next) => {
    res.setHeader("Cross-Origin-Embedder-Policy", "credentialless");
    res.setHeader("Cross-Origin-Opener-Policy", "same-origin");
    middleware(req, res, next);
  };
};

// إضافة transformer للـ polyfills
config.transformer = {
  ...config.transformer,
  minifierConfig: {
    ...config.transformer.minifierConfig,
    // تحسين للـ Hermes
    keep_fnames: true,
    mangle: {
      keep_fnames: true,
    },
  },
};

module.exports = withNativeWind(config, { input: "./global.css" });
