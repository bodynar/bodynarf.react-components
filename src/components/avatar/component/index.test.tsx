import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import Avatar from "./index";

describe("Avatar (server render)", () => {
    it("colors the text of a custom background with textColor", () => {
        const html = renderToString(<Avatar initials="JD" color="#ffe08a" textColor="#0a0a0a" />);

        expect(html).toContain("color:#ffe08a");
        expect(html).toContain("color:#0a0a0a");
        expect(html).toContain("JD");
    });

    it("leaves the text white by default on a custom background", () => {
        const html = renderToString(<Avatar initials="JD" color="#4a90e2" />);

        expect(html).toContain("color:var(--bbr-white)");
    });

    it("ignores textColor without a background color", () => {
        const html = renderToString(<Avatar initials="JD" textColor="#ff0000" />);

        expect(html).not.toContain("style=");
        expect(html).toContain("JD");
    });

    it("ignores textColor while the image is shown", () => {
        const html = renderToString(<Avatar src="user.png" color="#ffe08a" textColor="#0a0a0a" />);

        expect(html).not.toContain("style=");
        expect(html).toContain('src="user.png"');
    });
});
