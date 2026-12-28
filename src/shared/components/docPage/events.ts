const limit = 30;
const maxLength = 600;
const sensitive = /pass|pwd|auth|cookie|secret|token|credential|api[-_]?key|otp/i;
export type Invocation = { n: number; name: string; args: string };

function describeArguments(args: unknown[]) {
    const ancestors = new WeakSet<object>();
    let budget = 100;
    function inspect(value: unknown, depth: number): unknown {
        if (--budget < 0 || depth > 6) return "[truncated]";
        if (typeof value === "string")
            return /\b(?:bearer\s+|eyJ[\w-]+\.|gh[pousr]_|github_pat_|sk-|glpat-|xox[baprs]-|AKIA[0-9A-Z]{16})/i.test(
                value
            )
                ? "[redacted]"
                : value.slice(0, maxLength);
        if (typeof value === "bigint") return String(value);
        if (!value || typeof value !== "object") return value;
        if (ancestors.has(value)) return "[cycle]";
        ancestors.add(value);
        const result: Record<string, unknown> = Object.create(null);
        let count = 0;
        for (const key in value) {
            if (!Object.hasOwn(value, key)) continue;
            if (++count > 40 || budget <= 0) break;
            result[key.slice(0, 100)] = sensitive.test(key)
                ? "[redacted]"
                : inspect((value as Record<string, unknown>)[key], depth + 1);
        }
        ancestors.delete(value);
        return Array.isArray(value) ? Object.values(result) : result;
    }
    return JSON.stringify(inspect(args, 0)).slice(0, maxLength);
}
export function appendEvent(log: Invocation[], component: string, name: string, args: unknown[]): Invocation[] {
    let text = "[redacted]";
    if (!sensitive.test(component) && !sensitive.test(name)) {
        try {
            text = describeArguments(args);
        } catch {
            text = "[unavailable]";
        }
    }
    return [...log.slice(Math.max(0, log.length - limit + 1)), { n: (log.at(-1)?.n ?? 0) + 1, name, args: text }];
}
