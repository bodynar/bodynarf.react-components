import { useState } from "react";
import { FloatingWindow } from "@bodynarf/react.components";

const FloatingWindowExample = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button type="button" className="button" onClick={() => setOpen(true)}>
                Open notes
            </button>
            {!!open && (
                <FloatingWindow
                    title="Notes"
                    initialPosition={{ top: 84, right: 16 }}
                    constrainToViewport
                    width="min(20rem, 90vw)"
                    closeLabel="Close notes"
                    onClose={() => setOpen(false)}
                >
                    <FloatingWindow.Body>Drag the header to move this window.</FloatingWindow.Body>
                </FloatingWindow>
            )}
        </>
    );
};

export default FloatingWindowExample;
