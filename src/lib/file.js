// import fs from "fs/promises";
// import path from "path";

// const filePath = path.join(process.cwd(),"src" ,"app", "data", "forms.json");

// export async function readForms() {
//   const data = await fs.readFile(filePath, "utf8");
//   return JSON.parse(data);
// }

// export async function writeForms(forms) {
//   await fs.writeFile(filePath, JSON.stringify(forms, null, 2));
// }


import fs from "fs/promises";
import path from "path";
import crypto from "crypto";

const DATA_DIR = path.join(process.cwd(), "src", "data");
const FORMS_FILE = path.join(DATA_DIR, "forms.json");
const SUBMISSIONS_FILE = path.join(DATA_DIR, "submissions.json");

/**
 * Ensures a JSON file exists. If it does not, creates the directory
 * and file with the provided default content.
 */
async function ensureFile(filePath, defaultData) {
  try {
    await fs.access(filePath);
  } catch {
    await fs.mkdir(path.dirname(filePath), { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(defaultData, null, 2), "utf-8");
  }
}

/**
 * Generic JSON reader. Throws a descriptive error if the file
 * contains invalid JSON so callers can return a proper 500 response.
 */
async function readJson(filePath, defaultData) {
  await ensureFile(filePath, defaultData);
  const raw = await fs.readFile(filePath, "utf-8");

  if (!raw || !raw.trim()) {
    return defaultData;
  }

  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`Failed to parse ${path.basename(filePath)}: invalid JSON`);
  }
}

/**
 * Generic JSON writer. Always pretty-prints so the files stay
 * human readable / diffable during development.
 */
async function writeJson(filePath, data) {
  await ensureFile(filePath, []);
  await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

export async function readForms() {
  return readJson(FORMS_FILE, []);
}

export async function writeForms(forms) {
  return writeJson(FORMS_FILE, forms);
}

export async function readSubmissions() {
  return readJson(SUBMISSIONS_FILE, []);
}

export async function writeSubmissions(submissions) {
  return writeJson(SUBMISSIONS_FILE, submissions);
}

/**
 * Generates a unique id. Optionally prefixed (e.g. "form", "field",
 * "submission") so ids are easy to identify when inspecting the
 * JSON files directly.
 */
export function generateId(prefix = "") {
  const id = crypto.randomBytes(8).toString("hex");
  return prefix ? `${prefix}_${id}` : id;
}
