import { MenuItem } from "../routing";

import UseDebounceHandler from "./useDebounceHandler";
import UseDebounce from "./useDebounce";
import UseMount from "./useMount";
import UseMountWithUnsubscribe from "./useMountWithUnsubscribe";
import UseUnmount from "./useUnmount";
import UsePrevious from "./usePrevious";
import UseTimeout from "./useTimeout";
import UseInterval from "./useInterval";
import UseUpdateEffect from "./useUpdateEffect";
import UseLocalStorage from "./useLocalStorage";
import UseSessionStorage from "./useSessionStorage";
import UsePagination from "./usePagination";
import UseEventListener from "./useEventListener";
import UseComponentOutsideClick from "./useComponentOutsideClick";
import UseClipboard from "./useClipboard";
import UseKeyPress from "./useKeyPress";
import UseFocus from "./useFocus";
import UseWindowSize from "./useWindowSize";
import UseComplexTable from "./useComplexTable";

const hooks: MenuItem = {
    name: "hooks-group",
    caption: "Hooks",
    path: "/hooks",
    icon: "bi-magic",
    description: "React hooks for lifecycle, timers, debounce, storage, pagination and the window",
    keywords: ["react"],
    defaultCollapsed: true,
    children: [
        {
            path: "/hooks/useDebounceHandler",
            caption: "useDebounceHandler",
            description: "Async handler with a cooldown in seconds and an active flag for buttons",
            keywords: ["throttle", "double click", "doubleclick"],
            component: <UseDebounceHandler />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useMount",
            caption: "useMount",
            description: "Callback that runs once when the component mounts, like useEffect with no deps",
            keywords: ["componentdidmount"],
            component: <UseMount />,
        },
        {
            path: "/hooks/useMountWithUnsubscribe",
            caption: "useMountWithUnsubscribe",
            description: "Mount callback that may return a cleanup function to run on unmount",
            component: <UseMountWithUnsubscribe />,
        },
        {
            path: "/hooks/useUnmount",
            caption: "useUnmount",
            description: "Cleanup callback that runs when the component unmounts, to free resources",
            keywords: ["componentwillunmount"],
            component: <UseUnmount />,
        },
        {
            path: "/hooks/usePrevious",
            caption: "usePrevious",
            description: "Previous value of a state or prop, undefined on the first render",
            component: <UsePrevious />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useTimeout",
            caption: "useTimeout",
            description: "Callback that runs once after a delay in ms, cleared on unmount, null disables",
            keywords: ["timer"],
            component: <UseTimeout />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useInterval",
            caption: "useInterval",
            description: "Repeating callback on a delay in ms, cleared on unmount, null disables",
            keywords: ["polling"],
            component: <UseInterval />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useUpdateEffect",
            caption: "useUpdateEffect",
            description: "useEffect that skips the initial render and fires only on updates",
            keywords: ["componentdidupdate"],
            component: <UseUpdateEffect />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useLocalStorage",
            caption: "useLocalStorage",
            description: "State that persists in localStorage and survives page reloads, like useState",
            component: <UseLocalStorage />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/usePagination",
            caption: "usePagination",
            description: "Paginator state and a function that slices the current page out of a list",
            keywords: ["paging"],
            component: <UsePagination />,
        },
        {
            path: "/hooks/useEventListener",
            caption: "useEventListener",
            description: "Event listener on window or a given element, cleaned up on unmount",
            keywords: ["addeventlistener"],
            component: <UseEventListener />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useComponentOutsideClick",
            caption: "useComponentOutsideClick",
            description: "Callback for clicks outside an element found by a CSS selector",
            keywords: ["clickaway"],
            component: <UseComponentOutsideClick />,
            updateVersion: "1.15",
        },
        {
            path: "/hooks/useDebounce",
            caption: "useDebounce",
            description: "Debounced value that updates after a delay in ms, for search inputs",
            keywords: ["filter", "filtering"],
            component: <UseDebounce />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useSessionStorage",
            caption: "useSessionStorage",
            description: "State that persists in sessionStorage across reloads but clears with the tab",
            component: <UseSessionStorage />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useClipboard",
            caption: "useClipboard",
            description: "Copy function and a copied flag that resets after a delay in ms",
            keywords: ["copy", "copy to clipboard", "resetdelay"],
            component: <UseClipboard />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useKeyPress",
            caption: "useKeyPress",
            description: "Boolean that stays true while a key such as Shift or Ctrl is held down",
            keywords: ["keyboard", "modifier"],
            component: <UseKeyPress />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useFocus",
            caption: "useFocus",
            description: "Ref and isFocused flag that tracks the focus state of any DOM element",
            component: <UseFocus />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useWindowSize",
            caption: "useWindowSize",
            description: "Viewport width and height that update on every resize, for breakpoints",
            keywords: ["responsive", "dimensions"],
            component: <UseWindowSize />,
            createVersion: "1.15",
        },
        {
            path: "/hooks/useComplexTable",
            caption: "useComplexTable",
            description: "tableProps and selectedRows for ComplexTable, driven by a loadPage function",
            keywords: ["server-side", "serverside", "pagination", "sorting"],
            component: <UseComplexTable />,
            createVersion: "1.14",
            updateVersion: "1.15",
        },
    ].sort((x, y) => x.caption.localeCompare(y.caption))
};

export default hooks;
