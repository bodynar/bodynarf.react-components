import { Checkbox } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [checked, setChecked] = useState(false);
    return (
        <Checkbox
            label={{ caption: "Subscribe" }}
            checked={checked}
            onValueChange={next=>{setChecked(next);report("onValueChange",next);}}
            indeterminate={!!values.indeterminate}
            disabled={!!values.disabled}
        />
    );
};
export default Example;
