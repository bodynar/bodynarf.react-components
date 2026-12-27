import { Text } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [text, setText] = useState("");
    return (
        <Text
            label={{ caption: "Name" }}
            placeholder={String(values.placeholder)}
            disabled={!!values.disabled}
            required={!!values.required}
            value={text}
            onValueChange={next=>{setText(next);report("onValueChange",next);}}
        />
    );
};
export default Example;
