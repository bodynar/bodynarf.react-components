import type { CSSProperties, FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { DataListProps } from "../types";

/** List of «label — value» pairs */
const DataList: FC<DataListProps> = ({
    children,

    orientation = "horizontal",
    withDivider = false,
    reverse = false,
    gap = "1em",
    labelWidth = "6rem",
    size,

    className,
    title,
    data
}) => {
    const elClassName = getClassName([
        "bbr-data-list",
        "content",
        getSizeClassName(size),
        `bbr-data-list--${orientation}`,
        withDivider ? "bbr-data-list--with-divider" : "",
        reverse ? "bbr-data-list--reverse" : "",
        className
    ]);

    const elStyle = {
        "--bbr-data-list-gap": typeof gap === "number" ? `${gap}px` : gap,
        "--bbr-data-list-label-width": typeof labelWidth === "number" ? `${labelWidth}px` : labelWidth
    } as CSSProperties;

    return (
        <dl
            {...mapDataAttributes(data)}

            title={title}
            style={elStyle}
            className={elClassName}
        >
            {children}
        </dl>
    );
};

export default DataList;
