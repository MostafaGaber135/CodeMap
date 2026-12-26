export interface Problem {
  rule: string;
  /** The element, in words a person can find it by. */
  element: string;
  detail: string;
}

/** The parts of the screen under a notch, rounded corners or a home bar. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

/**
 * Measures the page as it is laid out now and returns everything a learner would trip over.
 * Runs inside the browser through page.evaluate(), so it can use nothing from outside itself.
 */
export function auditPage(insets: Insets): Problem[] {
  const MIN_TARGET = 44;
  const MIN_FIELD_TEXT = 16;
  const MIN_TEXT = 12;
  /** Arabic letters are narrower, so a line of the same width has more of them. */
  const MAX_LINE_CHARACTERS = { rtl: 100, ltr: 90 };
  /** Between spaces. Longer ones, such as the name of a function in large text, may have to break. */
  const WHOLE_WORD = /(?<=^|[\s(])[\p{L}\p{N}\p{M}_$]{2,14}(?=$|[\s.,:;!?)؟،؛])/gu;
  /** Rounding differs between browsers by up to a pixel. */
  const SLACK = 1;

  interface Rect {
    left: number;
    top: number;
    right: number;
    bottom: number;
  }
  /** Something with a place of its own: a line of text, a control or a block of code. */
  interface Item extends Rect {
    element: Element;
    kind: "text" | "control" | "code";
    /** The nearest ancestor that floats over the page: it may cover what is under it. */
    layer: Element | null;
  }
  interface Surroundings {
    inCode: boolean;
    layer: Element | null;
    /** The nearest ancestor with a border or a background: text must stay inside it. */
    box: Element | null;
    /** Where the preview of a longer text ends. The rest is hidden on purpose, after "…". */
    previewEnd: number;
  }

  const problems: Problem[] = [];
  const items: Item[] = [];
  const controls: Element[] = [];
  const root = document.documentElement;
  const viewWidth = root.clientWidth;
  const viewHeight = window.innerHeight;
  const edges = { left: insets.left, right: viewWidth - insets.right };
  const dialog = document.querySelector("dialog[open]");

  const inWords = (element: Element) => {
    const text = (element.getAttribute("aria-label") ?? element.textContent ?? "").replace(/\s+/g, " ").trim();
    return `${element.tagName.toLowerCase()} "${text.slice(0, 48)}"`;
  };
  const report = (rule: string, element: Element, detail: string) => problems.push({ rule, element: inWords(element), detail });
  const size = (n: number) => `${Math.round(n * 10) / 10}`;
  const checkSides = (element: Element, { left, right }: { left: number; right: number }) => {
    if (left < edges.left - SLACK || right > edges.right + SLACK) report("outside the page", element, `${size(left)}…${size(right)} of ${size(edges.left)}…${size(edges.right)}`);
  };

  const isPainted = (style: CSSStyleDeclaration) =>
    parseFloat(style.borderTopWidth) + parseFloat(style.borderInlineStartWidth) > 0 ||
    !(style.backgroundColor === "transparent" || /[,/] ?0\)$/.test(style.backgroundColor));

  const isForScreenReaders = (style: CSSStyleDeclaration, rect: DOMRect) =>
    style.position === "absolute" && style.overflow === "hidden" && rect.width <= 1 && rect.height <= 1;

  /** Line boxes are taller than their letters and may touch: compare the middle, where letters are. */
  const letters = (rect: Rect): Rect => {
    const trim = (rect.bottom - rect.top) / 4;
    return { left: rect.left, right: rect.right, top: rect.top + trim, bottom: rect.bottom - trim };
  };

  /** Text a learner should be able to read. Hidden from screen readers means: only decoration. */
  const hasReadableText = (element: Element) => {
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) if (texts.currentNode.textContent?.trim() && !texts.currentNode.parentElement?.closest("[aria-hidden='true']")) return true;
    return false;
  };
  /** Decoration that has no room and wraps out of its box, such as the name beside the logo. */
  const hasGivenWay = (element: Element, rect: DOMRect) => {
    const parent = element.parentElement;
    return !!parent && element.matches("[aria-hidden='true']") && getComputedStyle(parent).overflowY === "hidden" && rect.top >= parent.getBoundingClientRect().bottom - SLACK;
  };

  /** Where spaces are kept, the one at the end of a line may stick out. Nobody sees it. */
  const slackAtSide = (style: CSSStyleDeclaration) => SLACK + (style.whiteSpace === "pre-wrap" ? parseFloat(style.fontSize) * 0.4 : 0);

  const floats = (style: CSSStyleDeclaration) =>
    style.position === "fixed" || style.position === "sticky" || (style.position === "absolute" && style.zIndex !== "auto");

  function addText(element: Element, rects: Iterable<DOMRect>, { layer, box, previewEnd }: Surroundings) {
    const slack = slackAtSide(getComputedStyle(element));
    const boxRect = box?.getBoundingClientRect();
    // What scrolled out of a box that scrolls is not lost.
    const boxScrolls = !!box && /auto|scroll/.test(getComputedStyle(box).overflowY);
    for (const rect of rects) {
      if (rect.width < 1) continue;
      const line = letters(rect);
      if (line.top >= previewEnd) continue;
      items.push({ ...line, element, kind: "text", layer });
      checkSides(element, line);
      if (line.top + window.scrollY < 0 && !dialog) report("above the page", element, size(line.top + window.scrollY));
      if (boxRect && !boxScrolls && (line.left < boxRect.left - slack || line.right > boxRect.right + slack || line.top < boxRect.top - SLACK || line.bottom > boxRect.bottom + SLACK))
        report("text outside its box", element, `in ${inWords(box as Element)}`);
    }
  }

  function visit(element: Element, around: Surroundings) {
    const style = getComputedStyle(element);
    if (style.display === "none" || style.visibility === "hidden") return;
    const rect = element.getBoundingClientRect();
    if (isForScreenReaders(style, rect) || hasGivenWay(element, rect)) return;
    const here = { ...around };
    if (floats(style)) here.layer = element;
    if (isPainted(style)) here.box = element;
    const previewLines = parseInt(style.webkitLineClamp) || 0;
    if (previewLines > 0) {
      here.previewEnd = rect.bottom;
      if (rect.height > (previewLines + 0.5) * parseFloat(style.lineHeight)) report("preview is not shortened", element, `${size(rect.height)}px high`);
    }

    if (element.matches("a[href], button, select, input, textarea, summary, [contenteditable='true']")) {
      controls.push(element);
      // A link inside a sentence has a box on every line it runs over.
      const boxes = element instanceof SVGElement ? [] : style.display === "inline" ? element.getClientRects() : [rect];
      for (const { left, top, right, bottom } of boxes) items.push({ left, top, right, bottom, element, kind: "control", layer: here.layer });
      // The shape of a row reaches into the space beside the page. What is written on it does not.
      if (!here.inCode && element instanceof HTMLElement && !element.matches(".row")) checkSides(element, rect);
    }
    if (element instanceof SVGSVGElement) return visitDrawing(element, here);

    const isCode = element.matches("pre, .cm-editor");
    if (isCode) {
      items.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom, element, kind: "code", layer: here.layer });
      checkSides(element, rect);
    }
    here.inCode ||= isCode;

    const sidewaysRoom = element.scrollWidth - element.clientWidth;
    const downwardRoom = element.scrollHeight - element.clientHeight;
    if (!here.inCode && element !== document.body && element.clientWidth > 0 && !element.matches("textarea, select, input")) {
      if (/auto|scroll/.test(style.overflowX) && sidewaysRoom > SLACK) report("scrolls sideways inside", element, `by ${sidewaysRoom}px`);
      if (/hidden|clip/.test(style.overflowX) && sidewaysRoom > slackAtSide(style) && hasReadableText(element)) report("cut at the side", element, `by ${sidewaysRoom}px`);
      if (/hidden|clip/.test(style.overflowY) && downwardRoom > SLACK && hasReadableText(element) && previewLines === 0) report("cut at the bottom", element, `by ${downwardRoom}px`);
    }
    // Code scrolls inside itself and the editor draws its own layers.
    if (element.matches(".cm-editor, pre")) {
      const editable = element.querySelector("[contenteditable='true']");
      if (editable) controls.push(editable);
      return;
    }

    if (element.matches(".code-inline")) checkCode(element);
    let hasText = false;
    const isClosed = element instanceof HTMLDetailsElement && !element.open;
    for (const child of element.childNodes) {
      if (isClosed && !(child instanceof Element && child.matches("summary"))) continue;
      if (child instanceof Element) visit(child, here);
      else if (child instanceof Text && child.data.trim()) {
        const range = document.createRange();
        range.selectNodeContents(child);
        addText(element, range.getClientRects(), here);
        if (here.previewEnd === Infinity) checkWords(child);
        hasText = true;
      }
    }
    if (!hasText) return;
    const fontSize = parseFloat(style.fontSize);
    if (fontSize < MIN_TEXT) report("text too small", element, `${size(fontSize)}px`);
    if (here.previewEnd === Infinity) checkLineLength(element);
  }

  /** The map: its texts and stations. Icons have neither. */
  function visitDrawing(svg: SVGSVGElement, around: Surroundings) {
    const scale = svg.viewBox.baseVal && svg.viewBox.baseVal.width > 0 ? svg.getBoundingClientRect().width / svg.viewBox.baseVal.width : 1;
    const edge = svg.getBoundingClientRect();
    for (const text of svg.querySelectorAll("text")) {
      const rect = text.getBoundingClientRect();
      const fontSize = parseFloat(getComputedStyle(text).fontSize) * scale;
      if (fontSize < MIN_TEXT) report("text too small", text, `${size(fontSize)}px`);
      if (rect.left < edge.left - SLACK || rect.right > edge.right + SLACK) report("cut at the side", text, `outside the map`);
      items.push({ ...letters(rect), element: text, kind: "text", layer: around.layer });
    }
    for (const link of svg.querySelectorAll("a")) {
      const target = link.querySelector("circle")?.getBoundingClientRect();
      if (target && Math.min(target.width, target.height) < MIN_TARGET - 0.5) report("target too small", link, `${size(target.width)}x${size(target.height)}`);
    }
  }

  /** "1" above "0" instead of "10": a box is too narrow for its text. */
  function checkWords(text: Text) {
    if (!text.parentElement) return;
    const range = document.createRange();
    for (const { 0: word, index } of text.data.matchAll(WHOLE_WORD)) {
      range.setStart(text, index);
      range.setEnd(text, index + word.length);
      const { height } = range.getBoundingClientRect();
      if (height > 1.6 * range.getClientRects()[0]?.height) report("word broken in two", text.parentElement, word);
    }
  }

  /** Code in a sentence breaks over two lines only when it is wider than a line. */
  function checkCode(code: Element) {
    const lines = [...code.getClientRects()];
    if (lines.length < 2) return;
    let block = (code.closest(".code-whole") ?? code).parentElement;
    while (block && getComputedStyle(block).display === "inline") block = block.parentElement;
    if (!block) return;
    const { paddingLeft, paddingRight, fontSize } = getComputedStyle(block);
    const room = block.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
    const width = lines.reduce((sum, line) => sum + line.width, 0);
    // What touches the code needs room too: a "و" before it, or a bracket and a full stop after it.
    if (width < room - 2 * parseFloat(fontSize)) report("code broken in two", code, `${size(width)}px wide, with room for ${size(room)}px`);
  }

  function checkLineLength(element: Element) {
    const limit = MAX_LINE_CHARACTERS[getComputedStyle(element).direction as "rtl" | "ltr"];
    if ((element.textContent ?? "").trim().length <= limit) return;
    const lines: { middle: number; characters: number }[] = [];
    const range = document.createRange();
    const texts = document.createTreeWalker(element, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const text = texts.currentNode as Text;
      // A long value in the test results is data, not a line to read.
      if (text.parentElement?.closest(".code-whole")) continue;
      range.selectNodeContents(text);
      const parts = [...range.getClientRects()].filter(({ width }) => width > 0);
      const width = parts.reduce((sum, part) => sum + part.width, 0);
      // Arabic vowel marks take no width.
      const characters = text.data.replace(/[\u064b-\u065f\u0670]/g, "").length;
      for (const part of parts) {
        const middle = (part.top + part.bottom) / 2;
        let line = lines.find((line) => Math.abs(line.middle - middle) < part.height / 2);
        if (!line) lines.push((line = { middle, characters: 0 }));
        line.characters += (characters * part.width) / width;
      }
    }
    const longest = Math.max(0, ...lines.map(({ characters }) => characters));
    if (longest > limit) report("line too long to read", element, `about ${Math.round(longest)} characters`);
  }

  visit(dialog ?? document.body, { inCode: false, layer: null, box: null, previewEnd: Infinity });

  // ---- the page as a whole
  if (root.scrollWidth > viewWidth + SLACK) report("page scrolls sideways", document.body, `by ${root.scrollWidth - viewWidth}px`);

  // ---- things on top of each other
  const contains = (a: Element, b: Element) => a === b || a.contains(b) || b.contains(a);
  const sharedLabel = (a: Element, b: Element) => {
    const label = a.closest("label");
    return !!label && label === b.closest("label");
  };
  items.sort((a, b) => a.top - b.top);
  items.forEach((a, i) => {
    for (let j = i + 1; j < items.length && items[j].top < a.bottom - 2; j++) {
      const b = items[j];
      const width = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const height = Math.min(a.bottom, b.bottom) - b.top;
      if (width <= 2 || height <= 2 || a.layer !== b.layer || contains(a.element, b.element) || sharedLabel(a.element, b.element)) continue;
      report("overlaps", a.element, `with ${inWords(b.element)}`);
    }
  });

  // ---- fixed and sticky parts must leave everything else reachable
  if (!dialog) {
    const layers = [...new Set(items.map((item) => item.layer))].filter((layer) => layer !== null);
    const fixed = layers.filter((layer) => getComputedStyle(layer).position === "fixed").map((layer) => layer.getBoundingClientRect());
    const topBar = Math.max(0, ...layers.filter((layer) => getComputedStyle(layer).position === "sticky" && getComputedStyle(layer).top === "0px").map((layer) => layer.getBoundingClientRect().height));
    const furthest = root.scrollHeight - viewHeight;
    for (const item of items) {
      if (item.layer || item.kind === "code") continue;
      const top = item.top + window.scrollY;
      const bottom = item.bottom + window.scrollY;
      if (bottom - top > viewHeight / 2) continue;
      const free = (from: number, to: number) => Math.max(from, 0) <= Math.min(to, furthest) + SLACK;
      for (const bar of fixed) {
        if (item.right <= bar.left + SLACK || item.left >= bar.right - SLACK) continue;
        const above = free(bottom - bar.top, top - topBar);
        const below = free(bottom - viewHeight, top - bar.bottom);
        if (!above && !below) report("always covered by a fixed button", item.element, `at the end of the page`);
      }
    }
    const room = viewHeight - topBar - Math.max(0, ...fixed.map((bar) => viewHeight - bar.top));
    if (room < viewHeight * 0.55) report("bars leave too little room", document.body, `${size(room)} of ${viewHeight}px`);
  }

  // ---- nothing under the notch or the home bar
  for (const { element, layer, kind, top, bottom } of items) {
    if (kind === "code") continue;
    const style = layer && getComputedStyle(layer);
    const fromTop = style?.position === "sticky" && style.top === "0px" ? top - (layer as Element).getBoundingClientRect().top : style?.position === "fixed" ? top : top + window.scrollY;
    const toBottom = style?.position === "fixed" || dialog ? viewHeight - bottom : root.scrollHeight - bottom - window.scrollY;
    if (!dialog && fromTop < insets.top - SLACK) report("under the notch", element, `${size(fromTop)}px from the top`);
    if (!dialog && toBottom < insets.bottom - SLACK) report("under the home bar", element, `${size(toBottom)}px from the bottom`);
  }

  // ---- an open dialog fits, scrolls inside, and can always be closed
  if (dialog) {
    const rect = dialog.getBoundingClientRect();
    if (rect.width === 0) report("open dialog is invisible", dialog, "the page behind it does not react");
    if (rect.top < -SLACK || rect.bottom > viewHeight + SLACK || rect.left < -SLACK || rect.right > viewWidth + SLACK)
      report("dialog does not fit", dialog, `${size(rect.top)}…${size(rect.bottom)} of ${viewHeight}`);
    if (dialog.scrollHeight > dialog.clientHeight + SLACK && !/auto|scroll/.test(getComputedStyle(dialog).overflowY)) report("dialog does not scroll", dialog, "");
    const before = dialog.scrollTop;
    for (const position of [0, dialog.scrollHeight]) {
      dialog.scrollTop = position;
      const close = dialog.querySelector("button")?.getBoundingClientRect();
      if (rect.width > 0 && (!close || close.top < rect.top - SLACK || close.bottom > Math.min(rect.bottom, viewHeight) + SLACK)) report("dialog cannot be closed here", dialog, "its close button is out of view");
    }
    const lowest = Math.max(...items.filter(({ element }) => dialog.contains(element)).map(({ element }) => element.getBoundingClientRect().bottom));
    if (rect.width > 0 && lowest > Math.min(rect.bottom, viewHeight - insets.bottom) + SLACK) report("dialog ends out of reach", dialog, `${size(lowest)} of ${viewHeight - insets.bottom}`);
    dialog.scrollTop = before;
  }

  // ---- fields and touch targets
  for (const field of controls) {
    if (!field.matches("textarea, select, [contenteditable='true'], input:not([type=checkbox], [type=radio], [type=file])")) continue;
    const { fontSize, direction } = getComputedStyle(field);
    if (parseFloat(fontSize) < MIN_FIELD_TEXT) report("field text under 16px", field, fontSize);
    if (field.matches(":placeholder-shown") && direction !== getComputedStyle(root).direction) report("example runs the wrong way", field, field.getAttribute("placeholder") ?? "");
  }
  const start = { x: window.scrollX, y: window.scrollY };
  for (const control of controls) {
    if (control instanceof SVGElement || control.matches("[contenteditable='true']")) continue;
    const label = control.closest("label") ?? (control.id ? document.querySelector(`label[for="${CSS.escape(control.id)}"]`) : null);
    const target = control.matches("input[type=checkbox], input[type=radio], input[type=file]") && label ? label : control;
    const rect = target.getBoundingClientRect();
    if (rect.width >= MIN_TARGET - 0.5 && rect.height >= MIN_TARGET - 0.5) continue;
    // Smaller than it should be, unless an invisible area around it takes the touch.
    target.scrollIntoView({ block: "center", inline: "nearest", behavior: "instant" });
    const now = target.getBoundingClientRect();
    const [x, y] = [(now.left + now.right) / 2, (now.top + now.bottom) / 2];
    const reach = MIN_TARGET / 2 - 1;
    const isHit = ([dx, dy]: number[]) => {
      const hit = document.elementFromPoint(x + dx, y + dy);
      return !!hit && (target.contains(hit) || hit === target);
    };
    const halfWidth = Math.max(reach, now.width / 2 - 1);
    const points = [[0, -reach], [0, reach], ...(now.width < MIN_TARGET ? [[-halfWidth, 0], [halfWidth, 0]] : [])];
    if (!points.every(isHit)) report("target too small", target, `${size(rect.width)}x${size(rect.height)}`);
  }
  window.scrollTo({ left: start.x, top: start.y, behavior: "instant" });

  return problems;
}

/** Whether light and dark differ in colour only: every element has the same place and size in both. */
export function themesShareLayout(): boolean {
  const places = () =>
    [...document.body.querySelectorAll("*")]
      .map((element) => {
        const { x, y, width, height } = element.getBoundingClientRect();
        return [x, y, width, height].map(Math.round).join(" ");
      })
      .join("|");
  const { classList, style } = document.documentElement;
  const switchTheme = () => {
    style.colorScheme = classList.toggle("dark") ? "dark" : "light";
  };
  const before = places();
  switchTheme();
  const after = places();
  switchTheme();
  return before === after;
}
