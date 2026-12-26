// Runs before every test file, in `node` as well as in `jsdom`: the stubs are set only when there is a window
if (typeof window !== "undefined") {
    // jsdom does not lay out, so the method is absent: the components that scroll a row or an option into view would throw
    Element.prototype.scrollIntoView = () => undefined;
}
