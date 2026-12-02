export const SESSION_COOKIE_NAME = "catatan_kos_session";
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 24 * 30; // 30 days

const PASSWORD_SALT = "ck_salt_2026";
const AUTH_SECRET =
  process.env.AUTH_SECRET ||
  "catatan-kos-istana-mardeka-session-key-v1-2026";

const ALLOWED_ACCOUNTS: Record<string, string> = {
  fadlifrifwan:
    "29acd501845e60462db9c1e34585926995214f0d4f613fb573486ea4748d906b",
  imasartati:
    "ee802cf74b735e9f5fd86f0b717edcc723f79460bfc80a5d22808979d5ef9979",
};

const encoder = new TextEncoder();
const decoder = new TextDecoder();

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

function base64UrlToBytes(input: string): Uint8Array | null {
  try {
    const padded = input
      .replace(/-/g, "+")
      .replace(/_/g, "/")
      .padEnd(Math.ceil(input.length / 4) * 4, "=");
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  } catch {
    return null;
  }
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function getHmacKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(AUTH_SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

export async function verifyCredentials(
  rawUsername: string,
  password: string
): Promise<{ valid: true; username: string } | { valid: false }> {
  const username = rawUsername.trim().toLowerCase();
  const expectedHash = ALLOWED_ACCOUNTS[username];
  if (!expectedHash || typeof password !== "string" || password.length === 0) {
    return { valid: false };
  }

  const digest = await crypto.subtle.digest(
    "SHA-256",
    encoder.encode(`${PASSWORD_SALT}:${username}:${password}`)
  );
  const actualHash = bytesToHex(new Uint8Array(digest));

  if (!constantTimeEqual(actualHash, expectedHash)) {
    return { valid: false };
  }

  return { valid: true, username };
}

export async function createSessionToken(username: string): Promise<string> {
  const payload = {
    u: username,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const payloadB64 = bytesToBase64Url(encoder.encode(JSON.stringify(payload)));
  const key = await getHmacKey();
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payloadB64)
  );
  const sigB64 = bytesToBase64Url(new Uint8Array(signature));
  return `${payloadB64}.${sigB64}`;
}

export async function verifySessionToken(
  token: string | undefined
): Promise<{ username: string } | null> {
  if (!token || typeof token !== "string") return null;
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const sigBytes = base64UrlToBytes(sigB64);
  if (!sigBytes) return null;

  const key = await getHmacKey();
  const expectedSigBuffer = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(payloadB64)
  );
  const expectedSigB64 = bytesToBase64Url(new Uint8Array(expectedSigBuffer));
  if (!constantTimeEqual(sigB64, expectedSigB64)) return null;

  const payloadBytes = base64UrlToBytes(payloadB64);
  if (!payloadBytes) return null;

  try {
    const parsed = JSON.parse(decoder.decode(payloadBytes)) as {
      u?: unknown;
      exp?: unknown;
    };
    if (
      typeof parsed.u !== "string" ||
      !Object.prototype.hasOwnProperty.call(ALLOWED_ACCOUNTS, parsed.u)
    ) {
      return null;
    }
    if (typeof parsed.exp !== "number" || parsed.exp <= Date.now()) {
      return null;
    }
    return { username: parsed.u };
  } catch {
    return null;
  }
}
