// JSON files in the repo root data/ folder, which is gitignored. `npm run dev` runs from frontend/.
// shortcut: no locking, so two writes at the same moment can lose one. Database at MVP.
import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const dataFile = (name: string) => path.join(process.cwd(), "..", "data", name);

// null when the file does not exist yet.
export async function readJson<T>(file: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(/*turbopackIgnore: true*/ file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error; // A damaged file must not be silently overwritten.
  }
}

export const readList = async <T>(file: string) => (await readJson<T[]>(file)) ?? [];

export async function writeJson(file: string, value: unknown) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(value, null, 2), { mode: 0o600 });
  await chmod(file, 0o600);
}

export const writeList = (file: string, list: unknown[]) => writeJson(file, list);
