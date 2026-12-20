/**
 * Creates the main admin, or changes the password of any account: npm run admin -- <username>
 * The main admin adds everyone else at /admin/users. Changing a password signs that account out everywhere.
 */
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import mongoose from "mongoose";
import { passwordSchema, usernameSchema } from "@/lib/admin/access";
import { findMainAdmin } from "@/lib/admin/main-admin";
import { hashPassword } from "@/lib/admin/password";
import { connectDb } from "@/lib/db";
import { AdminModel, AdminSessionModel } from "@/models/Admin";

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
  const password = await ask("New password, at least 12 characters (it will not show): ");
  const repeated = await ask("Type it again: ");
  input.close();

  const checked = passwordSchema.safeParse(password);
  if (!checked.success) throw new Error(`${checked.error.issues[0]?.message}.`);
  if (password !== repeated) throw new Error("The two passwords are different.");
  return password;
}

async function main() {
  const given = usernameSchema.safeParse(process.argv[2] ?? "");
  if (!given.success) throw new Error(`${given.error.issues[0]?.message}: npm run admin -- <username>`);
  const username = given.data;
  // Connects first, so nobody types a password twice only to find the database is off.
  await connectDb().catch((error: unknown) => {
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Could not reach the database (${reason}).\nFor the local one, run "npm run db:dev" in another terminal, keep it open and try again.`,
    );
  });
  const main = await findMainAdmin();
  if (main && !(await AdminModel.exists({ _id: username }))) {
    throw new Error(
      `There is no account "${username}". The main admin is "${main._id}", who can add people at /admin/users.\nTo change that password, run: npm run admin -- ${main._id}`,
    );
  }
  const passwordHash = await hashPassword(await readPassword());
  const result = await AdminModel.updateOne(
    { _id: username },
    { $set: { passwordHash }, $setOnInsert: { isMain: true, access: [] } },
    { upsert: true },
  );
  await AdminSessionModel.deleteMany({ username });
  console.log(result.upsertedCount ? `Created the main admin "${username}".` : `Changed the password of "${username}".`);
}

main()
  .catch((error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
