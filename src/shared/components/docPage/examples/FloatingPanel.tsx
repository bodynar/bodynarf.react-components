import { FloatingPanel } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                Open panel
            </button>
            <FloatingPanel opened={open} withCloseButton onClose={() => setOpen(false)}>
                {String(values.children)}
            </FloatingPanel>
        </>
    );
};
export default Example;
