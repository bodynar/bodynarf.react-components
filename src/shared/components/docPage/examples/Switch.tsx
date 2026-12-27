import { Switch } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [on, setOn] = useState(true);
    return (
        <Switch
            label={{ caption: "Notifications" }}
            checked={on}
            thin={!!values.thin}
            outlined={!!values.outlined}
            disabled={!!values.disabled}
            onValueChange={next=>{setOn(next);report("onValueChange",next);}}
        />
    );
};
export default Example;
