import { fireEvent, screen, waitFor } from "@testing-library/dom";
import { createRoot } from "react-dom/client";
import { afterEach, expect, it } from "vitest";

import App from "../../examples/src/App";

let root;

function openPage(hash) {
    window.history.replaceState(null, "", "/" + hash);
    root = createRoot(document.body.appendChild(document.createElement("div")));
    root.render(<App />);
}

afterEach(() => {
    root.unmount();
    document.body.replaceChildren();
});

async function expectPage(hash, name) {
    await waitFor(
        () => {
            expect(window.location.hash).toBe(hash);
            expect(document.querySelector("main h1")?.textContent).toBe(name);
            const active = document.querySelectorAll('aside a[aria-current="page"]');
            expect(active).toHaveLength(1);
            expect(active[0].getAttribute("href")).toBe(hash);
        },
        { timeout: 10000 }
    );
}

it("opens a deep link, follows a menu link and keeps the history in sync", async () => {
    openPage("#/dateInput");
    await expectPage("#/dateInput", "DateInput");

    fireEvent.click(screen.getByRole("link", { name: "Button" }));
    await expectPage("#/button", "Button");
    window.history.back();
    await expectPage("#/dateInput", "DateInput");
    window.history.forward();
    await expectPage("#/button", "Button");
}, 30000);

it.each(["#/", "#/missing"])(
    "redirects %s to the first catalog page",
    async (hash) => {
        openPage(hash);
        await expectPage("#/autoComplete", "AutoComplete");
    },
    15000
);
