/**
 * The `dir` of a text field: what is typed decides. An empty field follows the page, because
 * browsers show the example in an empty field with dir="auto" from left to right, also in Arabic.
 */
export function fieldDirection(value: string) {
  return value ? "auto" : undefined;
}
