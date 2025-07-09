// polyfills.js
import "react-native-get-random-values";
import "react-native-url-polyfill/auto";

// Polyfill for crypto
if (typeof global.crypto === "undefined") {
  const { randomBytes } = require("react-native-get-random-values");
  global.crypto = {
    getRandomValues: (array) => {
      const bytes = randomBytes(array.length);
      array.set(bytes);
      return array;
    },
  };
}

// Polyfill for Buffer
if (typeof global.Buffer === "undefined") {
  global.Buffer = require("buffer").Buffer;
}

// Polyfill for process
if (typeof global.process === "undefined") {
  global.process = require("process");
  global.process.env = global.process.env || {};
}

// Fix for AWS SDK v1/v2 compatibility
if (typeof global.AWS === "undefined") {
  global.AWS = {};
}

// تصحيح للمكتبات التي تبحث عن v1 property
if (typeof global.v1 === "undefined") {
  global.v1 = {};
}

// Polyfill for TextEncoder/TextDecoder
if (typeof global.TextEncoder === "undefined") {
  const { TextEncoder, TextDecoder } = require("util");
  global.TextEncoder = TextEncoder;
  global.TextDecoder = TextDecoder;
}

// تصحيح للمكتبات التي تستخدم window
if (typeof window !== "undefined") {
  window.process = global.process;
  window.Buffer = global.Buffer;
}
