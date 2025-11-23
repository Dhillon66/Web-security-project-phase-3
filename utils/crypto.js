const crypto = require("crypto");

const ALGO = "aes-256-gcm";

if (!process.env.DATA_ENC_KEY) {
  throw new Error("DATA_ENC_KEY missing in .env (must be 64 hex chars).");
}

const KEY = Buffer.from(process.env.DATA_ENC_KEY, "hex");
if (KEY.length !== 32) {
  throw new Error("DATA_ENC_KEY must decode to exactly 32 bytes (64 hex chars).");
}

function encrypt(text) {
  if (!text) return null;
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv(ALGO, KEY, iv);
  const encrypted = Buffer.concat([cipher.update(text, "utf8"), cipher.final()]);
  const tag = cipher.getAuthTag();
  return `${iv.toString("hex")}:${encrypted.toString("hex")}:${tag.toString("hex")}`;
}

function decrypt(payload) {
  if (!payload) return null;
  const [ivHex, dataHex, tagHex] = payload.split(":");
  const iv = Buffer.from(ivHex, "hex");
  const tag = Buffer.from(tagHex, "hex");
  const decipher = crypto.createDecipheriv(ALGO, KEY, iv);
  decipher.setAuthTag(tag);
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(dataHex, "hex")),
    decipher.final(),
  ]);
  return decrypted.toString("utf8");
}

module.exports = { encrypt, decrypt };
