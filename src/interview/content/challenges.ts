import type { Challenge } from "./types";
import { deepEqualChallenge, onceChallenge } from "./challenges/first";
import { closuresChallenges, typesChallenges } from "./challenges/types-closures";
import { copyingChallenges, thisChallenges } from "./challenges/objects-arrays";
import { domChallenges, eventLoopChallenges, promisesChallenges } from "./challenges/async-dom";

// All challenges, in the order of the stations on the map. Each station's file says how its
// challenges are checked; content.test.ts runs every solution, starter and wrong answer.

export const challenges: Challenge[] = [
  deepEqualChallenge,
  ...typesChallenges,
  onceChallenge,
  ...closuresChallenges,
  ...thisChallenges,
  ...copyingChallenges,
  ...eventLoopChallenges,
  ...promisesChallenges,
  ...domChallenges,
];
