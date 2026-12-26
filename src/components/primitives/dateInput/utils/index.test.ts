import { afterEach, describe, expect, it, vi } from "vitest";

import { formatDate, getFormatLength, getPlaceholder, parseDate, parseFormat } from "@bbr/components/dateInput/utils";

const defaultFormatDescriptor = {
    separator: ".",
    parts: [
        { type: "day", length: 2, start: 0, end: 2 },
        { type: "month", length: 2, start: 3, end: 5 },
        { type: "year", length: 4, start: 6, end: 10 }
    ]
};

describe("parseFormat", () => {
    afterEach(() => {
        vi.restoreAllMocks();
    });

    it("parses the supported tokens with the separator of the format", () => {
        expect(parseFormat("dd.MM.yyyy")).toEqual(defaultFormatDescriptor);
        expect(parseFormat("MM/dd/yyyy")).toEqual({
            separator: "/",
            parts: [
                { type: "month", length: 2, start: 0, end: 2 },
                { type: "day", length: 2, start: 3, end: 5 },
                { type: "year", length: 4, start: 6, end: 10 }
            ]
        });
    });

    it.each([["DD.MM.YYYY"], ["dd-MM-yy"], ["DD/MM/YYYY"], ["yyyy.MM"], ["dd.MM.dd"], ["constructor.MM.yyyy"]])(
        'gives the descriptor of dd.MM.yyyy for the format "%s"',
        (format: string) => {
            expect(parseFormat(format)).toEqual(defaultFormatDescriptor);
        }
    );

    it("warns in development about the unsupported format", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

        parseFormat("DD.MM.YYYY");

        expect(warn).toHaveBeenCalledTimes(1);
        expect(warn).toHaveBeenCalledWith(
            '[DateInput] Unsupported date format "DD.MM.YYYY": only the dd, MM and yyyy tokens are recognized. "dd.MM.yyyy" is used'
        );
    });

    it("does not warn about a supported format", () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => undefined);

        parseFormat("MM/dd/yyyy");

        expect(warn).not.toHaveBeenCalled();
    });

    it("gives the fallback descriptor the placeholder, the length and the dates of the default format", () => {
        const descriptor = parseFormat("DD.MM.YYYY");

        expect(getPlaceholder(descriptor)).toBe("dd.MM.yyyy");
        expect(getFormatLength(descriptor)).toBe(10);
        expect(formatDate(new Date(2024, 2, 5), descriptor)).toBe("05.03.2024");
    });
});

it("checks separators and preserves four-digit years below 0100", () => {
    const format = parseFormat("dd.MM.yyyy");
    expect(parseDate("01/02/2024", format)).toBeUndefined();
    expect(parseDate("29.02.0004", format)?.getFullYear()).toBe(4);
    expect(parseDate("29.02.0005", format)).toBeUndefined();
});
