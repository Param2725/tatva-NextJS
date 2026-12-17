/**
 * Creates an admin account, or changes its password: npm run admin -- <username>
 * Changing a password signs that account out everywhere.
 */
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import mongoose from "mongoose";
import { hashPassword } from "@/lib/admin/password";
import { connectDb } from "@/lib/db";
import { AdminModel, AdminSessionModel } from "@/models/Admin";

const minLength = 12;

async function readPassword() {
  // Typed characters go nowhere, so the password does not appear on screen.
  const hidden = new Writable({ write: (_chunk, _encoding, done) => done() });
  const input = createInterface({ input: process.stdin, output: hidden, terminal: process.stdin.isTTY });
  const answers = input[Symbol.asyncIterator]();
  const ask = async (question: string) => {
    process.stdout.write(question);
    const { value } = await answers.next();
    process.stdout.write("\n");
    return String(value ?? "");
  };
  const password = await ask(`New password, at least ${minLength} characters (it will not show): `);
  const repeated = await ask("Type it again: ");
  input.close();

  if (password.length < minLength) throw new Error(`The password needs at least ${minLength} characters.`);
  if (password !== repeated) throw new Error("The two passwords are different.");
  return password;
}

async function main() {
  const username = process.argv[2]?.trim().toLowerCase();
  if (!username || !/^[a-z0-9._@-]{3,60}$/.test(username)) {
    throw new Error("Give a username of 3 or more letters, numbers, dots or hyphens: npm run admin -- <username>");
  }
  // Connects first, so nobody types a password twice only to find the database is off.
  await connectDb().catch((error: unknown) => {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Could not reach the database (${reason}).\nFor the local one, run "npm run db:dev" in another terminal, keep it open and try again.`,
    );
  });
  const passwordHash = await hashPassword(await readPassword());
  const result = await AdminModel.updateOne({ _id: username }, { $set: { passwordHash } }, { upsert: true });
  await AdminSessionModel.deleteMany({ username });
  console.log(result.upsertedCount ? `Created the account "${username}".` : `Changed the password of "${username}".`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
