// Temporary: copies this computer's data into an empty database once. Remove after it has run.
import { isDeepStrictEqual } from "node:util";
import { usesSupabase } from "./auth.ts";
import { readBusinesses, type Business } from "./businesses.ts";
import { CONNECTIONS_FILE, saveConnection, type Connection } from "./meta.ts";
import { unseal } from "./secret.ts";
import { dataFile, readJson, readLocal, writeJson } from "./store.ts";

const NAMES = ["snapshot", "analysis", "competitors", "research", "draft", "review", "plan-input", "plan"];
const businessesFile = dataFile("businesses.json");
const local = async () => (await readLocal<Business[]>(businessesFile)) ?? [];

// Offered while the database holds no business, or only some after a copy that stopped part way.
export async function canImport(saved: Business[]) {
  return usesSupabase() && (await local()).some((b) => !saved.some((s) => s.id === b.id));
}

export async function copyLocalData() {
  const wanted = await local();
  for (const business of wanted) {
    // One at a time, so they keep their order.
    if (!(await readBusinesses()).some((b) => b.id === business.id)) await writeJson(businessesFile, [business]);
    for (const name of NAMES) {
      const file = dataFile(`${business.id}/${name}.json`);
      const value = await readLocal(file);
      if (value === null) continue;
      await writeJson(file, value);
      if (!isDeepStrictEqual(await readJson(file), value)) throw new Error(`${business.id}/${name} does not match its file`);
    }
  }
  for (const connection of (await readLocal<Connection[]>(CONNECTIONS_FILE)) ?? []) {
    await saveConnection({ ...connection, token: unseal(connection.token) });
  }
  const saved = await readBusinesses();
  if (!wanted.every((b) => saved.some((s) => isDeepStrictEqual(s, JSON.parse(JSON.stringify(b)))))) {
    throw new Error("A business does not match its file");
  }
}
