import { CSSProperties, FC } from "react";

import { getClassName } from "@bodynarf/utils";
import { getSizeValue, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { StackProps } from "..";

/** Flexbox container that lays out its children out in a column with a gap between them */
const Stack: FC<StackProps> = ({
    children,

    reverse = false,
    align, gap, justify,

    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-stack",
        reverse ? "bbr-stack--reverse" : "",
        className,
    ]);

    const elStyle = {
        "--bbr-stack-align": align,
        "--bbr-stack-justify": justify,
        "--bbr-stack-gap": getSizeValue(gap),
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

export default Stack;
