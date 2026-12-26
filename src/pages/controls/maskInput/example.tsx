import { useState } from "react";
import { MaskInput } from "@bodynarf/react.components";

const MaskInputExample = () => {
    const [digits, setDigits] = useState("");

    return (
        <>
            <MaskInput
                name="code"
                label={{ caption: "Code" }}
                mask="99-99"
                onRawValueChange={setDigits}
            />
            <output>Digits: {digits || "—"}</output>
        </>
    );
};

export default MaskInputExample;
