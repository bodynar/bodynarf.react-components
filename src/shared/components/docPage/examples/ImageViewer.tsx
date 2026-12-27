import { ImageViewer } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <button type="button" onClick={() => setOpen(true)}>
                Open image
            </button>
            <ImageViewer
                images={[
                    {
                        src:
                            "data:image/svg+xml," +
                            encodeURIComponent(
                                '<svg xmlns="http://www.w3.org/2000/svg" width="180" height="120"><text x="12" y="65" font-size="24">Project A</text></svg>'
                            )
                    }
                ]}
                visible={open}
                closeLabel={String(values.closeLabel)}
                onClose={() => setOpen(false)}
            />
        </>
    );
};
export default Example;
