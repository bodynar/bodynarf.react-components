import { Burger } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [active, setActive] = useState(!!values.opened);
    return <Burger ariaLabel="Navigation" opened={active} onClick={() => setActive(!active)} />;
};
export default Example;
