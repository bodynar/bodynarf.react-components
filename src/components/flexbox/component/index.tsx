import type { CSSProperties, FC } from "react";

import { getClassName } from "@bodynarf/utils";
import { getSizeValue, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { FlexboxProps } from "../types";

/** Flexbox container: the items are laid out in a row or in a column with a gap between them */
const Flexbox: FC<FlexboxProps> = ({
    children,

    align,
    columnGap,
    direction,
    gap,
    justify,
    rowGap,
    wrap,

    className,
    title,
    data
}) => {
    const elClassName = getClassName(["bbr-flexbox", className]);

    const elStyle = {
        "--bbr-flexbox-align": align,
        "--bbr-flexbox-column-gap": getSizeValue(columnGap),
        "--bbr-flexbox-direction": direction,
        "--bbr-flexbox-gap": getSizeValue(gap),
        "--bbr-flexbox-justify": justify,
        "--bbr-flexbox-row-gap": getSizeValue(rowGap),
        "--bbr-flexbox-wrap": wrap
    } as CSSProperties;

    return (
        <div
            {...mapDataAttributes(data)}

            title={title}
            style={elStyle}
            className={elClassName}
        >
            {children}
        </div>
    );
};

export default Flexbox;
