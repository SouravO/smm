import assert from "node:assert/strict";
import { mkdtemp, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { adLeads, addLead, deleteLead, readLeads, setLeadStatus } from "./leads.ts";

test("adds, updates, counts and deletes leads in a private file", async () => {
  const file = path.join(await mkdtemp(path.join(tmpdir(), "leads-")), "leads.json");
  const input = { name: " Asha ", contact: "@asha", about: "Project Manager", source: "ad" };
  assert.equal(await addLead("b", { ...input, name: " " }, file), false);
  assert.equal(await addLead("b", { ...input, source: "toString" }, file), false);
  assert.equal(await addLead("b", input, file), true);
  await addLead("b", { ...input, name: "Ravi", source: "whatsapp" }, file);
  assert.equal((await stat(file)).mode & 0o777, 0o600);

  const [, asha] = await readLeads("b", file);
  assert.equal(asha.name, "Asha");
  assert.equal(adLeads(await readLeads("b", file)), 1);
  await setLeadStatus("b", asha.id, "nonsense", file);
  await setLeadStatus("b", asha.id, "no", file);
  assert.equal(adLeads(await readLeads("b", file)), 0);
  await deleteLead("b", asha.id, file);
  assert.deepEqual((await readLeads("b", file)).map((l) => l.name), ["Ravi"]);
});
