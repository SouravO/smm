// JSON files in the repo root data/ folder, which is gitignored. `npm run dev` runs from frontend/.
// shortcut: no locking, so two writes at the same moment can lose one. Database at MVP.
import { chmod, mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";

export const dataFile = (name: string) => path.join(process.cwd(), "..", "data", name);

export async function readList<T>(file: string): Promise<T[]> {
  try {
    return JSON.parse(await readFile(/*turbopackIgnore: true*/ file, "utf8"));
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
    throw error; // A damaged file must not be silently overwritten.
  }
}

export async function writeList(file: string, list: unknown[]) {
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, JSON.stringify(list, null, 2), { mode: 0o600 });
  await chmod(file, 0o600);
}
