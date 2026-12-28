import { MenuButton } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <MenuButton
            toggleLabel="Actions" icon="three-dots"
            rounded={!!values.rounded}
            outlined={!!values.outlined}
            actions={[{ id: "edit", caption: "Edit", onClick: () => report("onClick", "Edit") }]}
        />
    );
};
export default Example;
