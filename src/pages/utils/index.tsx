import { MenuItem } from "../routing";

import MapDataAttributes from "./mapDataAttributes";
import GetStyleClassName from "./getStyleClassName";
import GetPositionClassName from "./getPositionClassName";
import GetSizeClassName from "./getSizeClassName";
import GetElementColorClassName from "./getElementColorClassName";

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
