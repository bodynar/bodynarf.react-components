import { ContextMenu } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <ContextMenu
            disabled={!!values.disabled}
            items={[{ key: "edit", label: "Edit", onClick: () => report("onClick", "Edit") }]}
        >
            <button type="button">Right click or Shift+F10</button>
        </ContextMenu>
    );
};
export default Example;
