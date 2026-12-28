import { OtpInput } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [digits, setDigits] = useState("");
    return (
        <OtpInput
            length={Math.min(8, Math.max(2, +values.length))}
            numbersOnly={!!values.numbersOnly}
            value={digits}
            onChange={setDigits}
        />
    );
};
export default Example;
