import { useState } from "react";
import { Dropdown, type SelectableItem } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const [item, setItem] = useState<SelectableItem>();
    const names =
        values.items === "People"
            ? ["Ada", "Bob", "Eve"]
            : values.items === "Cities"
              ? ["London", "Paris", "Rome"]
              : [];
    return (
        <Dropdown
            items={names.map((name) => ({ id: name, value: name, displayValue: name }))}
            label={{ caption: "Selection" }}
            value={item}
            placeholder={String(values.placeholder)}
            searchable={Boolean(values.searchable)}
            deselectable={Boolean(values.deselectable)}
            disabled={Boolean(values.disabled)}
            noDataText="No options"
            onSelect={(next) => {
                setItem(next);
                report("onSelect", next);
            }}
        />
    );
};
export default Example;
