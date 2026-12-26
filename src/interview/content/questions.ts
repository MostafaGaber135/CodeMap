import type { Question } from "./types";
import { typesEquality } from "./questions/types-equality";
import { closures } from "./questions/closures";
import { thisBinding } from "./questions/this-binding";
import { copyingArrays } from "./questions/copying-arrays";
import { eventLoop } from "./questions/event-loop";
import { promisesAsync } from "./questions/promises-async";
import { domEvents } from "./questions/dom-events";
import { reactComponents } from "./questions/react-components";
import { reactState } from "./questions/react-state";
import { reactEffects } from "./questions/react-effects";
import { reactRefsHooks } from "./questions/react-refs-hooks";
import { reactContextForms } from "./questions/react-context-forms";

// Every question, station by station, in route order. Each station has its own file in
// ./questions. JavaScript outputs are checked by js-samples.test.ts, React ones by
// react-samples.test.ts, which run the code exactly as written.

export const questions: Question[] = [
  ...typesEquality,
  ...closures,
  ...thisBinding,
  ...copyingArrays,
  ...eventLoop,
  ...promisesAsync,
  ...domEvents,
  ...reactComponents,
  ...reactState,
  ...reactEffects,
  ...reactRefsHooks,
  ...reactContextForms,
];
