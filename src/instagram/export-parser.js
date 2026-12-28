import { readdir, readFile } from "node:fs/promises";
import { join } from "node:path";
import { normalizeUsername } from "../utils/username.js";

async function walk(directory) {
  const found = [];
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries) {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) {
      found.push(...await walk(path));
    } else if (entry.isFile() && entry.name.toLowerCase().endsWith(".json")) {
      found.push(path);
    }
  }
  return found;
}

function locateEntries(document, kind) {
  if (Array.isArray(document)) return document;
  if (!document || typeof document !== "object") return null;

  const keys = kind === "followers"
    ? ["relationships_followers", "followers", "connections"]
    : ["relationships_following", "following", "connections"];

  for (const key of keys) {
    if (Array.isArray(document[key])) return document[key];
  }
  return null;
}

function usernameFromEntry(entry) {
  if (typeof entry === "string") return normalizeUsername(entry);
  if (!entry || typeof entry !== "object") return null;

  const first = Array.isArray(entry.string_list_data) ? entry.string_list_data[0] : null;
  const fromHref = normalizeUsername(first?.href);
  if (fromHref) return fromHref;

  return normalizeUsername(first?.value ?? entry.title ?? entry.username ?? null);
}

function parseRelationshipFile(content, filePath, kind) {
  let document;
  try {
    document = JSON.parse(content);
  } catch (error) {
    throw new Error("JSON invalido em " + filePath + ": " + error.message);
  }

  const entries = locateEntries(document, kind);
  if (!entries) {
    throw new Error("Formato de exportacao nao reconhecido em " + filePath + ".");
  }

  const names = new Set();
  for (const entry of entries) {
    const username = usernameFromEntry(entry);
    if (username) names.add(username);
  }
  return [...names];
}

function detectMissingParts(paths) {
  const indexes = paths
    .map((path) => /followers_(\d+)\.json$/i.exec(path)?.[1])
    .filter(Boolean)
    .map(Number)
    .sort((a, b) => a - b);

  if (indexes.length < 2) return [];
  const present = new Set(indexes);
  const missing = [];
  for (let index = indexes[0]; index <= indexes[indexes.length - 1]; index += 1) {
    if (!present.has(index)) missing.push(index);
  }
  return missing;
}

async function parseProfileCounts(path) {
  if (!path) return [];
  let doc;
  try {
    doc = JSON.parse(await readFile(path, "utf8"));
  } catch (error) {
    throw new Error("Nao foi possivel ler profile_counts.json: " + error.message);
  }

  const rows = Array.isArray(doc)
    ? doc
    : Object.entries(doc ?? {}).map(([username, value]) =>
        typeof value === "object" && value !== null
          ? { username, ...value }
          : { username, followersCount: value, source: "manual-file" }
      );

  return rows.map((row) => ({
    username: normalizeUsername(row.username ?? row.user),
    followersCount: Number(row.followersCount ?? row.followers_count),
    source: String(row.source ?? "manual-file"),
    checkedAt: String(row.checkedAt ?? row.checked_at ?? new Date().toISOString())
  })).filter((row) => row.username && Number.isSafeInteger(row.followersCount) && row.followersCount >= 0);
}

export async function loadInstagramExport(directory) {
  const allFiles = await walk(directory);
  const followerFiles = allFiles
    .filter((path) => /(^|\/)followers(?:_\d+)?\.json$/i.test(path.replaceAll("\\", "/")))
    .sort((a, b) => {
      const ai = Number(/followers_(\d+)\.json$/i.exec(a)?.[1] ?? 0);
      const bi = Number(/followers_(\d+)\.json$/i.exec(b)?.[1] ?? 0);
      return ai - bi || a.localeCompare(b);
    });
  const followingFiles = allFiles.filter((path) => /(^|\/)following\.json$/i.test(path.replaceAll("\\", "/")));
  const countFiles = allFiles.filter((path) => /(^|\/)profile_counts\.json$/i.test(path.replaceAll("\\", "/")));

  if (followerFiles.length === 0) {
    throw new Error("Nenhum followers_1.json ou followers.json foi encontrado na pasta.");
  }
  if (followingFiles.length !== 1) {
    throw new Error("Era esperado exatamente um following.json. Encontrados: " + followingFiles.length + ". Escolha a pasta de uma unica exportacao.");
  }
  if (countFiles.length > 1) {
    throw new Error("Mais de um profile_counts.json foi encontrado. Escolha uma pasta de exportacao mais especifica.");
  }

  const followerParts = [];
  for (const path of followerFiles) {
    const entries = parseRelationshipFile(await readFile(path, "utf8"), path, "followers");
    followerParts.push(...entries);
  }
  const following = parseRelationshipFile(await readFile(followingFiles[0], "utf8"), followingFiles[0], "following");
  const followers = [...new Set(followerParts)].sort();
  const missingFollowerParts = detectMissingParts(followerFiles);

  return {
    followers,
    following,
    profileCounts: await parseProfileCounts(countFiles[0]),
    files: {
      followers: followerFiles,
      following: followingFiles[0],
      profileCounts: countFiles[0] ?? null
    },
    missingFollowerParts,
    followerListComplete: missingFollowerParts.length === 0
  };
}
