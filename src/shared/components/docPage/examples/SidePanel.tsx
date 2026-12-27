import { useState } from "react";
import { Button, SidePanel } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [open, setOpen] = useState(false);
    const close = () => {
        setOpen(false);
        report("onClose");
    };
    return (
        <>
            <Button caption="Open panel" onClick={() => setOpen(true)} />
            <SidePanel
                isOpen={open}
                onClose={close}
                closeOnOverlayClick={values.closeOnOverlayClick as boolean | undefined}
            >
                <SidePanel.Title showCloseButton>Project</SidePanel.Title>
                <SidePanel.Body>
                    {values.children === "Summary" ? "Summary" : "Owner: Ada"}
                    <Button caption="Close" onClick={close} />
                </SidePanel.Body>
            </SidePanel>
        </>
    );
};
export default Example;
