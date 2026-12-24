import { MenuItem } from "../routing";

import ValidationStateProp from "./validationState";
import HintProp from "./hint";
import BaseElementProps from "./baseElementProps";
import KeyboardElementDemo from "./keyboardElement";
import BlurableElementDemo from "./blurableElement";

const props: MenuItem = {
    name: "prop-group",
    caption: "Common Props",
    path: "/props",
    icon: "bi-input-cursor-text",
    description: "Props that the components have in common: base props, events, validation, hint",
    keywords: ["property"],
    defaultCollapsed: true,
    children: [
        {
            path: "/props/base",
            caption: "Base Element Props",
            description: "Props that every component accepts: className, title and data-*",
            keywords: ["baseelementprops"],
            component: <BaseElementProps />
        },
        {
            path: "/props/keyboard",
            caption: "Keyboard Events",
            description: "onKeyDown and onKeyUp handlers for components with keyboard support",
            keywords: ["keyboardelement"],
            component: <KeyboardElementDemo />
        },
        {
            path: "/props/blur",
            caption: "Blur Event",
            description: "onBlur handler that runs when the component loses focus",
            keywords: ["focusout", "blurableelement"],
            component: <BlurableElementDemo />
        },
        {
            path: "/props/validation",
            caption: "Validation State",
            description: "validationState prop with None, Invalid or Valid status and messages",
            keywords: ["error"],
            component: <ValidationStateProp />
        },
        {
            path: "/props/hint",
            caption: "Hint",
            description: "Hint text below an input, in italic or gray, with an icon",
            keywords: ["help", "grey"],
            component: <HintProp />
        },
    ].sort((x, y) => x.caption.localeCompare(y.caption))
};

export default props;
