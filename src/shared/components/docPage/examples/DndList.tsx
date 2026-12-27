import { DndList } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [rows, setRows] = useState([{ id: "First" }, { id: "Second" }, { id: "Third" }]);
    return (
        <DndList items={rows} onReorder={setRows} withHandle={!!values.withHandle}>
            {(item) => <span>{item.id}</span>}
        </DndList>
    );
};
export default Example;
