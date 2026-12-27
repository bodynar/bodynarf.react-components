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
