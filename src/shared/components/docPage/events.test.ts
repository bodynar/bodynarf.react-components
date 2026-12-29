import { test, expect } from "vitest";
import { appendEvent, previewLimit, type Invocation } from "./events";
test("bounds history and avoids secrets and cycles", () => {
    const loop: Record<string, unknown> = { password: "secret" };
    loop.self = loop;
    let log: Invocation[] = [];
    for (let i = 0; i < 42; i++) log = appendEvent(log, "Button", "onClick", [i, loop]);
    expect(log).toHaveLength(30);
    expect(log.at(-1)?.n).toBe(42);
    expect(log.at(-1)?.args).toContain("[cycle]");
    expect(log.at(-1)?.args).not.toContain("secret");
    expect(appendEvent([], "Password", "onValueChange", ["abc"])[0].args).toBe("[redacted]");
});
test("redacts sensitive values, bounds nesting and allows shared references", () => {
    const show = (...args: unknown[]) => appendEvent([], "Text", "change", args)[0].args;
    const obj = { ok: 1 };
    expect(show(obj, obj)).toBe('[{"ok":1},{"ok":1}]');
    expect(show({ pwd: "leak", authorization: "leak", cookie: "leak" }, "Bearer leak")).not.toContain("leak");
    expect(show("a".repeat(900))).toHaveLength(previewLimit);
    expect(
        show({
            get value() {
                throw Error("broken");
            }
        })
    ).toBe("[unavailable]");
    expect(appendEvent([], "OtpInput", "value", ["123"])[0].args).toBe("[redacted]");
});
test("masks compound secret fields and credentials inside event text", () => {
    const args = [
        {
            totp: "leak",
            hotpField: "leak",
            otpCode: "leak",
            otpValue: "leak",
            userPass: "leak",
            passConfirm: "leak",
            nested: { details: "Authorization: Bearer leak" },
            status: "ready"
        },
        "prefix ghp_leak"
    ];
    const row = appendEvent([], "Text", "change", args)[0];
    expect(row.args).not.toContain("leak");
    expect(row.args).toContain("ready");
    expect(appendEvent([], "Text", "onOtpChange", args)[0].args).toBe("[redacted]");
});
test("recognizes credential formats without hiding unrelated words", () => {
    for (const token of [
        "key_github_pat_test",
        "xoxb-test",
        "AKIA" + "A".repeat(16),
        "prefix_sk-test",
        "glpat-test"
    ]) {
        expect(appendEvent([], "Text", "change", [token])[0].args).not.toContain(token);
    }
    for (const name of [
        "TotpField",
        "TOTPField",
        "HotpField",
        "PasswordField",
        "OtpInput",
        "UserCredentials",
        "Authorization",
        "AuthPanel"
    ])
        expect(appendEvent([], name, "change", ["private"])[0].args).toBe("[redacted]");
    for (const key of ["compass", "bypass", "passage", "notpossible", "author"]) {
        expect(appendEvent([], key, "change", [{ [key]: "visible" }])[0].args).toContain("visible");
    }
    expect(appendEvent([], "Text", "change", ["task-123456789012"])[0].args).toContain("task-123456789012");
    expect(appendEvent([], "Text", "change", null)[0].args).toBe("[unavailable]");
    expect(appendEvent([], "Text", "change", ["[unavailable]"])[0].args).toBe('["[unavailable]"]');
});
test("preserves own __proto__ data without inheriting it", () => {
    const value = JSON.parse('{"__proto__":{"token":"private","ok":true}}');
    const result = JSON.parse(appendEvent([], "Text", "change", [value])[0].args)[0];
    expect(Object.hasOwn(result, "__proto__")).toBe(true);
    expect(result.__proto__).toEqual({ token: "[redacted]", ok: true });
    expect(result.ok).toBeUndefined();
    const array = [1];
    Object.defineProperty(array, "__proto__", { enumerable: true, value: value.__proto__ });
    expect(JSON.parse(appendEvent([], "Text", "change", [array])[0].args)).toEqual([
        [1, { token: "[redacted]", ok: true }]
    ]);
});
test("redacts passkeys and bounds scanning before inspecting long strings", () => {
    const args = [{ passkeyId: "private", passkeys: ["private"] }, "eyJ".repeat(2000)];
    const row = appendEvent([], "Text", "change", args)[0];
    expect(row.args).not.toContain("private");
    expect(row.args).not.toContain("eyJ");
    expect(appendEvent([], "Passkey", "change", ["private"])[0].args).toBe("[redacted]");
});
test("stops inspecting arguments after a full text preview", () => {
    const row = appendEvent([], "Text", "change", [
        "x".repeat(900),
        {
            get later() {
                throw Error("unnecessary access");
            }
        }
    ])[0];
    expect(row.args).toHaveLength(previewLimit);
    expect(row.args.endsWith("…")).toBe(true);
});
test("ignores inherited event fields", () => {
    const data: Record<string, unknown> = Object.create({ inherited: "ignored" });
    data.own = 42;
    const log = appendEvent([], "Button", "click", [data]);
    expect(log[0].args).toBe('[{"own":42}]');
});
test("logs an unavailable preview for a failed read", () => {
    const log = appendEvent([], "Button", "click", []);
    const next = appendEvent(log, "Button", "click", [
        {
            get broken() {
                throw Error("broken");
            }
        }
    ]);
    expect(next[1]).toEqual({ n: 2, name: "click", args: "[unavailable]" });
});
test("shows omitted arguments and counts key lengths before reading more values", () => {
    const show = (args: unknown[]) => appendEvent([], "Button", "click", args)[0].args;
    expect(show(Array(41).fill(1)).endsWith("…")).toBe(true);
    // Distinct labels alone fill the preview before the final accessor.
    const width = 50;
    const data = Object.fromEntries(
        Array.from({ length: Math.ceil(previewLimit / width) }, (_, i) => [String(i).padEnd(width, "x"), 1])
    );
    Object.defineProperty(data, "later", {
        enumerable: true,
        get() {
            throw Error("unnecessary access");
        }
    });
    const preview = show([data]);
    expect(preview.endsWith("…")).toBe(true);
    expect(preview.length).toBeLessThanOrEqual(previewLimit);
});
test("hides credentials in labels and text before invoking sensitive getters", () => {
    for (const value of [
        "ghp_private",
        "Basic cHJpdmF0ZQ==",
        "?token=private",
        "password=private",
        "-----BEGIN PRIVATE KEY-----",
        "x".repeat(5000)
    ]) {
        const data = {
            get [value]() {
                throw Error("unnecessary access");
            }
        };
        expect(appendEvent([], "Text", "change", [data, value])[0].args).toBe(
            '[{"[redacted]":"[redacted]"},"[redacted]"]'
        );
    }
});
test("clips escaped text and Unicode without reading beyond the preview", () => {
    const later = {
        get value() {
            throw Error("unnecessary access");
        }
    };
    for (const value of ["\u0000".repeat(120), "😁".repeat(320)]) {
        const text = appendEvent([], "Text", "change", [value, later])[0].args;
        expect(text.endsWith("…")).toBe(true);
        expect(text.length).toBeLessThanOrEqual(previewLimit);
        expect(() => JSON.parse(text.slice(0, -1) + '"]')).not.toThrow();
        expect(text).not.toMatch(/[\uD800-\uDBFF]…$/);
    }
});
test("does not overwrite a field when two abbreviated labels match", () => {
    const prefix = "x".repeat(150);
    const data = { [prefix + "a"]: "first", [prefix + "b"]: "second" };
    const text = appendEvent([], "Text", "change", [data])[0].args;
    expect(text).toContain("first");
    expect(text.endsWith("…")).toBe(true);
});

test("stops at the key that fills the budget and keeps redaction markers whole", () => {
    const data = {
        get final() {
            throw Error("unnecessary access");
        }
    };
    const overhead = JSON.stringify(["", { final: null }]).indexOf("null");
    const show = (...args: unknown[]) => appendEvent([], "Button", "click", args)[0].args;
    const text = show("x".repeat(previewLimit - overhead), data);
    expect(text).toHaveLength(previewLimit);
    expect(text.endsWith("…")).toBe(true);
    const hidden = show("x".repeat(previewLimit - 10), "Bearer private");
    expect(hidden.endsWith("…")).toBe(true);
    expect(hidden).not.toContain("[red");
    expect(hidden).not.toContain("private");
});
test("preserves sparse argument positions and bounds large gaps", () => {
    const values: string[] = [];
    values[2] = "third";
    expect(appendEvent([], "Text", "change", [values])[0].args).toBe('[[null,null,"third"]]');
    values[1000000] = "last";
    const text = appendEvent([], "Text", "change", [values])[0].args;
    expect(text.endsWith("…")).toBe(true);
    expect(text.length).toBeLessThanOrEqual(previewLimit);
});

test("distinguishes Basic credentials from ordinary labels", () => {
    const show = (value: string) => appendEvent([], "Text", "change", [value, { [value]: "visible" }])[0].args;
    expect(show("Basic settings")).toBe('["Basic settings",{"Basic settings":"visible"}]');
    for (const header of ["Basic YTpi", "Authorization: basic YTpi", "Basic dXNlcjpwYXNz"]) {
        expect(show(header)).toBe('["[redacted]",{"[redacted]":"[redacted]"}]');
    }
});
