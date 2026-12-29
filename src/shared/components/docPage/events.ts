const limit = 30;
export const previewLimit = 600;
const maxDepth = 6;
const maxNodes = 100;
export const maxKeys = 40;
const maxLabel = 100;
export const maxScannedLength = 4096;
const privateField =
    /password|passwd|passphrase|passkey|passcode|pwd|auth(?!or)|authori[sz]|cookie|secret|token|credential|api[-_]?key|otp(?:code|value|input)|userpass|passconfirm|priv(?:ate)?[-_]?key|card[-_]?number/i;
const privateWord =
    /(?:^|[^a-z])(?:pass|[th]?otp|auth|session|sid|jwt|sig|signature|nonce|csrf|xsrf|pin|cvv|ssn)(?:$|[^a-z])/i;
const credential =
    /(?:bearer\s+|-----BEGIN|(?:token|password|passwd|pwd|secret|session(?:[-_]?id)?|api[-_]?key)\s*=|eyJ[\w-]+\.|gh[pousr]_|github_pat_|(?:^|[^a-z0-9])sk-|glpat-|xox[baprs]-|AKIA[0-9A-Z]{16})/i;
const serviceKey = /(?:[sr]k_(?:test|live)_|AIza|npm_|SG\.|ya29\.|dop_v1_)[\w-]{16,}|\bSK[\da-f]{32}\b/i;
function containsCredential(text: string) {
    if (text.length > maxScannedLength || credential.test(text) || serviceKey.test(text)) return true;
    for (const [, token] of text.matchAll(/\bbasic[ \t]+([a-z0-9+/_-]+=*)/gi)) {
        // A Basic credential encodes user:password. Ordinary words can also be valid Base64.
        if (token.endsWith("=")) return true;
        // An unpadded Base64 token cannot have just one character in its last group.
        if (token.length % 4 === 1) continue;
        if (typeof atob !== "function") return true;
        try {
            if (atob(token.replaceAll("-", "+").replaceAll("_", "/")).includes(":")) return true;
        } catch {
            // A broken decoder must not expose a credential.
            return true;
        }
    }
    return false;
}
function sensitive(name: string) {
    // Separate camel-case words before matching short names such as pass and otp.
    const words = name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/([A-Z])([A-Z][a-z])/g, "$1 $2");
    // All-caps compound labels have no camel-case boundary. Avoid matching words such as SPIN.
    const compound = /(?:USER|ACCOUNT|CLIENT|ADMIN|LOGIN|JWT)(?:OTP|PIN|SIG|SSN|SID|JWT)(?![a-z])/;
    return privateField.test(name) || privateWord.test(words) || compound.test(name);
}
/** Display text only. Long argument previews end in an ellipsis. */
export type Invocation = { n: number; name: string; args: string };

function describeArguments(args: unknown[]) {
    const ancestors = new WeakSet<object>();
    let budget = maxNodes;
    let text = "";
    let omitted = false;
    function write(part: string) {
        const left = previewLimit - text.length;
        if (part.length > left) omitted = true;
        text += part.slice(0, left);
    }
    function marker(value: string) {
        // Leave space for the ellipsis when another value will not fit.
        if (text.length + value.length >= previewLimit) omitted = true;
        else write(value);
    }
    function inspect(value: unknown, depth: number) {
        if (--budget < 0 || depth > maxDepth) return marker('"[truncated]"');
        if (typeof value === "string") {
            const hidden = containsCredential(value);
            return hidden ? marker('"[redacted]"') : write(JSON.stringify(value));
        }
        if (typeof value === "bigint") return write(JSON.stringify(String(value)));
        if (!value || typeof value !== "object") return write(JSON.stringify(value) ?? "null");
        if (ancestors.has(value)) return marker('"[cycle]"');
        ancestors.add(value);
        const array = Array.isArray(value);
        const labels = new Set<string>();
        let scanned = 0;
        let first = true;
        let nextIndex = 0;
        function fillHoles(end: number) {
            // The preview limit bounds the work even for a sparse array with a huge length.
            while (nextIndex < end && !omitted) {
                write(first ? "null" : ",null");
                first = false;
                nextIndex++;
            }
        }
        write(array ? "[" : "{");
        for (const key in value) {
            // Bound the walk even on objects with many enumerable prototype properties.
            if (omitted || ++scanned > maxKeys || budget <= 0) {
                omitted = true;
                break;
            }
            if (!Object.hasOwn(value, key)) continue;
            // Only indexed elements belong to the array preview. Never read custom accessors.
            if (array && (!/^(0|[1-9][0-9]{0,9})$/.test(key) || Number(key) >= value.length)) continue;
            const hidden = containsCredential(key);
            if (!array) {
                const base = hidden ? "[redacted]" : key.slice(0, maxLabel);
                let label = base;
                let suffix = 1;
                while (labels.has(label)) label = base + " " + ++suffix;
                labels.add(label);
                write((first ? "" : ",") + JSON.stringify(label) + ":");
            } else {
                fillHoles(Number(key));
                nextIndex++;
                if (!first) write(",");
            }
            first = false;
            if (omitted || text.length >= previewLimit) {
                omitted = true;
                break;
            }
            if (hidden || sensitive(key)) marker('"[redacted]"');
            else {
                const descriptor = Object.getOwnPropertyDescriptor(value, key);
                if (!descriptor || !Object.hasOwn(descriptor, "value"))
                    throw new Error("Cannot preview an accessor");
                inspect(descriptor.value, depth + 1);
            }
        }
        if (array) fillHoles(value.length);
        ancestors.delete(value);
        if (!omitted) write(array ? "]" : "}");
    }
    inspect(args, 0);
    if (!omitted) return text;
    // Keep complete Unicode characters and JSON escape sequences in the visible prefix.
    const prefix = text.slice(0, previewLimit - 1).replace(/[\uD800-\uDBFF]$/, "");
    // Sticky matching stops at an incomplete escape instead of resuming after the backslash.
    const tokens = prefix.match(/\\u[\da-fA-F]{4}|\\[^u]|[^\\]/gy);
    return (tokens?.join("") ?? "") + "…";
}
export function appendEvent(
    log: Invocation[],
    component: string,
    name: string,
    args: unknown[] | null
): Invocation[] {
    let text = "[redacted]";
    if (!sensitive(component) && !sensitive(name)) {
        try {
            text = args === null ? "[unavailable]" : describeArguments(args);
        } catch {
            text = "[unavailable]";
        }
    }
    return [
        ...log.slice(Math.max(0, log.length - limit + 1)),
        { n: (log.at(-1)?.n ?? 0) + 1, name, args: text }
    ];
}
