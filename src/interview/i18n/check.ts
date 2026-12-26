// Checks that every language has the same messages with the same {arguments}. TypeScript already
// rejects a missing or extra key in en.ts; this catches what types cannot: an argument renamed or
// forgotten in one language, an empty message, or broken ICU syntax.

type Tree = { [key: string]: string | Tree };

/** The argument names in an ICU message, e.g. "{done} of {total}" -> done, total. */
export function icuArguments(message: string): Set<string> {
  const found = new Set<string>();
  let i = 0;
  // The explicit type lets TypeScript see that nothing runs after a call to fail().
  const fail: (why: string) => never = (why) => {
    throw new Error(`${why} at ${i} in "${message}"`);
  };
  const skipSpaces = () => {
    while (i < message.length && /\s/.test(message[i])) i++;
  };

  function parseText(inBranch: boolean): void {
    while (i < message.length) {
      const ch = message[i];
      if (ch === "{") {
        i++;
        parseArgument();
      } else if (ch === "}") {
        if (inBranch) return;
        fail("Unexpected }");
      } else {
        i++;
      }
    }
    if (inBranch) fail("Missing }");
  }

  function parseArgument(): void {
    skipSpaces();
    const name = /^[A-Za-z_]\w*/.exec(message.slice(i));
    if (!name) fail("Expected an argument name");
    found.add(name[0]);
    i += name[0].length;
    skipSpaces();
    if (message[i] === "}") {
      i++;
      return;
    }
    if (message[i] !== ",") fail("Expected , or }");
    i++;
    skipSpaces();
    const type = /^\w+/.exec(message.slice(i));
    if (!type) fail("Expected an argument type");
    i += type[0].length;
    skipSpaces();
    if (type[0] === "plural" || type[0] === "select" || type[0] === "selectordinal") {
      if (message[i] !== ",") fail("Expected , after the type");
      i++;
      const keys: string[] = [];
      for (;;) {
        skipSpaces();
        if (message[i] === "}") {
          i++;
          break;
        }
        const key = /^=?[\w-]+/.exec(message.slice(i));
        if (!key) fail("Expected a branch key");
        keys.push(key[0]);
        i += key[0].length;
        skipSpaces();
        if (message[i] !== "{") fail("Expected { after a branch key");
        i++;
        parseText(true);
        i++; // the closing }
      }
      if (!keys.includes("other")) fail(`The ${type[0]} needs an "other" branch`);
      return;
    }
    // number, date, time: an optional style, then }.
    if (message[i] === ",") {
      while (i < message.length && message[i] !== "}") i++;
    }
    if (message[i] !== "}") fail("Missing }");
    i++;
  }

  parseText(false);
  return found;
}

function walk(tree: Tree, prefix = ""): Map<string, string> {
  const out = new Map<string, string>();
  for (const [key, value] of Object.entries(tree)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === "string") out.set(path, value);
    else for (const [k, v] of walk(value, path)) out.set(k, v);
  }
  return out;
}

/** Every problem found across languages. The first language is the reference. */
export function findMessageProblems(byLocale: Record<string, object>): string[] {
  const problems: string[] = [];
  const entries = Object.entries(byLocale).map(([locale, tree]) => [locale, walk(tree as Tree)] as const);
  const [refLocale, ref] = entries[0];
  const argsOf = (locale: string, key: string, message: string): Set<string> | null => {
    try {
      return icuArguments(message);
    } catch (error) {
      problems.push(`${locale} ${key}: ${(error as Error).message}`);
      return null;
    }
  };
  for (const [locale, flat] of entries) {
    for (const [key, message] of flat) {
      if (!message.trim()) problems.push(`${locale} ${key}: empty message`);
      if (!ref.has(key)) problems.push(`${locale} ${key}: not in ${refLocale}`);
    }
    for (const key of ref.keys()) if (!flat.has(key)) problems.push(`${locale} ${key}: missing`);
  }
  for (const [key, message] of ref) {
    const refArgs = argsOf(refLocale, key, message);
    for (const [locale, flat] of entries.slice(1)) {
      const other = flat.get(key);
      if (other === undefined) continue;
      const args = argsOf(locale, key, other);
      if (!refArgs || !args) continue;
      const a = [...refArgs].sort().join(", ");
      const b = [...args].sort().join(", ");
      if (a !== b) problems.push(`${locale} ${key}: arguments {${b}} differ from ${refLocale} {${a}}`);
    }
  }
  return problems;
}

export function assertSameMessages(byLocale: Record<string, object>): void {
  const problems = findMessageProblems(byLocale);
  if (problems.length > 0) throw new Error(`Translations are incomplete:\n- ${problems.join("\n- ")}`);
}
