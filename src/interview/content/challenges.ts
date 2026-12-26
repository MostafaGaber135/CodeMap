import type { Challenge } from "./types";
import { typesEqualityChallenges } from "./challenges/types-equality";
import { closuresChallenges } from "./challenges/closures";
import { thisBindingChallenges } from "./challenges/this-binding";
import { copyingArraysChallenges } from "./challenges/copying-arrays";
import { eventLoopChallenges } from "./challenges/event-loop";
import { promisesAsyncChallenges } from "./challenges/promises-async";
import { domEventsChallenges } from "./challenges/dom-events";

// Every challenge, station by station, in route order. Each station has its own file in
// ./challenges. content.test.ts runs each solution against its tests, checks that the starter
// passes none of them, and runs common wrong answers (testing/wrong-solutions.ts) that must fail
// too, so a half-right answer never looks finished. Timer tests use the harness's fake `clock`: they run at
// once and the same way every time.

export const challenges: Challenge[] = [
  ...typesEqualityChallenges,
  ...closuresChallenges,
  ...thisBindingChallenges,
  ...copyingArraysChallenges,
  ...eventLoopChallenges,
  ...promisesAsyncChallenges,
  ...domEventsChallenges,
];
