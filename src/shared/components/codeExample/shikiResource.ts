import { BundledLanguage, bundledThemes, codeToHtml, type ThemeRegistration } from "shiki";

/** Pending highlight record */
type PendingRecord = {
    status: "pending";
    promise: Promise<void>;
};

/** Successful highlight record */
type SuccessRecord = {
    status: "success";
    result: string;
};

/** Error highlight record */
type ErrorRecord = {
    status: "error";
    error: unknown;
};

/** Union type of all possible record states */
type RecordType = PendingRecord | SuccessRecord | ErrorRecord;

/** Cache for highlighted code records */
const cache = new Map<string, RecordType>();

/**
 * Build cache key from code and language
 * @param code Source code string
 * @param lang Language identifier
 * @returns Unique cache key
 */
const getKey = (code: string, lang: BundledLanguage) =>
    `${lang}:${code}`;

/**
 * Give a path in quotes the break points of its slashes, so that a line which wraps breaks there and not inside a word.
 * `<wbr>` adds no text, so the code copies as it was
 * @param html Highlighted code
 * @returns Highlighted code with `<wbr>` after every slash inside quotes
 */
const addPathBreaks = (html: string): string =>
    html.replace(
        />([^<]+)</g,
        (_match, text: string) => `>${text.replace(/&quot;[^<]*?&quot;|"[^"<]*"/g, quoted => quoted.replace(/\//g, "/<wbr>"))}<`
    );

/**
 * Inks of the theme "one-light" that were too light on the block of code, with their darker shades
 * (decision 14 of the plan of the redesign). The strings, types, variables and functions named by the
 * decision gave 3.06–3.88:1 on the paper #FAFAFA; the cyan of the operators and the grey of the
 * comments, 4.00:1 and 2.47:1, were darkened with them. Every shade gives at least 4.5:1
 */
const DARKER_INKS: ReadonlyMap<string, string> = new Map([
    ["#50A14F", "#2F7D2E"], // strings: 3.07:1 → 4.91:1
    ["#C18401", "#8A5E00"], // types and classes: 3.06:1 → 5.46:1
    ["#E45649", "#C4392B"], // variables and tags: 3.51:1 → 5.07:1
    ["#4078F2", "#2B5FD0"], // functions and headings: 3.88:1 → 5.51:1
    ["#0184BC", "#0279AD"], // operators and literals: 4.00:1 → 4.63:1
    ["#A0A1A7", "#70727B"], // comments: 2.47:1 → 4.59:1
]);

/** The theme "one-light" with the inks of DARKER_INKS replaced; loaded once */
const theme: Promise<ThemeRegistration> = bundledThemes["one-light"]().then(module => {
    const base = module.default;

    return {
        ...base,
        name: "bbr-light",
        displayName: "BBR Light",
        tokenColors: (base.tokenColors ?? []).map(rule => {
            const shade = rule.settings?.foreground == null
                ? undefined
                : DARKER_INKS.get(rule.settings.foreground.toUpperCase());

            return shade == null ? rule : { ...rule, settings: { ...rule.settings, foreground: shade } };
        }),
    };
});

/**
 * Get syntax-highlighted HTML for given code.
 * Uses Shiki with the theme "one-light" darkened by DARKER_INKS. Throws a promise while pending (for use with React Suspense)
 * @param code Source code to highlight
 * @param lang Language of the code
 * @returns Highlighted HTML string
 */
export const getHighlightedCode = (
    code: string,
    lang: BundledLanguage
): string => {
    const key = getKey(code, lang);

    const cached = cache.get(key);

    if (!cached) {
        let record: RecordType = {
            status: "pending",
            promise: Promise.resolve(), // временно, заменим ниже
        };

        const promise = theme
            .then(loaded => codeToHtml(code, { lang, theme: loaded }))
            .then(
            (result) => {
                record = {
                    status: "success",
                    result: addPathBreaks(result),
                };

                cache.set(key, record);
            },
            (error: unknown) => {
                record = {
                    status: "error",
                    error,
                };

                cache.set(key, record);
            }
        );

        record = {
            status: "pending",
            promise,
        };

        cache.set(key, record);
        throw promise;
    }

    if (cached.status === "pending") {
        throw cached.promise;
    }

    if (cached.status === "error") {
        throw cached.error;
    }

    return cached.result;
};
