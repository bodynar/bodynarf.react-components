import { TagGroup } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [tags, setTags] = useState(["Design", "Sales"]);
    return <TagGroup value={tags} addable={!!values.addable} removable={!!values.removable} onChange={setTags} />;
};
export default Example;
