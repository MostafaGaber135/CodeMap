/** Where the session is kept in localStorage. Known without loading the account service's code. */
export const SESSION_KEY = "codemap.session";
/** Made when a sign-in starts. A code in the address without it was not asked for by this browser. */
const VERIFIER_KEY = `${SESSION_KEY}-code-verifier`;

function has(key: string): boolean {
  try {
    return localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

export const hasSession = () => has(SESSION_KEY);
export const hasStartedSignIn = () => has(VERIFIER_KEY);

export function removeSession(): void {
  try {
    for (const key of Object.keys(localStorage)) if (key.startsWith(SESSION_KEY)) localStorage.removeItem(key);
  } catch {
    // Storage is blocked, so nothing was kept in it.
  }
}
