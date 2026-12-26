import { isNullish } from "@bodynarf/utils";

/**
 * Split an `accept` attribute value into normalized lower-cased tokens
 *
 * @param accept - Raw `accept` attribute value (e.g. `"image/*,.pdf"`), or nothing to accept every file
 * @returns Array of lower-cased tokens; empty when the filter is not set
 * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept
 */
export const tokenizeFileAccept = (accept?: string): string[] => {
    if (isNullish(accept)) {
        return [];
    }

    return accept
        .split(",")
        .map((token) => token.trim().toLowerCase())
        .filter((token) => token.length > 0);
};

/**
 * Check whether a file matches the `accept` tokens
 *
 * @param mimeType - File MIME type
 * @param fileName - File name, used by the extension tokens; empty when it is not known yet (during a drag)
 * @param tokens - Tokens from {@link tokenizeFileAccept}; empty means "accept everything"
 * @returns `false` only when the file is known not to match. During a drag the file name is empty,
 * so with extensions among the tokens the file is never rejected
 */
export const isFileAccepted = (mimeType: string, fileName: string, tokens: string[]): boolean => {
    if (tokens.length === 0) {
        return true;
    }

    const type = mimeType.toLowerCase();
    const name = fileName.toLowerCase();

    const matched = tokens.some((token) => {
        if (token === "*/*" || token === "*") {
            return true;
        }

        if (token.endsWith("/*")) {
            return type.startsWith(token.slice(0, -1));
        }

        if (token.startsWith(".")) {
            return name.endsWith(token);
        }

        return type === token;
    });

    if (matched) {
        return true;
    }

    // A file with an allowed extension can have a type of its own (`.pdf` is `application/pdf`):
    // only the drop or the pick, where the name is known, rejects it
    return name === "" && tokens.some((token) => token.startsWith("."));
};
