import { FC } from "react";

import { getClassName } from "@bodynarf/utils";
import { mapDataAttributes } from "@bbr/utils";

import "./style.scss";

import { CenterProps } from "..";

/** Centers its content along the specified axis using absolute positioning. Has no intrinsic size — sized by content */
const Center: FC<CenterProps> = ({
    axis = "both",
    children,

    className, title, data,
}) => (
    <div
        {...mapDataAttributes(data)}

        title={title}
        className={getClassName([
            "bbr-center",
            `bbr-center--${axis}`,
            className,
        ])}

    >
        {children}
    </div>
);

export default Center;
