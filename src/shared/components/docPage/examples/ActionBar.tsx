import { ActionBar } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(!open)}>
                Toggle actions
            </button>
            <ActionBar
                open={open}
                content={String(values.content)}
                closable={!!values.closable}
                actions={[{ caption: "Archive", onClick: () => setOpen(false) }]}
                onClose={() => setOpen(false)}
            />
        </>
    );
};
export default Example;
