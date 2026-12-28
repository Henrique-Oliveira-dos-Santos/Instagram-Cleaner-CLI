import { classifyProfile } from "../classifier/classify-profile.js";
import { normalizeUsername, profileUrl } from "../utils/username.js";

function normalizeList(values) {
  const output = new Set();
  for (const item of values ?? []) {
    const username = normalizeUsername(typeof item === "string" ? item : item?.username);
    if (username) output.add(username);
  }
  return [...output].sort();
}

export function analyzeRelationships({
  followers,
  following,
  profileCounts = [],
  protectedUsernames = [],
  threshold = 10000,
  followerListComplete = true
}) {
  const followerNames = normalizeList(followers);
  const followingNames = normalizeList(following);
  const followerSet = new Set(followerNames);
  const protectedSet = new Set(normalizeList(protectedUsernames));
  const countMap = new Map();

  for (const item of profileCounts ?? []) {
    const username = normalizeUsername(item?.username);
    const rawCount = item?.followersCount ?? item?.followers_count;
    if (rawCount === null || rawCount === undefined || rawCount === "") continue;
    const count = Number(rawCount);
    if (username && Number.isSafeInteger(count) && count >= 0) countMap.set(username, count);
  }

  const results = followingNames.map((username) => {
    const followsYou = followerSet.has(username) ? true : followerListComplete ? false : null;
    const followersCount = countMap.has(username) ? countMap.get(username) : null;
    const classification = classifyProfile({
      followsYou,
      followersCount,
      threshold,
      manuallyProtected: protectedSet.has(username),
      followerListComplete
    });
    return {
      username,
      followsYou,
      followersCount,
      decision: classification.decision,
      reason: classification.reason,
      profileUrl: profileUrl(username)
    };
  });

  const mutualTotal = results.filter((item) => item.followsYou === true).length;
  const nonFollowersTotal = results.filter((item) => item.followsYou === false).length;
  const unknownReciprocityTotal = results.filter((item) => item.followsYou === null).length;
  const candidateTotal = results.filter((item) => item.decision === "candidate").length;
  const protectedTotal = results.filter((item) => item.decision === "protected").length;
  const incompleteTotal = results.filter((item) =>
    item.reason === "followers_count_unknown" || item.reason === "follower_list_incomplete"
  ).length;
  const thresholdProtectedTotal = results.filter((item) => item.reason === "above_threshold").length;

  return {
    followers: followerNames,
    following: followingNames,
    results,
    stats: {
      followersTotal: followerNames.length,
      followingTotal: followingNames.length,
      mutualTotal,
      nonFollowersTotal,
      unknownReciprocityTotal,
      candidatesTotal: candidateTotal,
      protectedTotal,
      incompleteTotal,
      thresholdProtectedTotal
    }
  };
}
