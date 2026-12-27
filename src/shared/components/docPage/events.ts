const limit = 30;
export type Invocation = { n: number; name: string; args: string };
export function appendEvent(log: Invocation[], component: string, name: string, args: unknown[]): Invocation[] {
    const seen = new WeakSet<object>();
    let text = "[redacted]";
    if (!/password|otpinput/i.test(component)) {
        try {
            text = JSON.stringify(args, (key, value) => {
                if (/password|secret|token|credential/i.test(key)) return "[redacted]";
                if (typeof value === "bigint") return String(value);
                if (value && typeof value === "object") {
                    if (seen.has(value)) return "[cycle]";
                    seen.add(value);
                }
                return value;
            }).slice(0, 600);
        } catch {
            text = "[unavailable]";
        }
    }
    return [...log.slice(1 - limit), { n: (log.at(-1)?.n ?? 0) + 1, name, args: text }];
}
