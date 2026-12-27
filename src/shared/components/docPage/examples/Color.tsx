import { Color, ElementPosition, ElementSize } from "@bodynarf/react.components";
import { hexToRgb, rgbToHex } from "@bodynarf/utils";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [hex, setHex] = useState(String(values.value));
    return (
        <Color
            label={{ caption: "Accent" }}
            value={hexToRgb(hex) ?? undefined}
            onValueChange={(next) => {
                setHex(rgbToHex(next));
                report("onValueChange", next);
            }}
            preview={
                values.preview
                    ? { position: values.preview === "left" ? ElementPosition.Left : ElementPosition.Right }
                    : undefined
            }
            size={values.size as ElementSize}
            disabled={Boolean(values.disabled)}
            rounded={Boolean(values.rounded)}
        />
    );
};
export default Example;
