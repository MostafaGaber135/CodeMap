// What the site needs from an account service. Only supabase-backend.ts knows which one it is.

export interface AccountUser {
  id: string;
  email: string;
}

/** The learner's document as the account holds it. The version rises with every save. */
export interface AccountCopy {
  version: number;
  data: unknown;
}

export type AccountProblem =
  /** No internet, or the service is down, paused or not set up. Trying again later may work. */
  | "unreachable"
  /** The session has ended, or the account was deleted on another device. */
  | "signed-out"
  | "sign-in-failed"
  | "too-big"
  /** Another device uses a newer version of the site. Reloading this page helps. */
  | "newer-site";

export class AccountError extends Error {
  constructor(readonly problem: AccountProblem) {
    super(problem);
  }
}

/** Every method throws an AccountError when it could not do its job. */
export interface AccountBackend {
  /** Leaves the page for Google, which comes back to `returnTo`. */
  startSignIn(returnTo: string): Promise<void>;
  finishSignIn(code: string): Promise<AccountUser>;
  /** The version of the account's copy; null when nothing was saved yet. */
  loadVersion(): Promise<number | null>;
  load(): Promise<AccountCopy | null>;
  /** Saves only when the account still has the version `replaces`. Null: another device was first. */
  save(data: object, replaces: number | null): Promise<number | null>;
  /** Ends the session on this device. Works without internet too. */
  signOut(): Promise<void>;
  deleteAccount(): Promise<void>;
}
