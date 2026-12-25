/** Custom mask tokens. They extend the built-in ones and override those with the same key */
export type MaskTokens = Readonly<Record<string, RegExp>>;

/**
 * Input mask.
 *
 * A string of tokens and literals: `9` — digit, `a` — letter, `A` — uppercase letter, `*` — digit or letter.
 * `\` escapes the next character, `?` makes the rest of the mask optional. The suffix is filled in order, without skipping slots.
 *
 * Or an array where strings are literals and regular expressions are tokens.
 */
export type MaskPattern = string | ReadonlyArray<string | RegExp>;

/** Converts an entered character before it is checked against the mask */
export type MaskTransform = (char: string) => string;
