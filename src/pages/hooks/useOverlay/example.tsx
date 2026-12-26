import { useState } from "react";
import { useAnchoredPosition, useElementRef, useOverlay } from "@bodynarf/react.components/hooks";

const Details = () => {
    const [open, setOpen] = useState(false);
    const anchorRef = useElementRef<HTMLButtonElement>();
    const { overlayRef, renderPortal, isReady } = useOverlay({
        open,
        initialFocus: "first",
        returnFocus: true,
        handledKeys: ["Escape"],
        onKeyDown: () => setOpen(false),
    });
    const position = useAnchoredPosition({
        open: open && isReady,
        anchorRef,
        floatingRef: overlayRef,
        placement: "bottom",
    });

    return (
        <>
            <button ref={anchorRef} type="button" className="button" onClick={() => setOpen(!open)}>
                Details
            </button>
            {open ? renderPortal(
                <div
                    ref={overlayRef}
                    role="dialog"
                    aria-label="Details"
                    className="box"
                    style={{
                        position: "fixed",
                        top: position?.top,
                        left: position?.left,
                        opacity: position ? 1 : 0,
                        pointerEvents: position ? "auto" : "none",
                        zIndex: 200,
                    }}
                >
                    <p>Updated today</p>
                    <button type="button" className="button is-small mt-2" onClick={() => setOpen(false)}>Close details</button>
                </div>
            ) : null}
        </>
    );
};

export default Details;
