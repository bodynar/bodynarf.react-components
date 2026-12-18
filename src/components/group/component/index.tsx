import { Children, type CSSProperties, type FC } from "react";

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
    const elClassName = getClassName(["bbr-group", grow ? "bbr-group--grow" : "", reverse ? "bbr-group--reverse" : "", className]);

    // The share of an item is the width of the row divided by the number of items.
    // Children that render nothing are not items
    const childCount = grow && preventGrowOverflow ? Children.toArray(children).length : 0;

    const elStyle = {
        "--bbr-group-align": align,
        "--bbr-group-justify": justify,
        "--bbr-group-wrap": wrap,
        "--bbr-group-gap": getSizeValue(gap),
        "--bbr-group-child-width":
            childCount > 0
                ? `calc(100% / ${childCount} - (var(--bbr-group-gap, 1rem) - var(--bbr-group-gap, 1rem) / ${childCount}))`
                : undefined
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
