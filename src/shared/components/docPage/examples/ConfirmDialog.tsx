import { ConfirmDialog } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                Confirm removal
            </button>
            <ConfirmDialog
                visible={open}
                message={String(values.message)}
                cancellable={!!values.cancellable}
                onConfirm={() => {
                    setOpen(false);
                    report("onConfirm");
                }}
                onCancel={() => setOpen(false)}
            />
        </>
    );
};
export default Example;
