import { Password } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [text, setText] = useState("");
    return (
        <Password
            label={{ caption: "Password" }}
            canShowPassword={!!values.canShowPassword}
            disabled={!!values.disabled}
            value={text}
            onValueChange={setText}
        />
    );
};
export default Example;
