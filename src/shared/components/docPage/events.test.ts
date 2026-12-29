import { test, expect } from "vitest";
import { appendEvent, type Invocation } from "./events";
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
    expect(show("a".repeat(900))).toHaveLength(600);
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
    const args = [{ passkeyId: "private", passkeys: ["private"] }, "eyJ".repeat(100000)];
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
    expect(row.args).toHaveLength(600);
    expect(row.args.endsWith("…")).toBe(true);
});
test("ignores inherited event fields and logs an unavailable preview for a failed read", () => {
    const data = Object.create({ inherited: "ignored" });
    data.own = 42;
    const log = appendEvent([], "Button", "click", [data]);
    expect(log[0].args).toBe('[{"own":42}]');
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
    const data = Object.fromEntries(Array.from({ length: 8 }, (_, i) => [String(i) + "x".repeat(99), 1]));
    Object.defineProperty(data, "later", {
        enumerable: true,
        get() {
            throw Error("unnecessary access");
        }
    });
    const preview = show([data]);
    expect(preview.endsWith("…")).toBe(true);
    expect(preview.length).toBeLessThanOrEqual(600);
});
