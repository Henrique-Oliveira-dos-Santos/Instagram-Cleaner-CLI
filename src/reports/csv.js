function safeCell(value) {
  const text = String(value ?? "");
  const protectedText = /^[=+\-@\t\r]/.test(text) ? "'" + text : text;
  return '"' + protectedText.replaceAll('"', '""') + '"';
}

export function resultsToCsv(results) {
  const header = ["username", "profile_url", "follows_you", "followers_count", "decision", "reason"];
  const lines = [header.map(safeCell).join(",")];
  for (const row of results) {
    lines.push([
      row.username,
      row.profile_url ?? row.profileUrl,
      row.follows_you === null || row.followsYou === null ? "unknown" :
        (row.follows_you === 1 || row.followsYou === true ? "yes" : "no"),
      row.followers_count ?? row.followersCount ?? "",
      row.decision,
      row.reason
    ].map(safeCell).join(","));
  }
  return lines.join("\n") + "\n";
}
