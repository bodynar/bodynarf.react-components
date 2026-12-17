import { describe, expect, it } from "vitest";

import { isFileAccepted, tokenizeFileAccept } from "@bbr/utils";

describe("tokenizeFileAccept", () => {
    it("gives no tokens without a filter", () => {
        expect(tokenizeFileAccept()).toEqual([]);
        expect(tokenizeFileAccept("")).toEqual([]);
    });

    it("splits by comma and trims the tokens", () => {
        expect(tokenizeFileAccept("image/*, .pdf ,.dwg")).toEqual(["image/*", ".pdf", ".dwg"]);
    });

    it("skips empty tokens", () => {
        expect(tokenizeFileAccept(" , ,")).toEqual([]);
    });

    it("lower-cases the tokens", () => {
        expect(tokenizeFileAccept("IMAGE/PNG,.PDF")).toEqual(["image/png", ".pdf"]);
    });
});

describe("isFileAccepted", () => {
    it("accepts every file without tokens", () => {
        expect(isFileAccepted("text/plain", "notes.txt", [])).toBe(true);
        expect(isFileAccepted("", "", [])).toBe(true);
    });

    it("matches a MIME type exactly", () => {
        const tokens = tokenizeFileAccept("application/pdf");

        expect(isFileAccepted("application/pdf", "doc.pdf", tokens)).toBe(true);
        expect(isFileAccepted("text/plain", "doc.pdf", tokens)).toBe(false);
    });

    it("ignores the case of the type and the name", () => {
        const tokens = tokenizeFileAccept("image/*,.DWG");

        expect(isFileAccepted("IMAGE/PNG", "photo.jpg", tokens)).toBe(true);
        expect(isFileAccepted("", "PLAN.DWG", tokens)).toBe(true);
        expect(isFileAccepted("application/pdf", "doc.pdf", tokens)).toBe(false);
    });

    it("matches a group of types by the wildcard", () => {
        const tokens = tokenizeFileAccept("image/*");

        expect(isFileAccepted("image/png", "photo.png", tokens)).toBe(true);
        expect(isFileAccepted("image/jpeg", "", tokens)).toBe(true);
        expect(isFileAccepted("text/plain", "photo.png", tokens)).toBe(false);
    });

    it("accepts everything with the any-type tokens", () => {
        expect(isFileAccepted("text/plain", "notes.txt", ["*/*"])).toBe(true);
        expect(isFileAccepted("text/plain", "notes.txt", ["*"])).toBe(true);
    });

    it("matches a file by its extension", () => {
        const tokens = tokenizeFileAccept(".dwg,.log");

        expect(isFileAccepted("", "plan.dwg", tokens)).toBe(true);
        expect(isFileAccepted("", "plan.dwg.bak", tokens)).toBe(false);
        expect(isFileAccepted("", "plan.pdf", tokens)).toBe(false);
    });

    it("matches either the type or the extension", () => {
        const tokens = tokenizeFileAccept("image/*,.pdf");

        expect(isFileAccepted("application/pdf", "doc.pdf", tokens)).toBe(true);
        expect(isFileAccepted("", "doc.pdf", tokens)).toBe(true);
        expect(isFileAccepted("image/png", "photo.jpg", tokens)).toBe(true);
        expect(isFileAccepted("application/zip", "archive.zip", tokens)).toBe(false);
    });

    it("does not reject a dragged file by its extension: the name is not known yet", () => {
        const withExtensions = tokenizeFileAccept(".dwg,.log");
        const typesOnly = tokenizeFileAccept("application/pdf,text/plain");
        const mixed = tokenizeFileAccept("image/*,.pdf");

        expect(isFileAccepted("", "", withExtensions)).toBe(true);
        expect(isFileAccepted("text/plain", "", mixed)).toBe(true);
        expect(isFileAccepted("application/zip", "", typesOnly)).toBe(false);
    });
});
