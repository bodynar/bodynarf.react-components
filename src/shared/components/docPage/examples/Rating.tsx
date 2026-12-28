import { Rating } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [score, setScore] = useState(3);
    return <Rating value={score} onChange={setScore} allowHalf={!!values.allowHalf} readonly={!!values.readonly} />;
};
export default Example;
