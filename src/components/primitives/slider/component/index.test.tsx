import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import Slider from "./index";

it("keeps the value bubble and fill inside the range for a controlled slider", () => {
    const html = renderToStaticMarkup(<Slider showValue min={5} max={10} value={18} />);
    expect(html).toContain(">10</output>");
    expect(html).toContain("--progress-percent:100%");
});
