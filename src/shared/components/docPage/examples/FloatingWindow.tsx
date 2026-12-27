import { FloatingWindow } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                Open window
            </button>
            {open ? (
                <FloatingWindow title={String(values.title)} enabled={!!values.enabled} onClose={() => setOpen(false)}>
                    Project details
                </FloatingWindow>
            ) : null}
        </>
    );
};
export default Example;
