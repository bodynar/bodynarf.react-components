import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { ElementPosition } from "@bbr/types";

import NotificationContainer from "./index";

describe("NotificationContainer (server render)", () => {
    it("inside the provider: the stack is the live region placed by the `position` prop", () => {
        const html = renderToString(
            <NotificationContainer.Provider>
                <NotificationContainer position={ElementPosition.Left} />
            </NotificationContainer.Provider>
        );

        expect(html).toMatch(/^<div aria-live="polite" class="bbr-notification-container bbr-notification-container--left"><\/div>$/);
    });

    it("inside the provider without `position`: the stack stands on the right", () => {
        const html = renderToString(
            <NotificationContainer.Provider>
                <NotificationContainer />
            </NotificationContainer.Provider>
        );

        expect(html).toMatch(/^<div aria-live="polite" class="bbr-notification-container bbr-notification-container--right"><\/div>$/);
    });

    it("without the provider: the render throws the message that names the provider", () => {
        expect(() => renderToString(<NotificationContainer />)).toThrow(
            new Error("[NotificationContainer] No provider found: nothing is shown. Wrap the tree in <NotificationContainer.Provider>")
        );
    });
});
