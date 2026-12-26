// The address when a learner comes back from Google, and the one Google sends them back to.

/** What the sign-in adds to the address. None of it means anything to a page. */
const SIGN_IN_PARAMS = ["code", "error", "error_code", "error_description", "sb"];

export interface Arrival {
  code: string | null;
  /** "access_denied" when the learner pressed cancel. */
  error: string | null;
}

export function readArrival(address: string): Arrival {
  const params = new URL(address).searchParams;
  return { code: params.get("code"), error: params.get("error") };
}

/** The same address without what the sign-in added. */
export function cleanAddress(address: string): string {
  const url = new URL(address);
  for (const name of SIGN_IN_PARAMS) url.searchParams.delete(name);
  if (/^#(error|sb)\b/.test(url.hash)) url.hash = "";
  return url.href;
}

/** Always a page of this site: it is made from the page the learner is on, never from a parameter. */
export function returnAddress(address: string): string {
  const url = new URL(cleanAddress(address));
  url.hash = "";
  return url.href;
}
