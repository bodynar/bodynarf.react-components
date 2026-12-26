// @vitest-environment jsdom
import { expect, it } from "vitest";

import { getTabbableElements } from "./focus";

it("picks one eligible radio per form and name, preferring the checked radio", () => {
    const root = document.createElement("div");
    root.innerHTML = `
        <form><input type="radio" name="size" disabled checked>
        <input type="radio" name="size" hidden>
        <input type="radio" name="size" id="first"><input type="radio" name="size"></form>
        <form><input type="radio" name="size"><input type="radio" name="size" id="second" checked></form>`;
    expect(getTabbableElements(root).map((el) => el.id)).toEqual(["first", "second"]);
});
