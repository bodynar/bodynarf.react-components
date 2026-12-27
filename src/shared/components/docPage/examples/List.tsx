import { List } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <List type="ordered" start={+values.start} reversed={!!values.reversed}>
            <List.Item>Review</List.Item>
            <List.Item>Publish</List.Item>
        </List>
    );
};
export default Example;
