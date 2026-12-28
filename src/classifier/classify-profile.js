export function classifyProfile({
  followsYou,
  followersCount = null,
  threshold = 10000,
  manuallyProtected = false,
  followerListComplete = true
}) {
  if (!Number.isInteger(threshold) || threshold < 0) {
    throw new TypeError("O limite de seguidores precisa ser um inteiro nao negativo.");
  }

  if (manuallyProtected) {
    return { decision: "protected", reason: "manual_protection" };
  }

  if (followsYou === true) {
    return { decision: "keep", reason: "mutual_follow" };
  }

  if (followerListComplete !== true || followsYou === null || followsYou === undefined) {
    return { decision: "protected", reason: "follower_list_incomplete" };
  }

  if (!Number.isInteger(followersCount) || followersCount < 0) {
    return { decision: "protected", reason: "followers_count_unknown" };
  }

  if (followersCount > threshold) {
    return { decision: "protected", reason: "above_threshold" };
  }

  return { decision: "candidate", reason: "not_mutual_within_threshold" };
}
