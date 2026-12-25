import type { AppLocale } from "../routing";
import { assertSameMessages } from "../check";
import ar from "./ar";
import en from "./en";
import type { Messages } from "./types";

export const messages: Record<AppLocale, Messages> = { ar, en };

// Runs when the messages load, including during `next build`: a message whose {arguments} differ
// between languages, or that is empty, stops the build. Missing keys already fail type checking.
assertSameMessages(messages);
