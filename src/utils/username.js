const USERNAME_PATTERN = /^[a-z0-9._]{1,30}$/i;

export function normalizeUsername(input) {
  if (typeof input !== "string") return null;
  let value = input.trim();
  if (!value) return null;

  if (value.startsWith("@")) value = value.slice(1);

  if (/^https?:\/\//i.test(value)) {
    try {
      const url = new URL(value);
      const host = url.hostname.toLowerCase();
      if (host !== "instagram.com" && host !== "www.instagram.com") return null;
      value = url.pathname.split("/").filter(Boolean)[0] ?? "";
      if (["accounts", "explore", "p", "reel", "reels", "stories", "direct"].includes(value.toLowerCase())) return null;
    } catch {
      return null;
    }
  } else {
    value = value.split(/[/?#]/, 1)[0];
  }

  if (!USERNAME_PATTERN.test(value)) return null;
  return value.toLowerCase();
}

export function profileUrl(username) {
  const normalized = normalizeUsername(username);
  if (!normalized) throw new TypeError("Nome de usuario invalido.");
  return "https://www.instagram.com/" + normalized + "/";
}
