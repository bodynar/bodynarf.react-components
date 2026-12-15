/**
 * Requires content for props written inline in JSX.
 *
 * When the written props declare none of the `TContentKeys`, they must satisfy `TContent`.
 * Props objects typed as the full props type declare all the keys, so their content is checked at runtime
 */
export type RequireContent<TProps, TContentKeys extends PropertyKey, TContent> =
    [Extract<keyof TProps, TContentKeys>] extends [never]
        ? TContent
        : unknown;
