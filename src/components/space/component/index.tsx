import { CSSProperties, FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeValue, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { SpaceProps, SpaceSize } from "..";

/** The named sizes: each one is its own `--bbr-space-<name>` token */
const NAMED_SIZES: Array<string> = Object.values(ElementSize);

/** CSS value of the `h` / `w` prop: a named size refers to its token, a number is pixels */
const toCssSize = (size: SpaceSize | undefined): string | undefined => {
    if (isNullish(size)) {
        return undefined;
    }

    return typeof size === "string" && NAMED_SIZES.includes(size)
        ? `var(--bbr-space-${size})`
        : getSizeValue(size, "px");
};

/** Empty block that pushes the neighbouring elements apart with its own size */
const Space: FC<SpaceProps> = ({
    h, w,

    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-space",
        className,
    ]);

    const elStyle = {
        "--bbr-space-height": toCssSize(h),
        "--bbr-space-width": toCssSize(w),
    } as CSSProperties;

    return (
        <div
            {...mapDataAttributes(data)}

            title={title}
            style={elStyle}
            className={elClassName}
        />
    );
};

export default Space;
