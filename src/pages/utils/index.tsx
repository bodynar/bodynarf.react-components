import { MenuItem } from "../routing";

import MapDataAttributes from "./mapDataAttributes";
import GetStyleClassName from "./getStyleClassName";
import GetPositionClassName from "./getPositionClassName";
import GetSizeClassName from "./getSizeClassName";
import GetElementColorClassName from "./getElementColorClassName";

import ExamplePage from "@app/sharedComponents/examplePage";
import ApplyMaskExample from "./applyMask/example";
import applyMaskSource from "./applyMask/example.tsx?raw";
import GetSizeValueExample from "./getSizeValue/example";
import getSizeValueSource from "./getSizeValue/example.tsx?raw";
import CalculatePositionExample from "./calculatePosition/example";
import calculatePositionSource from "./calculatePosition/example.tsx?raw";

const utils: MenuItem = {
    name: "utils-group",
    caption: "Utilities",
    path: "/utils",
    icon: "bi-tools",
    description: "Helper functions for class names, colors, sizes and data attributes",
    keywords: ["css", "helper", "function"],
    defaultCollapsed: true,
    children: [
        {
            path: "/utils/applyMask",
            caption: "applyMask",
            description: "Format text and map the caret with getMaskCaret",
            keywords: ["getMaskCaret"],
            component: (
                <ExamplePage
                    name="applyMask"
                    caption="Format a code"
                    description="Apply the mask to the source string. The result includes the displayed text, raw characters and index maps. Pass the original caret offset to getMaskCaret."
                    example={ApplyMaskExample}
                    source={applyMaskSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/utils/getSizeValue",
            caption: "getSizeValue",
            description: "Convert a number or CSS string to a size",
            component: (
                <ExamplePage
                    name="getSizeValue"
                    caption="Units"
                    description="Numeric gaps in Group and Stack use rem. Space uses pixels. Pass the number unit explicitly to match the component. A CSS string keeps its units."
                    example={GetSizeValueExample}
                    source={getSizeValueSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/utils/calculatePosition",
            caption: "calculatePosition",
            description: "Compute where a floating layer fits in the viewport",
            component: (
                <ExamplePage
                    name="calculatePosition"
                    caption="Flip at the bottom edge"
                    description="The requested placement is below the anchor. There is only 10px left, so the returned coordinates place the card above it. Use useAnchoredPosition for a live DOM measurement."
                    example={CalculatePositionExample}
                    source={calculatePositionSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/utils/mapDataAttributes",
            caption: "mapDataAttributes",
            description: "Plain object turned into data-* attributes to spread onto a React element",
            keywords: ["dataset"],
            createVersion: "1.6",
            component: <MapDataAttributes />,
        },
        {
            path: "/utils/getStyleClassName",
            caption: "getStyleClassName",
            description: "Bulma class of an ElementColor, with the validation state taking priority",
            createVersion: "1.4",
            component: <GetStyleClassName />,
        },
        {
            path: "/utils/getPositionClassName",
            caption: "getPositionClassName",
            description: "Bulma class of an ElementPosition: is-centered or is-right, empty for Left",
            keywords: ["alignment"],
            createVersion: "1.14",
            component: <GetPositionClassName />,
        },
        {
            path: "/utils/getSizeClassName",
            caption: "getSizeClassName",
            description: "Bulma size class of an ElementSize, empty when nullish or equal to skipValue",
            createVersion: "1.14",
            component: <GetSizeClassName />,
        },
        {
            path: "/utils/getElementColorClassName",
            caption: "getElementColorClassName",
            description: "Bulma is-* class of an ElementColor, empty only for Default",
            createVersion: "1.14",
            component: <GetElementColorClassName />,
        },
    ].sort((x, y) => x.caption.localeCompare(y.caption)),
};

export default utils;
