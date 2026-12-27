import { RadioCardGroup } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <RadioCardGroup
            items={[{ label: "Starter" }, { label: "Business" }]}
            columns={Math.max(1, +values.columns)}
            onChange={(next) => report("onChange", next)}
        />
    );
};
export default Example;
