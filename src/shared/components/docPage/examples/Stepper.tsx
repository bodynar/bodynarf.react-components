import { Stepper } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Stepper
            currentStep="2"
            steps={[
                { id: "1", title: "Draft" },
                { id: "2", title: "Review" }
            ]}
            showNumbers={!!values.showNumbers}
            vertical={!!values.vertical}
        />
    );
};
export default Example;
