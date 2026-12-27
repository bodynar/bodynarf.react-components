import { Avatar } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <Avatar initials={String(values.initials)} alt="Profile" />;
};
export default Example;
