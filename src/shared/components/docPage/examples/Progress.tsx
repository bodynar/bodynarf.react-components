import { Progress, ElementColor } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const { value, style, ...flags } = values;
    return (
        <div style={{ width: "100%" }}>
            <Progress {...flags} title="Progress" value={Number(value)} style={style as ElementColor} />
        </div>
    );
};
export default Example;
