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

import ExamplePage from "@app/sharedComponents/examplePage";
import UseControllableStateExample from "./useControllableState/example";
import useControllableStateSource from "./useControllableState/example.tsx?raw";
import UseStableIdExample from "./useStableId/example";
import useStableIdSource from "./useStableId/example.tsx?raw";
import UseMergeRefsExample from "./useMergeRefs/example";
import useMergeRefsSource from "./useMergeRefs/example.tsx?raw";
import UseKeyboardNavigationExample from "./useKeyboardNavigation/example";
import useKeyboardNavigationSource from "./useKeyboardNavigation/example.tsx?raw";
import UseDelayedVisibilityExample from "./useDelayedVisibility/example";
import useDelayedVisibilitySource from "./useDelayedVisibility/example.tsx?raw";
import UseOverlayExample from "./useOverlay/example";
import useOverlaySource from "./useOverlay/example.tsx?raw";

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
            path: "/hooks/useControllableState",
            caption: "useControllableState",
            description: "Controlled and local values",
            component: (
                <ExamplePage
                    name="useControllableState"
                    caption="Editable counter"
                    description="Omit value to edit the default locally. In controlled mode the parent updates value from onValueChange. After receiving a value, undefined clears it."
                    example={UseControllableStateExample}
                    source={useControllableStateSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/hooks/useStableId",
            caption: "useStableId",
            description: "Stable field IDs and accessible hints",
            keywords: ["getFieldAriaAttributes", "getFieldHintId"],
            component: (
                <ExamplePage
                    name="useStableId"
                    caption="Link a field to its hint"
                    description="Call useStableId unconditionally and pass a supplied id when available. Derive related IDs from the result. The field helpers link hint text to the input."
                    example={UseStableIdExample}
                    source={useStableIdSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/hooks/useMergeRefs",
            caption: "useMergeRefs",
            description: "Share a DOM element with useElementRef and useMergeRefs",
            keywords: ["useElementRef", "useIsomorphicLayoutEffect"],
            component: (
                <ExamplePage
                    name="useMergeRefs"
                    caption="Focus and measure"
                    description="useElementRef works with React 18 and 19. Pass an array of refs to useMergeRefs. Read the DOM after layout with useIsomorphicLayoutEffect, which uses a passive effect on the server."
                    example={UseMergeRefsExample}
                    source={useMergeRefsSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/hooks/useKeyboardNavigation",
            caption: "useKeyboardNavigation",
            description: "Arrow keys and one Tab stop for a group of controls",
            keywords: ["useElementRef"],
            component: (
                <ExamplePage
                    name="useKeyboardNavigation"
                    caption="Move focus"
                    description="Tab enters at the active button. Use the arrow keys, Home and End to move. The hook handles keys and the example keeps tabIndex in sync with focus."
                    example={UseKeyboardNavigationExample}
                    source={useKeyboardNavigationSource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/hooks/useDelayedVisibility",
            caption: "useDelayedVisibility",
            description: "Show and hide delays with useHoverFocus",
            keywords: ["useElementRef", "useHoverFocus"],
            component: (
                <ExamplePage
                    name="useDelayedVisibility"
                    caption="Hover or focus"
                    description="Mouse and keyboard focus share the same handlers. Moving between children keeps the hint visible. show and scheduleHide use milliseconds. hide closes immediately and cancel clears pending timers."
                    example={UseDelayedVisibilityExample}
                    source={useDelayedVisibilitySource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/hooks/useOverlay",
            caption: "useOverlay",
            description: "Portals and useAnchoredPosition for a floating card",
            keywords: ["useAnchoredPosition", "useElementRef"],
            component: (
                <ExamplePage
                    name="useOverlay"
                    caption="Position a non-modal layer"
                    description="Attach overlayRef to the portal root and position it with the returned viewport coordinates. Escape closes the layer and focus returns to the trigger. Keep the card mounted while its position is measured."
                    example={UseOverlayExample}
                    source={useOverlaySource}
                />
            ),
            createVersion: "2.0",
        },
        {
            path: "/hooks/useDebounceHandler",
            caption: "useDebounceHandler",
            description: "Async handler with a cooldown in milliseconds and an active flag for buttons",
            keywords: ["throttle", "double click", "doubleclick"],
            component: <UseDebounceHandler />,
            createVersion: "1.15",
            updateVersion: "2.0",
        },
        {
            path: "/hooks/useMount",
            caption: "useMount",
            description: "Callback that runs once when the component mounts, like useEffect with no deps",
            keywords: ["componentdidmount"],
            component: <UseMount />,
            updateVersion: "2.0",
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
            previousUpdates: ["1.15"],
            updateVersion: "2.0",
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
            previousUpdates: ["1.15"],
            updateVersion: "2.0",
        },
    ].sort((x, y) => x.caption.localeCompare(y.caption))
};

export default hooks;
