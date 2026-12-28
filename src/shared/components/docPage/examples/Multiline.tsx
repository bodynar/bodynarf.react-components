import { Multiline } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [text, setText] = useState("Notes");
    return (
        <Multiline
            label={{ caption: "Notes" }}
            rows={Math.max(1, +values.rows)}
            fixed={!!values.fixed}
            value={text}
            onValueChange={next=>{setText(next);report("onValueChange",next);}}
        />
    );
};
export default Example;
