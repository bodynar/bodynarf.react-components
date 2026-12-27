import { Accordion } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Accordion>
            <Accordion.Header>Project</Accordion.Header>
            {String(values.children)}
        </Accordion>
    );
};
export default Example;
