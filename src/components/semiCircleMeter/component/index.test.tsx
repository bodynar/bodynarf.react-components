import { type ComponentProps } from "react";
import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";

import SemiCircleMeter from "./index";

describe("SemiCircleMeter (server render)", () => {
    it("is a progress bar named by its label", () => {
        const html = renderToString(<SemiCircleMeter value={40} label="Disk" />);

        expect(html).toContain('role="progressbar"');
        expect(html).toContain('aria-valuenow="40"');
        expect(html).toContain('aria-labelledby="bbr-');
        expect(html).toContain("Disk");
    });

    it("takes the duration of the arc transition from transitionDuration", () => {
        const svg = (props: Partial<ComponentProps<typeof SemiCircleMeter>>) => {
            const html = renderToString(<SemiCircleMeter {...props} value={40} />);

            return html.match(/<svg [^>]*style="([^"]*)"/)?.[1];
        };

        expect(svg({})).toContain("--bbr-meter-transition:400ms");
        expect(svg({ transitionDuration: 0 })).toContain("--bbr-meter-transition:0ms");
        expect(svg({ transitionDuration: 1200 })).toContain("--bbr-meter-transition:1200ms");
    });
});
