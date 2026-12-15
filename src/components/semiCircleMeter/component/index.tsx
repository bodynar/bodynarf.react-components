import { CSSProperties, FC } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { useStableId } from "@bbr/hooks";
import { ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import { CIRCUMFERENCE, CENTER, DEFAULT_STROKE_WIDTH, RADIUS, clamp, formatMeterValue, getMeterRatio } from "@bbr/components/circularMeter/arc";

import "../../../styles/tokens.scss";
import "../../circularMeter/component/style.scss";
import "./style.scss";

import { SemiCircleMeterFillDirection, SemiCircleMeterOrientation, SemiCircleMeterProps } from "..";

/** Length of the half of the circle the meter shows */
const ARC_LENGTH = CIRCUMFERENCE / 2;

/** Distance from the baseline to the middle of the value: the text (18 units tall) ends 3 units above the baseline */
const VALUE_OFFSET = 12;

/**
 * Transform of the circles that makes the fill start from the end set by `fillDirection`.
 * The circle is drawn from its right end clockwise, the dash lights the path from its start, and the
 * center of the circle lies on the baseline. The arch (`up`) shows the second half of the path, the bowl
 * (`down`) the first one. A flip over the baseline or a half-turn makes the other half of the path the
 * visible one; a mirror keeps the half in place and swaps the ends of the arc
 */
const ARC_TRANSFORMS: Record<SemiCircleMeterOrientation, Record<SemiCircleMeterFillDirection, string | undefined>> = {
    up: {
        // A half-turn makes the first half of the path the arch; its start lands on the left end
        "left-to-right": `rotate(180 ${CENTER} ${CENTER})`,

        // The flip does the same and keeps the start on the right end
        "right-to-left": `scale(1 -1) translate(0 -${CENTER * 2})`,
    },
    down: {
        // The mirror keeps the first half of the path in place and moves its start to the left end
        "left-to-right": `scale(-1 1) translate(-${CENTER * 2} 0)`,

        // The bowl is the first half of the path as it is drawn: from the right end
        "right-to-left": undefined,
    },
};

/** SemiCircleMeter — the half of the CircularMeter ring with the caption outside the SVG */
const SemiCircleMeter: FC<SemiCircleMeterProps> = ({
    value,
    min = 0,
    max = 100,
    step = 1,
    orientation = "up",
    fillDirection = "left-to-right",
    size = ElementSize.Normal,
    style,
    trackColor,
    strokeWidth = DEFAULT_STROKE_WIDTH,
    label,
    valueTemplate,

    className, title, data,
}) => {
    const labelId = useStableId();

    const isDown = orientation === "down";

    // The center of the circle lies on the baseline: the bottom edge of the arch, the top edge of the bowl
    const centerY = isDown ? 0 : CENTER;
    const arcTransform = ARC_TRANSFORMS[orientation][fillDirection];
    const ratio = getMeterRatio(value, min, max);
    // The arc is cut at the edges of the range: assistive technology gets the value it shows
    const ariaValue = clamp(value, min, max);
    const dashOffset = ARC_LENGTH * (1 - ratio);
    // The round cap of an empty arc would leave a dot at its start
    const arcLineCap = ratio > 0 ? "round" : "butt";

    const valueY = isDown ? VALUE_OFFSET : CENTER - VALUE_OFFSET;

    const elClassName = getClassName([
        "bbr-semi-circle-meter",
        `bbr-semi-circle-meter--${orientation}`,
        className,
    ]);
    // The SVG keeps the classes of the ring: its size, its color modifier, the track, the arc and the value
    const svgClassName = getClassName([
        "bbr-circular-meter",
        "bbr-semi-circle-meter__svg",
        getSizeClassName(size, ElementSize.Normal),
        isNotNullish(style) ? getElementColorClassName(style) : "",
    ]);
    const dataAttributes = mapDataAttributes(data);
    const trackStyle: CSSProperties | undefined = isNotNullish(trackColor) ? { stroke: trackColor } : undefined;

    return (
        <div
            {...dataAttributes}

            title={title}
            role="progressbar"
            aria-valuemin={min}
            aria-valuemax={max}
            className={elClassName}
            aria-valuenow={ariaValue}
            aria-labelledby={label ? labelId : undefined}
        >
            <svg
                aria-hidden="true"
                viewBox="0 0 100 50"
                className={svgClassName}
            >
                <circle
                    r={RADIUS}
                    cx={CENTER}
                    fill="none"
                    cy={centerY}

                    style={trackStyle}
                    transform={arcTransform}
                    strokeWidth={strokeWidth}
                    className="bbr-circular-meter__track"
                />
                <circle
                    r={RADIUS}
                    cx={CENTER}
                    fill="none"
                    cy={centerY}

                    transform={arcTransform}
                    strokeWidth={strokeWidth}
                    strokeLinecap={arcLineCap}
                    strokeDasharray={ARC_LENGTH}
                    strokeDashoffset={dashOffset}
                    className="bbr-circular-meter__arc"
                />
                <text
                    x={CENTER}
                    y={valueY}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="bbr-circular-meter__value"
                >
                    {formatMeterValue(value, valueTemplate, step)}
                </text>
            </svg>

            {label
                ? (
                    <span
                        id={labelId}
                        className="bbr-semi-circle-meter__label"
                    >
                        {label}
                    </span>
                )
                : null}
        </div>
    );
};

export default SemiCircleMeter;
