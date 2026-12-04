import {
  randomBytes,
  scryptSync,
  timingSafeEqual,
} from "node:crypto";

const ALGORITHM = "scrypt";
const SEPARATOR = ":";
const SCRYPT_N = 16_384;
const SCRYPT_R = 8;
const SCRYPT_P = 1;
const KEY_LENGTH = 64;
const SALT_LENGTH = 16;
const MAX_MEM = 64 * 1024 * 1024;

function encode(value) {
  return Buffer.from(value).toString("base64url");
}

function decode(value) {
  return Buffer.from(value, "base64url");
}

export function hashPassword(password) {
  if (typeof password !== "string" || password.length === 0) {
    throw new Error("Password must be a non-empty string.");
  }

  const salt = randomBytes(SALT_LENGTH);
  const derived = scryptSync(password, salt, KEY_LENGTH, {
    N: SCRYPT_N,
    r: SCRYPT_R,
    p: SCRYPT_P,
    maxmem: MAX_MEM,
  });

  return [
    ALGORITHM,
    SCRYPT_N,
    SCRYPT_R,
    SCRYPT_P,
    encode(salt),
    encode(derived),
  ].join(SEPARATOR);
}

export function verifyPassword(password, storedHash) {
  if (typeof password !== "string" || typeof storedHash !== "string") {
    return false;
  }

  // Accept the legacy "$" separator for hashes created before the switch to
  // ":", but never emit it again: Next.js expands "$" inside .env files.
  const separator = storedHash.includes(SEPARATOR) ? SEPARATOR : "$";
  const parts = storedHash.trim().split(separator);

  if (parts.length !== 6) {
    return false;
  }

  const [algorithm, nValue, rValue, pValue, saltValue, hashValue] = parts;

  if (algorithm !== ALGORITHM) {
    return false;
  }

  const N = Number(nValue);
  const r = Number(rValue);
  const p = Number(pValue);

  if (
    !Number.isInteger(N) ||
    !Number.isInteger(r) ||
    !Number.isInteger(p) ||
    N < 1_024 ||
    N > 1_048_576 ||
    r < 1 ||
    r > 32 ||
    p < 1 ||
    p > 16
  ) {
    return false;
  }

  try {
    const salt = decode(saltValue);
    const expected = decode(hashValue);

    if (salt.length === 0 || expected.length === 0) {
      return false;
    }

    const actual = scryptSync(password, salt, expected.length, {
      N,
      r,
      p,
      maxmem: MAX_MEM,
    });

    return (
      actual.length === expected.length &&
      timingSafeEqual(actual, expected)
    );
  } catch {
    return false;
  }
}
