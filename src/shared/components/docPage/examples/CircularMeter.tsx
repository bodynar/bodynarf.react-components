import { CircularMeter } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [percent, setPercent] = useState(+values.value);
    return <CircularMeter value={percent} readonly={!!values.readonly} onChange={setPercent} />;
};
export default Example;
