// Encrypts saved Facebook tokens (AES-256-GCM). TOKEN_KEY is 32 random bytes in base64. Server code only.
import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";

const PREFIX = "enc1:";

function key() {
  const bytes = Buffer.from(process.env.TOKEN_KEY ?? "", "base64");
  if (bytes.length !== 32) throw new Error("TOKEN_KEY must be 32 random bytes in base64");
  return bytes;
}

export function seal(text: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}

// A value saved before encryption is returned as it is, and is encrypted on its next save.
export function unseal(value: string) {
  if (!value.startsWith(PREFIX)) return value;
  const bytes = Buffer.from(value.slice(PREFIX.length), "base64");
  const decipher = createDecipheriv("aes-256-gcm", key(), bytes.subarray(0, 12), { authTagLength: 16 });
  decipher.setAuthTag(bytes.subarray(12, 28));
  return Buffer.concat([decipher.update(bytes.subarray(28)), decipher.final()]).toString("utf8");
}
