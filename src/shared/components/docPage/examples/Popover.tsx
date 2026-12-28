import { Popover } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Popover>
            <Popover.Trigger>
                <button type="button">Open popover</button>
            </Popover.Trigger>
            <Popover.Content>{String(values.children)}</Popover.Content>
        </Popover>
    );
};
export default Example;
