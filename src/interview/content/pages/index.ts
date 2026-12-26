import type { InfoPage } from "../types";
import { help } from "./help";
import { privacy } from "./privacy";
import { sources } from "./sources";
import { terms } from "./terms";

/** The pages about the site itself, in the order of the footer. The key is the page's address. */
export const infoPages = { help, sources, privacy, terms } satisfies Record<string, InfoPage>;

export type InfoPageId = keyof typeof infoPages;

export const infoPageIds = Object.keys(infoPages) as InfoPageId[];
