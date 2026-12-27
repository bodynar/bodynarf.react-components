import { NumberInput } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [amount, setAmount] = useState<number | undefined>(2);
    return (
        <NumberInput
            label={{ caption: "Quantity" }}
            value={amount}
            step={Math.max(1, +values.step)}
            disabled={!!values.disabled}
            onValueChange={next=>{setAmount(next);report("onValueChange",next);}}
        />
    );
};
export default Example;
