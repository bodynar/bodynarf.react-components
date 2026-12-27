import { DropdownMenu } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const names = values.items === "People" ? ["Ada", "Bob"] : ["London", "Paris"];
    return (
        <DropdownMenu
            trigger={
                <button type="button" className="button">
                    Open menu
                </button>
            }
            disabled={Boolean(values.disabled)}
            items={names.map((label) => ({ key: label, label, onClick: () => report("onClick", label) }))}
        />
    );
};
export default Example;
