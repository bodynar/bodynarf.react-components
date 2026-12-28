import { AvatarGroup } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <AvatarGroup
            maxVisible={Math.max(1, +values.maxVisible)}
            items={["AL", "BL", "CD"].map((initials) => ({ initials, alt: initials }))}
        />
    );
};
export default Example;
