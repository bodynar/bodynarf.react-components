import { Group } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Group gap={+values.gap} grow={!!values.grow} reverse={!!values.reverse}>
            <button type="button" className="button">
                Back
            </button>
            <button type="button" className="button">
                Next
            </button>
        </Group>
    );
};
export default Example;
