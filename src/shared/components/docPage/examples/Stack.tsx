import { Stack } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Stack gap={+values.gap} reverse={!!values.reverse}>
            <span>Start</span>
            <span>End</span>
        </Stack>
    );
};
export default Example;
