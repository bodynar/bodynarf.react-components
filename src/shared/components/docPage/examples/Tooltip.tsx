import { Tooltip } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Tooltip>
            <Tooltip.Target>
                <button type="button">Hover or focus</button>
            </Tooltip.Target>
            <Tooltip.Hint>{String(values.children)}</Tooltip.Hint>
        </Tooltip>
    );
};
export default Example;
