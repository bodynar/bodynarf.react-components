import { test } from "node:test";
import assert from "node:assert/strict";
import { progress } from "../scripts/progress.mjs";
test("keeps the dependency queue and OpenSpec checklist in sync", () => {
    const plan = [
        "| [ ] | DOC-01 | P10 | Price $& | — |",
        "| [ ] | DOC-02 | P0 | A | DOC-01 |",
        "| [~] | DOC-03 | P0 | B | — |",
        "| [ ] | DOC-04 | P0 | C | DOC-03 |",
        "| [ ] | DOC-05 | P1 | D | — |"
    ].join("\n");
    const tasks = "- [ ] 1.1 DOC-01 Price\n- [ ] 1.2 DOC-02 A";
    assert.throws(() => progress(plan, tasks, ["DOC-02"]), /Blocked/);
    assert.throws(() => progress(plan, tasks, ["DOC-04"]), /Blocked/);
    assert.throws(() => progress(plan, "", ["DOC-01"]), /OpenSpec/);
    const result = progress(plan, tasks, ["DOC-01", "DOC-02"]);
    assert.equal(result.messages[0], "Ready: DOC-05, DOC-01");
    assert.equal(result.messages[1], "After DOC-01 ready: DOC-02, DOC-05");
    assert.ok(result.plan.startsWith("| [x] | DOC-01 | P10 | Price $& |"));
    assert.ok(result.tasks.includes("- [x] 1.2 DOC-02"));
});
