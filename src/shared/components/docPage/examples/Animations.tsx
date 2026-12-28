import "@bodynarf/react.components/animations.scss";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <span className={String(values.animation)}>Preview</span>;
};
export default Example;
