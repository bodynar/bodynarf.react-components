import { Badge } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Badge value={+values.value} dot={!!values.dot}>
            Inbox
        </Badge>
    );
};
export default Example;
