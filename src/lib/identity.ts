
import "server-only";

import {
  createCipheriv,
  createDecipheriv,
  createHmac,
  hkdfSync,
  randomBytes,
} from "crypto";

function getMasterKey(): Buffer {
  const value = process.env.IDENTITY_ENCRYPTION_KEY;

  if (!value) {
    throw new Error("IDENTITY_ENCRYPTION_KEY is missing");
  }

  const key = Buffer.from(value, "base64");

  if (key.length !== 32) {
    throw new Error("IDENTITY_ENCRYPTION_KEY must be 32 bytes");
  }

  return key;
}

function getHashKey(): Buffer {
  return Buffer.from(
    hkdfSync(
      "sha256",
      getMasterKey(),
      Buffer.from("TIKTAAK-IDENTITY-SALT"),
      Buffer.from("national-code-hash-v1"),
      32
    )
  );
}

export function normalizeNationalCode(value: string): string {
  return value.replace(/\s/g, "").replace(/[۰-۹]/g, (digit) =>
    String("۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
  ).replace(/[٠-٩]/g, (digit) =>
    String("٠١٢٣٤٥٦٧٨٩".indexOf(digit))
  );
}

export function validateNationalCode(value: string): boolean {
  const code = normalizeNationalCode(value);

  if (!/^\d{10}$/.test(code)) return false;
  if (/^(\d)\1{9}$/.test(code)) return false;

  const digits = code.split("").map(Number);
  const checkDigit = digits[9];

  const sum = digits
    .slice(0, 9)
    .reduce((total, digit, index) => {
      return total + digit * (10 - index);
    }, 0);

  const remainder = sum % 11;

  const expected = remainder < 2 ? remainder : 11 - remainder;

  return checkDigit === expected;
}

export function hashNationalCode(value: string): string {
  const code = normalizeNationalCode(value);

  if (!validateNationalCode(code)) {
    throw new Error("Invalid national code");
  }

  return createHmac("sha256", getHashKey())
    .update(code, "utf8")
    .digest("hex");
}

export function encryptNationalCode(value: string): string {
  const code = normalizeNationalCode(value);

  if (!validateNationalCode(code)) {
    throw new Error("Invalid national code");
  }

  const iv = randomBytes(12);

  const cipher = createCipheriv(
    "aes-256-gcm",
    getMasterKey(),
    iv
  );

  const encrypted = Buffer.concat([
    cipher.update(code, "utf8"),
    cipher.final(),
  ]);

  const authTag = cipher.getAuthTag();

  return [
    iv.toString("base64url"),
    authTag.toString("base64url"),
    encrypted.toString("base64url"),
  ].join(".");
}

export function decryptNationalCode(
  encryptedValue: string
): string {
  const parts = encryptedValue.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid encrypted national code");
  }

  const [ivValue, tagValue, dataValue] = parts;

  const iv = Buffer.from(ivValue, "base64url");
  const authTag = Buffer.from(tagValue, "base64url");
  const encrypted = Buffer.from(dataValue, "base64url");

  if (iv.length !== 12 || authTag.length !== 16) {
    throw new Error("Invalid encrypted data");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getMasterKey(),
    iv
  );

  decipher.setAuthTag(authTag);

  const decrypted = Buffer.concat([
    decipher.update(encrypted),
    decipher.final(),
  ]);

  return decrypted.toString("utf8");
}
