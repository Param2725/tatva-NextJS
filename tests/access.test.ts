/** Checks who may open what, and that nothing in the admin is left without a check. Run with: npm test */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { after, before, beforeEach, test } from "node:test";
import { MongoMemoryServer } from "mongodb-memory-server-core";
import mongoose from "mongoose";
import { accessSchema, canOpen, homeOf, usernameSchema } from "@/lib/admin/access";
import { findMainAdmin } from "@/lib/admin/main-admin";
import { AdminModel } from "@/models/Admin";

let server: MongoMemoryServer;

before(async () => {
  server = await MongoMemoryServer.create();
  await mongoose.connect(server.getUri("access-test"));
});

after(async () => {
  await mongoose.disconnect();
  await server.stop();
});

beforeEach(() => AdminModel.deleteMany({}));

test("people open only what they were given, and never the users", () => {
  const seo = { username: "seo", isMain: false, access: ["dashboard" as const, "blogs" as const] };
  assert.deepEqual(
    (["dashboard", "services", "blogs", "reviews", "users"] as const).filter((area) => canOpen(seo, area)),
    ["dashboard", "blogs"],
  );
  assert.equal(homeOf(seo), "/admin");
  assert.equal(homeOf({ ...seo, access: ["reviews"] }), "/admin/reviews");
  assert.equal(homeOf({ ...seo, access: [] }), "/admin/account");
  assert.ok(canOpen({ isMain: true, access: [] }, "users"));
});

test("usernames and access are checked", () => {
  assert.equal(usernameSchema.parse("  SEO.Team "), "seo.team");
  for (const bad of ["ab", "new", "two words", "a/b", { $ne: "x" }]) assert.ok(!usernameSchema.safeParse(bad).success);
  assert.deepEqual(accessSchema.parse(["blogs", "dashboard", "blogs"]), ["dashboard", "blogs"]);
  for (const bad of [[], ["users"], "blogs"]) assert.ok(!accessSchema.safeParse(bad).success);
});

test("the oldest account from before becomes the one main admin", async () => {
  const at = (day: number) => new Date(Date.UTC(2026, 11, day));
  await AdminModel.create([
    { _id: "second", passwordHash: "x", createdAt: at(2) },
    { _id: "first", passwordHash: "x", createdAt: at(1) },
  ]);
  assert.equal((await findMainAdmin())?._id, "first");
  assert.equal((await findMainAdmin())?._id, "first");
  assert.equal(await AdminModel.countDocuments({ isMain: true }), 1);
});

test("someone who was given access never becomes the main admin", async () => {
  await AdminModel.create({ _id: "seo", passwordHash: "x", isMain: false, access: ["blogs"] });
  assert.equal(await findMainAdmin(), null);
});

test("every admin page, action and download checks who is asking", () => {
  const root = "src/app/admin";
  const files = readdirSync(root, { recursive: true, encoding: "utf8" }).map((file) => file.replaceAll("\\", "/"));
  const read = (file: string) => readFileSync(join(root, file), "utf8");

  for (const file of files.filter((name) => /^\(panel\)\/(.*\/)?page\.tsx$/.test(name))) {
    const area = /^\(panel\)\/(?:(\w+)\/)?/.exec(file)?.[1] ?? "dashboard";
    const check = area === "account" ? "await requireAdmin()" : `await requireAccess("${area}")`;
    assert.ok(read(file).includes(check), `${file} needs ${check}`);
  }
  for (const file of files.filter((name) => /^\(panel\)\/.*actions\.ts$/.test(name))) {
    const area = /^\(panel\)\/(\w+)\//.exec(file)?.[1];
    const check = area === "account" ? "(null, " : `("${area}", `;
    const actions = read(file).split("export async function ").slice(1);
    assert.ok(actions.length > 0);
    for (const action of actions) {
      const body = action.slice(action.indexOf("{\n") + 2).trimStart();
      assert.ok(/^return asAdmin<\w+>/.test(body) && body.includes(check), `${file}: ${action.slice(0, 30)} needs a check`);
    }
  }
  for (const file of files.filter((name) => name.endsWith("route.ts"))) {
    assert.match(read(file), /canOpen\(admin, "\w+"\)/, `${file} needs a check`);
  }
});
