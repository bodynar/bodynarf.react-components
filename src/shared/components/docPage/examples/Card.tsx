import { Card } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Card collapsible={!!values.collapsible}>
            <Card.Header>Project</Card.Header>
            <Card.Body>{String(values.children)}</Card.Body>
        </Card>
    );
};
export default Example;
