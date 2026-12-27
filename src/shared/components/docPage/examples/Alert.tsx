import { Alert } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <Alert header={String(values.header)} closable={!!values.closable} onClose={() => report("onClose")}>
            Review your changes
        </Alert>
    );
};
export default Example;
