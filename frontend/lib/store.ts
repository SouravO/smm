// Saved data. With Supabase set up, businesses and their results are database rows; otherwise, and for the
// Facebook logins, JSON files in the repo root data/ folder (gitignored). `npm run dev` runs from frontend/.
// shortcut: no locking, so two writes at the same moment can lose one. Database at MVP.
import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { usesSupabase } from "./auth.ts";

export const dataFile = (name: string) => path.join(process.cwd(), "..", "data", name);

// Which rows stand for a data file, or null when it stays a file.
function rows(file: string) {
  if (!usesSupabase()) return null;
  const relative = path.relative(dataFile(""), file).split(path.sep).join("/");
  if (relative === "businesses.json") return { business: null, name: "" };
  const match = /^([a-z0-9-]+)\/([a-z-]+)\.json$/.exec(relative);
  return match && { business: match[1], name: match[2] };
}

// Loaded only when needed: the client depends on Next.js, which the tests run without.
export async function database() {
  const [{ createClient }, queries] = await Promise.all([import("./supabase.ts"), import("./database.ts")]);
  return { db: await createClient(), ...queries };
}

// null when nothing is saved yet.
export async function readLocal<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(/*turbopackIgnore: true*/ file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error; // A damaged file must not be silently overwritten.
  }
}

export async function readJson<T>(file: string): Promise<T | null> {
  const target = rows(file);
  if (!target) return readLocal<T>(file);
  const { db, readBusinessRows, readDocument } = await database();
  return (target.business ? await readDocument(db, target.business, target.name) : await readBusinessRows(db)) as T;
}

export const readList = async <T>(file: string) => (await readJson<T[]>(file)) ?? [];

export async function writeJson(file: string, value: unknown) {
  const target = rows(file);
  if (target) {
    const { db, writeBusinessRows, writeDocument } = await database();
    return target.business ? writeDocument(db, target.business, target.name, value) : writeBusinessRows(db, value as never);
  }
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(value, null, 2), { mode: 0o600 });
  await chmod(file, 0o600);
}

export const writeList = (file: string, list: unknown[]) => writeJson(file, list);
