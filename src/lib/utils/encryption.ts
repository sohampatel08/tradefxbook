import CryptoJS from 'crypto-js';

// AES-256 encryption key — in production, this should come from environment variables
const ENCRYPTION_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_KEY || 'TFXBook-AES256-SecureKey-2026-v1';

/**
 * Encrypt a string using AES-256 encryption
 * Used for storing broker investor passwords securely
 */
export function encrypt(plainText: string): string {
  if (!plainText) return '';
  const encrypted = CryptoJS.AES.encrypt(plainText, ENCRYPTION_KEY, {
    mode: CryptoJS.mode.CBC,
    padding: CryptoJS.pad.Pkcs7,
  });
  return encrypted.toString();
}

/**
 * Decrypt an AES-256 encrypted string
 */
export function decrypt(cipherText: string): string {
  if (!cipherText) return '';
  try {
    const bytes = CryptoJS.AES.decrypt(cipherText, ENCRYPTION_KEY, {
      mode: CryptoJS.mode.CBC,
      padding: CryptoJS.pad.Pkcs7,
    });
    return bytes.toString(CryptoJS.enc.Utf8);
  } catch {
    console.error('Decryption failed');
    return '';
  }
}

/**
 * Hash a password for comparison (one-way)
 */
export function hashPassword(password: string): string {
  return CryptoJS.SHA256(password).toString(CryptoJS.enc.Hex);
}

/**
 * Generate a secure random token
 */
export function generateToken(length: number = 32): string {
  return CryptoJS.lib.WordArray.random(length).toString(CryptoJS.enc.Hex);
}

/**
 * Encrypt sensitive broker connection details
 */
export function encryptBrokerCredentials(credentials: {
  accountNumber: string;
  investorPassword: string;
  serverAddress: string;
}): {
  encryptedAccountNumber: string;
  encryptedPassword: string;
  encryptedServer: string;
} {
  return {
    encryptedAccountNumber: encrypt(credentials.accountNumber),
    encryptedPassword: encrypt(credentials.investorPassword),
    encryptedServer: encrypt(credentials.serverAddress),
  };
}

/**
 * Decrypt broker connection details
 */
export function decryptBrokerCredentials(encrypted: {
  encryptedAccountNumber: string;
  encryptedPassword: string;
  encryptedServer: string;
}): {
  accountNumber: string;
  investorPassword: string;
  serverAddress: string;
} {
  return {
    accountNumber: decrypt(encrypted.encryptedAccountNumber),
    investorPassword: decrypt(encrypted.encryptedPassword),
    serverAddress: decrypt(encrypted.encryptedServer),
  };
}
