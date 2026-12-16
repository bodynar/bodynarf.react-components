import { FC, useState } from "react";

import {
    SidePosition,
    focusElement,
    getTabbableElements,
    getTabStopIndex,
    useAnchoredPosition,
    useClipboard,
    useComponentOutsideClick,
    useControllableState,
    useDebounce,
    useDebounceHandler,
    useDelayedVisibility,
    useElementRef,
    useEventListener,
    useFocus,
    useHoverFocus,
    useInterval,
    useKeyboardNavigation,
    useKeyPress,
    useLocalStorage,
    useMergeRefs,
    useMount,
    useOverlay,
    usePagination,
    usePrevious,
    useSessionStorage,
    useStableId,
    useTimeout,
    useUnmount,
    useUpdateEffect,
    useWindowSize,
} from "@bodynarf/react.components";
import Paginator from "@bodynarf/react.components/components/paginator";

const UnmountProbe: FC<{ onUnmount: () => void }> = ({ onUnmount }) => {
    useUnmount(onUnmount);

    return <p className="help">The child is mounted, its <code>useUnmount</code> callback is armed.</p>;
};

type ControllableFieldProps = {
    value?: string;
    defaultValue?: string;
    onValueChange?: (value: string) => void;
};

const ControllableField: FC<ControllableFieldProps> = ({ value, defaultValue, onValueChange }) => {
    const [shownValue, setValue] = useControllableState({ value, defaultValue, onValueChange });

    return (
        <input
            className="input is-small"
            style={{ maxWidth: 300 }}
            value={shownValue ?? ""}
            onChange={e => setValue(e.target.value)}
        />
    );
};

const ControllableStateDemo: FC = () => {
    const [controlledValue, setControlledValue] = useState("controlled");
    const [changeCount, setChangeCount] = useState(0);

    const onControlledChange = (value: string) => {
        setControlledValue(value.toUpperCase());
        setChangeCount(count => count + 1);
    };

    return (
        <div>
            <p className="help mb-1">Uncontrolled: the field keeps its value from <code>defaultValue</code>.</p>
            <ControllableField
                defaultValue="uncontrolled"
                onValueChange={() => setChangeCount(count => count + 1)}
            />

            <p className="help mb-1 mt-3">Controlled: the parent keeps the value and turns it to upper case.</p>
            <ControllableField
                value={controlledValue}
                onValueChange={onControlledChange}
            />

            <p className="help mt-2">
                <code>onValueChange</code> fired: <strong>{changeCount}</strong> time(s), in both modes
            </p>
        </div>
    );
};

const StableIdField: FC<{ id?: string }> = ({ id }) => {
    const fieldId = useStableId(id);

    return (
        <div className="field" style={{ maxWidth: 300 }}>
            <label className="label is-small" htmlFor={fieldId}>
                Label bound to <code>{fieldId}</code>
            </label>
            <input
                id={fieldId}
                className="input is-small"
            />
        </div>
    );
};

const StableIdDemo: FC = () => {
    const [givenId, setGivenId] = useState("");

    return (
        <div>
            <p className="help mb-3">
                The label of each field is bound to the input by its <code>id</code>. The second field takes
                the <code>id</code> prop typed below; the first one generates a unique identifier that stays
                the same on every re-render.
            </p>
            <StableIdField />
            <StableIdField id={givenId || undefined} />
            <input
                className="input is-small"
                style={{ maxWidth: 300 }}
                value={givenId}
                onChange={e => setGivenId(e.target.value)}
                placeholder="id of the second field (optional)"
            />
        </div>
    );
};

const MergedRefsDemo: FC = () => {
    const outerRef = useElementRef<HTMLInputElement>();
    const innerRef = useElementRef<HTMLInputElement>();
    const [assignmentCount, setAssignmentCount] = useState(0);
    const [renderCount, setRenderCount] = useState(0);
    const mergedRef = useMergeRefs([outerRef, innerRef], () => setAssignmentCount(count => count + 1));

    const element = outerRef.current;
    const isShared = element !== null && element === innerRef.current;

    return (
        <div>
            <p className="help mb-3">
                <code>useElementRef</code> is an element ref typed for React 18 and React 19 alike.
                <code> useMergeRefs</code> hands one element to several refs at once: here to the two refs of
                this demo through a single <code>ref</code> attribute.
            </p>
            <input
                ref={mergedRef}
                className="input is-small"
                style={{ maxWidth: 300 }}
                placeholder="One element, two refs"
            />
            <p className="help mt-2">
                Both refs hold the same element: <strong>{isShared ? "yes" : "no"}</strong>. Re-renders by
                the button: <strong>{renderCount}</strong>; the ref callback ran{" "}
                <strong>{assignmentCount}</strong> time(s) — all at the mount: the callback is the same
                function on every render, so the element is not assigned again.
            </p>
            <button
                type="button"
                className="button is-small is-light"
                onClick={() => setRenderCount(count => count + 1)}
            >
                Re-render
            </button>
        </div>
    );
};

const NAVIGATION_ITEMS: Array<{ caption: string; disabled?: boolean }> = [
    { caption: "Cut" },
    { caption: "Copy" },
    { caption: "Paste", disabled: true },
    { caption: "Undo" },
    { caption: "Redo" },
];

const KeyboardNavigationDemo: FC = () => {
    const containerRef = useElementRef<HTMLDivElement>();
    const [selectedIndex, setSelectedIndex] = useState(0);
    const [loop, setLoop] = useState(false);
    const { handleKeyDown } = useKeyboardNavigation({
        containerRef,
        itemSelector: ".hooks-navigation-item",
        loop,
        onFocusItem: (_, index) => setSelectedIndex(index),
    });

    const tabStopIndex = getTabStopIndex(
        NAVIGATION_ITEMS.map((item, index) => ({ disabled: item.disabled, selected: index === selectedIndex }))
    );

    return (
        <div>
            <p className="help mb-2">
                Focus a button, then use the arrow keys: the selection follows the focus through{" "}
                <code>onFocusItem</code>. <kbd>Tab</kbd> enters the group at the selected button.
            </p>
            <div
                ref={containerRef}
                className="buttons"
                onKeyDown={handleKeyDown}
            >
                {NAVIGATION_ITEMS.map((item, index) => (
                    <button
                        key={item.caption}
                        type="button"
                        className={`button is-small hooks-navigation-item ${index === selectedIndex ? "is-primary" : "is-light"}`}
                        tabIndex={index === tabStopIndex ? 0 : -1}
                        disabled={item.disabled}
                        aria-pressed={index === selectedIndex}
                        onClick={() => setSelectedIndex(index)}
                    >
                        {item.caption}
                    </button>
                ))}
            </div>
            <div className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                <span className="is-size-7">
                    Selected: <strong>{NAVIGATION_ITEMS[selectedIndex].caption}</strong>
                </span>
                <label className="checkbox is-size-7">
                    <input
                        type="checkbox"
                        checked={loop}
                        onChange={e => setLoop(e.target.checked)}
                    />
                    {" "}loop
                </label>
            </div>
        </div>
    );
};

const TabbableDemo: FC = () => {
    const areaRef = useElementRef<HTMLDivElement>();
    const [isFieldHidden, setIsFieldHidden] = useState(false);
    const [tabOrder, setTabOrder] = useState<Array<string>>([]);

    const listTabOrder = () => {
        const root = areaRef.current;

        if (root !== null) {
            setTabOrder(
                getTabbableElements(root).map(element => element.getAttribute("aria-label") ?? element.tagName.toLowerCase())
            );
        }
    };

    const focusFirst = () => {
        const root = areaRef.current;

        if (root !== null) {
            focusElement(getTabbableElements(root)[0]);
        }
    };

    return (
        <div>
            <p className="help mb-3">
                <code>getTabbableElements</code> lists the elements inside a root that the <kbd>Tab</kbd> key
                reaches, in the DOM order: hidden, <code>inert</code> and disabled ones are skipped.
                <code> focusElement</code> moves the focus to one of them.
            </p>
            <div
                ref={areaRef}
                className="p-3"
                style={{ border: "1px solid #dbdbdb", borderRadius: 4 }}
            >
                <input
                    className="input is-small"
                    style={{ maxWidth: 140, display: isFieldHidden ? "none" : undefined }}
                    aria-label="name"
                    placeholder="name"
                />
                {" "}
                <button type="button" className="button is-small is-light" aria-label="enabled">Enabled</button>
                {" "}
                <button type="button" className="button is-small is-light" disabled>Disabled</button>
                {" "}
                <button type="button" className="button is-small is-light" tabIndex={-1}>tabIndex -1</button>
            </div>
            <div className="is-flex is-align-items-center is-flex-wrap-wrap mt-2" style={{ gap: "0.75rem" }}>
                <button
                    type="button"
                    className="button is-small is-primary is-light"
                    onClick={listTabOrder}
                >
                    List tab order
                </button>
                <button
                    type="button"
                    className="button is-small is-light"
                    onClick={focusFirst}
                >
                    Focus the first
                </button>
                <label className="checkbox is-size-7">
                    <input
                        type="checkbox"
                        checked={isFieldHidden}
                        onChange={e => setIsFieldHidden(e.target.checked)}
                    />
                    {" "}hide the field
                </label>
            </div>
            <p className="help mt-2">
                Tab order inside the box:{" "}
                <strong className="is-family-monospace">
                    {tabOrder.length > 0 ? tabOrder.join(" → ") : "(not listed)"}
                </strong>
            </p>
        </div>
    );
};

const OVERLAY_SIDES: Array<SidePosition> = ["bottom", "right", "top", "left"];

const AnchoredOverlayDemo: FC = () => {
    const [isOpen, setIsOpen] = useState(false);
    const [sideIndex, setSideIndex] = useState(0);
    const [trapFocus, setTrapFocus] = useState(false);
    const anchorRef = useElementRef<HTMLButtonElement>();
    const { isReady, overlayRef, renderPortal } = useOverlay<HTMLDivElement>({
        open: isOpen,
        trapFocus,
        initialFocus: "first",
        onKeyDown: event => {
            if (event.key === "Escape") {
                setIsOpen(false);
            }
        },
    });
    const position = useAnchoredPosition({
        open: isOpen && isReady,
        anchorRef,
        floatingRef: overlayRef,
        placement: OVERLAY_SIDES[sideIndex],
    });

    const maxHeight = position?.maxHeight == null ? undefined : `${position.maxHeight}px`;

    return (
        <div>
            <p className="help mb-3">
                <code>useOverlay</code> is the common base of the library overlays: it renders the content in
                a portal on <code>body</code>, stacks the open overlays so that only the top one receives
                the keys, and can lock the page scroll, keep the focus inside and return it on close.
                <code> useAnchoredPosition</code> measures the element next to its anchor, flips it to the
                other side when there is no room and keeps it inside the viewport.
            </p>
            <div className="is-flex is-align-items-center is-flex-wrap-wrap" style={{ gap: "0.75rem" }}>
                <span className="select is-small">
                    <select
                        aria-label="Preferred side"
                        value={sideIndex}
                        onChange={e => setSideIndex(Number(e.target.value))}
                    >
                        {OVERLAY_SIDES.map((side, index) => <option key={side} value={index}>{side}</option>)}
                    </select>
                </span>
                <button
                    ref={anchorRef}
                    type="button"
                    className={`button is-small ${isOpen ? "is-primary" : "is-light"}`}
                    aria-expanded={isOpen}
                    onClick={() => setIsOpen(open => !open)}
                >
                    {isOpen ? "Close panel" : "Open panel"}
                </button>
                <label className="checkbox is-size-7">
                    <input
                        type="checkbox"
                        checked={trapFocus}
                        onChange={e => setTrapFocus(e.target.checked)}
                    />
                    {" "}trap focus
                </label>
            </div>
            <p className="help mt-2">
                <kbd>Escape</kbd> closes the panel. With <code>trapFocus</code> the <kbd>Tab</kbd> key stays
                inside the panel and the focus returns to the button on close. Scroll the page while the
                panel is open: it follows the button.
            </p>
            {isOpen
                ? renderPortal(
                    <div
                        ref={overlayRef}
                        role="dialog"
                        aria-label="Demo panel"
                        tabIndex={-1}
                        className="box p-3"
                        style={{
                            position: "fixed",
                            top: position?.top ?? -9999,
                            left: position?.left ?? -9999,
                            width: 260,
                            maxHeight,
                            visibility: position === undefined ? "hidden" : "visible",
                        }}
                    >
                        <p className="is-size-7">
                            Panel in a portal. Side used: <strong>{position?.placement}</strong>, top{" "}
                            <strong>{position === undefined ? "…" : Math.round(position.top)}</strong>, left{" "}
                            <strong>{position === undefined ? "…" : Math.round(position.left)}</strong>.
                        </p>
                        <button
                            type="button"
                            className="button is-small is-light mt-2"
                            onClick={() => setIsOpen(false)}
                        >
                            Close
                        </button>
                    </div>
                )
                : null}
        </div>
    );
};

const HoverLayerDemo: FC = () => {
    const areaRef = useElementRef<HTMLDivElement>();
    const [isHovered, setIsHovered] = useState(false);
    const { visible, show, scheduleHide, cancel } = useDelayedVisibility({ openDelay: 200, closeDelay: 400 });

    const { onMouseEnter, onMouseLeave, onFocus, onBlur } = useHoverFocus({
        isInside: element => areaRef.current?.contains(element instanceof Node ? element : null) ?? false,
        isHovered: () => isHovered,
        onEnter: visible ? cancel : show,
        onLeave: visible ? scheduleHide : cancel,
    });

    return (
        <div>
            <p className="help mb-3">
                <code>useDelayedVisibility</code> changes a flag with a delay: <code>show</code> opens after{" "}
                <code>openDelay</code>, <code>scheduleHide</code> closes after <code>closeDelay</code> unless
                it is cancelled. <code>useHoverFocus</code> gives the mouse and focus handlers of a
                hover-opened layer: the layer is left only when the pointer and the keyboard focus are
                outside of all its elements at once.
            </p>
            <div
                ref={areaRef}
                className="is-flex is-align-items-flex-start"
                style={{ gap: "0.5rem" }}
                onMouseEnter={() => setIsHovered(true)}
                onMouseLeave={() => setIsHovered(false)}
            >
                <button
                    type="button"
                    className="button is-small is-light"
                    onMouseEnter={onMouseEnter}
                    onMouseLeave={onMouseLeave}
                    onFocus={onFocus}
                    onBlur={onBlur}
                >
                    Hover or focus me
                </button>
                {visible ? (
                    <div
                        className="notification is-info is-light p-2"
                        style={{ maxWidth: 280 }}
                        onMouseEnter={onMouseEnter}
                        onMouseLeave={onMouseLeave}
                        onFocus={onFocus}
                        onBlur={onBlur}
                    >
                        <p className="is-size-7 mb-1">
                            The layer stays open while the pointer or the focus is on the button or here.
                        </p>
                        <button type="button" className="button is-small is-light">Focusable</button>
                    </div>
                ) : null}
            </div>
            <p className="help mt-2">
                Layer:{" "}
                <span className={`tag ${visible ? "is-primary" : "is-light"}`}>{visible ? "open" : "closed"}</span>
                {" "}(opens 200 ms after the enter, closes 400 ms after the leave)
            </p>
        </div>
    );
};

const PAGINATION_ITEMS: Array<string> = [
    "alpha", "bravo", "charlie", "delta", "echo", "foxtrot", "golf", "hotel", "india", "juliet", "kilo", "lima",
];

const PAGE_SIZES: Array<number> = [3, 5, 8];

const PaginationDemo: FC = () => {
    const [pageSize, setPageSize] = useState(3);
    const [{ currentPage, pagesCount, onPageChange }, paginate] = usePagination<string>(
        PAGINATION_ITEMS.length,
        pageSize,
        2,
        [pageSize]
    );

    return (
        <div>
            <p className="help mb-3">
                Keeps the current page of a list and slices the data for it. The list starts at page 2
                (<code>initPage</code>): the doubled mount of StrictMode (this app runs in it) does not reset
                it to the first page. The page size is passed as a dependency, so its change returns the list
                to the first page. When the list becomes shorter, a page that no longer exists is replaced
                with the last existing one.
            </p>
            <div className="is-flex is-align-items-center is-flex-wrap-wrap" style={{ gap: "1rem" }}>
                <Paginator
                    count={pagesCount}
                    currentPage={currentPage}
                    onPageChange={onPageChange}
                />
                <span className="select is-small">
                    <select
                        aria-label="Page size"
                        value={pageSize}
                        onChange={e => setPageSize(Number(e.target.value))}
                    >
                        {PAGE_SIZES.map(size => <option key={size} value={size}>{size} per page</option>)}
                    </select>
                </span>
            </div>
            <p className="help mt-2">
                Page {currentPage} of {pagesCount}: <strong>{paginate(PAGINATION_ITEMS).join(", ")}</strong>
            </p>
        </div>
    );
};

/** Hooks examples */
const HooksExamples: FC = () => {
    // useMount / useUnmount
    const [mountLog, setMountLog] = useState<string[]>(["Component mounted ✅"]);
    const [isChildMounted, setIsChildMounted] = useState(true);
    useMount(() => setMountLog(prev => [...prev, "useMount fired"]));

    // usePrevious + useUpdateEffect
    const [counter, setCounter] = useState(0);
    const prevCounter = usePrevious(counter);
    const [updateCount, setUpdateCount] = useState(0);
    useUpdateEffect(() => { setUpdateCount(c => c + 1); }, [counter]);

    // useDebounce
    const [rawText, setRawText] = useState("");
    const debouncedText = useDebounce(rawText, 500);

    // useDebounceHandler — debounces a button click (no-arg async handler)
    const [reloaded, setReloaded] = useState(0);
    const [failReload, setFailReload] = useState(false);
    const [canReload, debounceReload, reloadError] = useDebounceHandler(
        async () => {
            await new Promise<void>(r => setTimeout(r, 800));

            if (failReload) {
                throw new Error("The request has failed");
            }

            setReloaded(n => n + 1);
        },
        3000
    );

    // useTimeout — controlled via delay state
    const [toastVisible, setToastVisible] = useState(false);
    useTimeout(() => setToastVisible(false), toastVisible ? 3000 : null);

    // useInterval
    const [ticks, setTicks] = useState(0);
    const [intervalRunning, setIntervalRunning] = useState(false);
    useInterval(() => setTicks(t => t + 1), intervalRunning ? 1000 : null);

    // useLocalStorage
    const [storedName, setStoredName] = useLocalStorage("bbr-example-name", "Alice");

    // useSessionStorage
    const [sessionVal, setSessionVal] = useSessionStorage("bbr-session-demo", "session-initial");

    // useWindowSize
    const { width: winW, height: winH } = useWindowSize();

    // useComponentOutsideClick — uses a CSS selector
    const [dropOpen, setDropOpen] = useState(false);
    useComponentOutsideClick({
        selector: ".bbr-drop-demo",
        enabled: dropOpen,
        onOutsideClick: () => setDropOpen(false),
        listening: true,
    });

    // useEventListener — listens on window by default
    const [lastKey, setLastKey] = useState("(press a key)");
    useEventListener("keydown", (e: KeyboardEvent) => setLastKey(e.key));

    // useClipboard
    const { copy, copied } = useClipboard();

    // useKeyPress
    const isEscPressed = useKeyPress("Escape");

    // useFocus — returns [ref, isFocused]
    const [focusRef, isFocused] = useFocus<HTMLInputElement>();

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Hooks</h1>

                {/* useMount */}
                <div className="box">
                    <p className="subtitle is-5">useMount + useUnmount</p>
                    <p className="help mb-3">
                        <code>useMount</code> fires after the component mounts.
                        <code> useUnmount</code> fires when the component is removed — and only then: the
                        unmount that StrictMode (this app runs in it) simulates right after the mount is
                        ignored, while the mount effect of <code>useMount</code> runs on both of its mounts.
                        Untick the checkbox to remove the child component.
                    </p>
                    <label className="checkbox is-size-7">
                        <input
                            type="checkbox"
                            checked={isChildMounted}
                            onChange={e => setIsChildMounted(e.target.checked)}
                        />
                        {" "}Child component mounted
                    </label>
                    <div className="mt-2">
                        {isChildMounted
                            ? <UnmountProbe onUnmount={() => setMountLog(prev => [...prev, "useUnmount fired"])} />
                            : <p className="help">The child is unmounted.</p>}
                    </div>
                    <ul>
                        {mountLog.map((m, i) => <li key={i} className="is-size-7">{m}</li>)}
                    </ul>
                </div>

                {/* usePrevious + useUpdateEffect */}
                <div className="box">
                    <p className="subtitle is-5">usePrevious + useUpdateEffect</p>
                    <p className="help mb-3">
                        <code>usePrevious</code> tracks the previous value.
                        <code> useUpdateEffect</code> fires on updates but not on mount — the doubled mount
                        of StrictMode (this app runs in it) is not an update either.
                    </p>
                    <div className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                        <button type="button" className="button is-small is-light" onClick={() => setCounter(c => c - 1)}>-</button>
                        <span className="is-size-5 has-text-weight-bold" style={{ minWidth: 32, textAlign: "center" }}>{counter}</span>
                        <button type="button" className="button is-small is-light" onClick={() => setCounter(c => c + 1)}>+</button>
                    </div>
                    <p className="help mt-2">Previous value: <strong>{prevCounter ?? "none"}</strong></p>
                    <p className="help">useUpdateEffect fired: <strong>{updateCount}</strong> time(s)</p>
                </div>

                {/* useDebounce */}
                <div className="box">
                    <p className="subtitle is-5">useDebounce (500 ms)</p>
                    <p className="help mb-3">Bottom text updates 500 ms after you stop typing.</p>
                    <input
                        className="input is-small"
                        style={{ maxWidth: 300 }}
                        value={rawText}
                        onChange={e => setRawText(e.target.value)}
                        placeholder="Type here..."
                    />
                    <p className="help mt-2">Debounced: <strong>{debouncedText || "(empty)"}</strong></p>
                </div>

                {/* useDebounceHandler */}
                <div className="box">
                    <p className="subtitle is-5">useDebounceHandler (3 s cooldown)</p>
                    <p className="help mb-3">
                        The button runs an async action and then enters a 3-second cooldown
                        (<code>debounceTime</code> is in milliseconds). A click made while the action is running
                        or during the cooldown is ignored. Returns <code>[canFire, debouncedHandler, error]</code>:
                        when the action fails, there is no cooldown and the error comes in the third element.
                    </p>
                    <div className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                        <button
                            type="button"
                            className="button is-small is-primary is-light"
                            disabled={!canReload}
                            onClick={debounceReload}
                        >
                            {!canReload ? "Running..." : "Reload data"}
                        </button>
                        <label className="checkbox is-size-7">
                            <input
                                type="checkbox"
                                checked={failReload}
                                onChange={e => setFailReload(e.target.checked)}
                            />
                            {" "}fail the request
                        </label>
                        <span className="is-size-7 has-text-grey">Fired: <strong>{reloaded}</strong> time(s)</span>
                    </div>
                    {reloadError !== undefined && (
                        <p className="help has-text-danger mt-2">Error: {(reloadError as Error).message}</p>
                    )}
                </div>

                {/* useTimeout */}
                <div className="box">
                    <p className="subtitle is-5">useTimeout (3 s)</p>
                    <p className="help mb-3">
                        Toast disappears automatically after 3 seconds.
                        The delay is set to <code>null</code> when hidden (disabling the timeout).
                    </p>
                    <button type="button" className="button is-small is-primary is-light" onClick={() => setToastVisible(true)} disabled={toastVisible}>
                        Show toast
                    </button>
                    {toastVisible && (
                        <div className="notification is-success is-light mt-3" style={{ maxWidth: 320 }}>
                            Auto-dismissing in 3 s...
                            <button type="button" className="delete" onClick={() => setToastVisible(false)} />
                        </div>
                    )}
                </div>

                {/* useInterval */}
                <div className="box">
                    <p className="subtitle is-5">useInterval (1 s)</p>
                    <p className="help mb-3">Pass <code>null</code> to pause, a number (ms) to run.</p>
                    <div className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                        <button
                            type="button"
                            className={`button is-small ${intervalRunning ? "is-danger is-light" : "is-success is-light"}`}
                            onClick={() => setIntervalRunning(r => !r)}
                        >
                            {intervalRunning ? "Stop" : "Start"}
                        </button>
                        <span className="is-size-5 has-text-weight-bold">{ticks}</span>
                        <button type="button" className="button is-small is-light" onClick={() => setTicks(0)}>Reset</button>
                    </div>
                </div>

                {/* useLocalStorage */}
                <div className="box">
                    <p className="subtitle is-5">useLocalStorage</p>
                    <p className="help mb-3">
                        Persisted under <code>bbr-example-name</code>. Refresh the page to see it survive.
                        A missing or corrupted record gives the initial value; <code>setValue(undefined)</code>{" "}
                        removes the record. On the server the hook returns the initial value and stores nothing.
                        A change made in another tab of this browser is picked up here.
                    </p>
                    <input
                        className="input is-small"
                        style={{ maxWidth: 300 }}
                        value={storedName}
                        onChange={e => setStoredName(e.target.value)}
                        placeholder="Enter name..."
                    />
                    <p className="help mt-1">Stored: <strong>{storedName}</strong></p>
                </div>

                {/* useSessionStorage */}
                <div className="box">
                    <p className="subtitle is-5">useSessionStorage</p>
                    <p className="help mb-3">
                        Cleared when the tab closes. A corrupted record gives the initial value; on the server
                        the initial value is used as well.
                    </p>
                    <input
                        className="input is-small"
                        style={{ maxWidth: 300 }}
                        value={sessionVal}
                        onChange={e => setSessionVal(e.target.value)}
                    />
                    <p className="help mt-1">Session value: <strong>{sessionVal}</strong></p>
                </div>

                {/* useWindowSize */}
                <div className="box">
                    <p className="subtitle is-5">useWindowSize</p>
                    <p className="help mb-3">
                        Reactively tracks the viewport. Try resizing. On the server, where there is no
                        window, the size is <code>0 × 0</code>.
                    </p>
                    <p className="is-family-monospace is-size-6">{winW} × {winH}</p>
                </div>

                {/* useComponentOutsideClick */}
                <div className="box">
                    <p className="subtitle is-5">useComponentOutsideClick</p>
                    <p className="help mb-3">
                        Uses a CSS selector (<code>.bbr-drop-demo</code>) to detect outside clicks.
                        Click outside the dropdown to close it.
                    </p>
                    <div className="bbr-drop-demo" style={{ display: "inline-block", position: "relative" }}>
                        <button
                            type="button"
                            className="button is-small is-light"
                            onClick={() => setDropOpen(o => !o)}
                        >
                            {dropOpen ? "Close dropdown" : "Open dropdown"}
                        </button>
                        {dropOpen && (
                            <div
                                style={{
                                    position: "absolute",
                                    top: "100%",
                                    left: 0,
                                    marginTop: 4,
                                    background: "#fff",
                                    border: "1px solid #dbdbdb",
                                    borderRadius: 4,
                                    padding: "0.5rem",
                                    zIndex: 10,
                                    minWidth: 160,
                                    boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                                }}
                            >
                                <p className="is-size-7">I close on outside click</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* useEventListener */}
                <div className="box">
                    <p className="subtitle is-5">useEventListener</p>
                    <p className="help mb-3">
                        Listens to <code>keydown</code> on the window. The target can be an element or a
                        global one by name (<code>&quot;window&quot;</code>, <code>&quot;document&quot;</code>).
                        The listener is attached in an effect, so the hook can be called on the server.
                    </p>
                    <p>Last key pressed: <strong className="is-family-monospace">{lastKey}</strong></p>
                </div>

                {/* useClipboard */}
                <div className="box">
                    <p className="subtitle is-5">useClipboard</p>
                    <p className="help mb-3">Writes text to the clipboard. <code>copied</code> resets after 2 s.</p>
                    <div className="is-flex is-align-items-center" style={{ gap: "0.75rem" }}>
                        <button
                            type="button"
                            className={`button is-small ${copied ? "is-success is-light" : "is-light"}`}
                            onClick={() => copy("Hello from BBR components!")}
                        >
                            {copied ? "Copied! ✓" : "Copy to clipboard"}
                        </button>
                        <span className="is-size-7 has-text-grey">Copies: "Hello from BBR components!"</span>
                    </div>
                </div>

                {/* useKeyPress */}
                <div className="box">
                    <p className="subtitle is-5">useKeyPress</p>
                    <p className="help mb-3">
                        Detects if the Escape key is currently held down. Hold it and switch the window with
                        <kbd>Alt</kbd>+<kbd>Tab</kbd>: the key counts as released once the window has lost the focus.
                    </p>
                    <p>
                        Escape pressed:{" "}
                        <span className={`tag ${isEscPressed ? "is-danger" : "is-light"}`}>
                            {isEscPressed ? "YES" : "no"}
                        </span>
                    </p>
                </div>

                {/* useFocus */}
                <div className="box">
                    <p className="subtitle is-5">useFocus</p>
                    <p className="help mb-3">Returns <code>[ref, isFocused]</code> tuple. Attach ref to target element.</p>
                    <div className="is-flex is-align-items-center" style={{ gap: "0.75rem" }}>
                        <input
                            ref={focusRef}
                            className="input is-small"
                            style={{ maxWidth: 200 }}
                            placeholder="Click here..."
                        />
                        <span className={`tag ${isFocused ? "is-primary" : "is-light"}`}>
                            {isFocused ? "focused" : "blurred"}
                        </span>
                    </div>
                </div>

                <div className="box">
                    <p className="subtitle is-5">useControllableState</p>
                    <p className="help mb-3">
                        The value of a field that works in two modes, the same way in every field of the
                        library. Controlled when <code>value</code> is set: the parent updates it in{" "}
                        <code>onValueChange</code>. Otherwise the value is kept inside the component from{" "}
                        <code>defaultValue</code>. The fields below are one component built on the hook.
                    </p>
                    <ControllableStateDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">useStableId</p>
                    <StableIdDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">useElementRef + useMergeRefs</p>
                    <MergedRefsDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">useIsomorphicLayoutEffect</p>
                    <p className="help mb-3">
                        <code>useLayoutEffect</code> that is safe on the server: React 18 warns when that hook
                        runs there, so without <code>window</code> it turns into <code>useEffect</code>. Use it
                        for the effects that measure the DOM before the paint in a component that can be
                        rendered on the server.
                    </p>
                </div>

                <div className="box">
                    <p className="subtitle is-5">useKeyboardNavigation</p>
                    <p className="help mb-3">
                        Roving tabindex by the WAI-ARIA pattern: the arrow keys, <kbd>Home</kbd> and{" "}
                        <kbd>End</kbd> move the focus between the items of a container, disabled items are
                        skipped. The component decides which item stays in the Tab order —{" "}
                        <code>getTabStopIndex</code> picks the first enabled selected one — and gives it{" "}
                        <code>tabIndex=&quot;0&quot;</code>, the rest <code>-1</code>.
                    </p>
                    <KeyboardNavigationDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">getTabbableElements + focusElement</p>
                    <TabbableDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">useOverlay + useAnchoredPosition</p>
                    <AnchoredOverlayDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">useDelayedVisibility + useHoverFocus</p>
                    <HoverLayerDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">usePagination</p>
                    <PaginationDemo />
                </div>

                <div className="box">
                    <p className="subtitle is-5">useComplexTable</p>
                    <p className="help mb-3">
                        Keeps the state of <code>ComplexTable</code> with the data loaded page by page: the
                        page, the search, the sorting and the selected rows. Pass <code>loadPage</code> that
                        returns the total count of items, spread the returned <code>tableProps</code> onto the
                        table and read <code>selectedRows</code>. A failed <code>loadPage</code> is reported
                        through the <code>onError</code> option and the <code>error</code> field of the result.
                        The ComplexTable page uses it with its tables.
                    </p>
                </div>
            </div>
        </section>
    );
};

export default HooksExamples;
