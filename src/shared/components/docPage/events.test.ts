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
