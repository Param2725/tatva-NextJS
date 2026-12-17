import { randomBytes, scrypt, timingSafeEqual, type ScryptOptions } from "node:crypto";

const options: ScryptOptions = { N: 2 ** 16, r: 8, p: 1, maxmem: 128 * 1024 * 1024 };

function derive(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password.normalize("NFKC"), salt, 32, options, (error, key) => (error ? reject(error) : resolve(key)));
  });
}

/** Stored as "salt:key". The password itself is never stored. */
export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  return `${salt.toString("hex")}:${(await derive(password, salt)).toString("hex")}`;
}

/** Takes the same time when the account does not exist, so usernames cannot be guessed. */
export async function checkPassword(password: string, hash = `${"0".repeat(32)}:${"0".repeat(64)}`) {
  const [salt = "", key = ""] = hash.split(":");
  return timingSafeEqual(await derive(password, Buffer.from(salt, "hex")), Buffer.from(key, "hex"));
}
