import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";

import Progress from "./index";

it.each([true, false])("clamps the default zero to the range with animated=%s", (animated) => {
    const html = renderToStaticMarkup(<Progress animated={animated} min={50} max={100} />);
    expect(html).toContain('aria-valuenow="50"');
    expect(html).toContain(">0%</div>");
    expect(html).toContain(animated ? "width:0%" : 'value="0"');
});
