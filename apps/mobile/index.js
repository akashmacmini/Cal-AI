// Global polyfills — must run before any other imports
import 'fast-text-encoding';
import 'react-native-get-random-values';
import '@ethersproject/shims';

// Polyfill global crypto for Privy SDK (React Native lacks the Web Crypto API)
import * as ExpoCrypto from 'expo-crypto';

if (typeof globalThis.crypto === 'undefined') {
  globalThis.crypto = {
    getRandomValues: ExpoCrypto.getRandomValues,
    subtle: {},
    randomUUID: ExpoCrypto.randomUUID,
  };
} else if (typeof globalThis.crypto.getRandomValues === 'undefined') {
  globalThis.crypto.getRandomValues = ExpoCrypto.getRandomValues;
}

// Now load the app
import 'expo-router/entry';
