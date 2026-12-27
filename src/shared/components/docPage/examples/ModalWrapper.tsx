import { useState } from "react";
import { Button, ModalWrapper, ElementSize } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [open, setOpen] = useState(false);
    const close = () => {
        setOpen(false);
        report("onCloseClick");
    };
    return (
        <>
            <Button caption="Open dialog" onClick={() => setOpen(true)} />
            {open ? (
                <ModalWrapper
                    title={String(values.title)}
                    size={values.size as ElementSize}
                    ariaLabel="Project details"
                    showCloseButton={values.showCloseButton as boolean | undefined}
                    actions={[{ caption: "Close", onClick: close }]}
                    onCloseClick={close}
                >
                    {values.children === "Summary" ? (
                        "Project summary"
                    ) : (
                        <ul>
                            <li>Owner: Ada</li>
                            <li>Status: Active</li>
                        </ul>
                    )}
                </ModalWrapper>
            ) : null}
        </>
    );
};
export default Example;
