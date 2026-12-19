import { type CSSProperties, type FC } from "react";

import { getClassName } from "@bodynarf/utils";
import { getSizeValue, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { GroupProps } from "../types";

/** Flexbox container that lays out its children out in a row with a gap between them */
const Group: FC<GroupProps> = ({
    children,

    grow = false,
    preventGrowOverflow = true,
    reverse = false,
    align,
    gap,
    justify,
    wrap,

    className,
    title,
    data
}) => {
    const elClassName = getClassName([
        "bbr-group",
        grow ? "bbr-group--grow" : "",
        grow && preventGrowOverflow ? "bbr-group--limited" : "",
        reverse ? "bbr-group--reverse" : "",
        className
    ]);

    const elStyle = {
        "--bbr-group-align": align,
        "--bbr-group-justify": justify,
        "--bbr-group-wrap": wrap,
        "--bbr-group-gap": getSizeValue(gap)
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

export default Group;
