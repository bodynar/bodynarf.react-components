import { Icon } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <Icon name={String(values.name)} ariaLabel={String(values.name)} />;
};
export default Example;
