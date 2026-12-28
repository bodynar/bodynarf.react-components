import { Slider } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [value, setValue] = useState(40);
    return (
        <div style={{ width: "100%" }}>
            <Slider
                label={{ caption: "Volume" }}
                value={value}
                onValueChange={next=>{setValue(next);report("onValueChange",next);}}
                showValue={!!values.showValue}
                showMinMax={!!values.showMinMax}
            />
        </div>
    );
};
export default Example;
