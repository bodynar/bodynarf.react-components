import { useState } from "react";
import { FloatingPanel } from "@bodynarf/react.components";

const FloatingPanelExample = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <button type="button" className="button" onClick={() => setOpen(true)}>
                Show progress
            </button>
            <FloatingPanel
                opened={open}
                position="bottom-right"
                withCloseButton
                closeLabel="Close progress"
                onClose={() => setOpen(false)}
            >
                <p>3 of 5 files uploaded</p>
            </FloatingPanel>
        </>
    );
};

export default FloatingPanelExample;
