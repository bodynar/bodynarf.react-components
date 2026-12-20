import { type CSSProperties, type FC, type KeyboardEvent, type PointerEvent, useCallback, useMemo, useRef } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { useStableId } from "@bbr/hooks";
import { ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import {
    CENTER,
    CIRCUMFERENCE,
    DEFAULT_START_ANGLE,
    DEFAULT_STROKE_WIDTH,
    DEFAULT_TRANSITION_DURATION,
    RADIUS,
    clamp,
    formatMeterValue,
    getMeterRatio,
    snapMeterValue
} from "../arc";

import "../../../styles/tokens.scss";
import "./style.scss";

import CircularMeterSections from "../components/sections";

import type { CircularMeterProps } from "../types";

/** CircularMeter — SVG progress ring with an optional interactive mode. */
const CircularMeter: FC<CircularMeterProps> = ({
    value,
    min = 0,
    max = 100,
    step = 1,
    size = ElementSize.Normal,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color,
    style,
    trackColor,
    strokeWidth = DEFAULT_STROKE_WIDTH,
    label,
    valueTemplate,
    readonly = true,
    sections,
    sectionGap = 0,
    startAngle = DEFAULT_START_ANGLE,
    transitionDuration = DEFAULT_TRANSITION_DURATION,
    onChange,

    className,
    title,
    data
}) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const draggingRef = useRef(false);
    const labelId = useStableId();

    const pct = useMemo(() => getMeterRatio(value, min, max), [value, min, max]);

    const updateFromPointer = useCallback(
        (event: PointerEvent<SVGSVGElement>) => {
            const svg = svgRef.current;

            if (isNullish(svg) || isNullish(onChange)) {
                return;
            }

            const rect = svg.getBoundingClientRect();
            const dx = event.clientX - (rect.left + rect.width / 2);
            const dy = event.clientY - (rect.top + rect.height / 2);

            // Angle measured clockwise from 12 o'clock (top): atan2(dx, -dy)
            let angle = (Math.atan2(dx, -dy) * 180) / Math.PI;

            if (angle < 0) {
                angle += 360;
            }

            const ratio = angle / 360;
            const range = max - min;

            onChange(snapMeterValue(min + ratio * range, min, max, step));
        },
        [onChange, min, max, step]
    );

    const onPointerDown = useCallback(
        (event: PointerEvent<SVGSVGElement>) => {
            // The drag is the left button alone
            if (readonly || isNullish(onChange) || event.button !== 0) {
                return;
            }

            draggingRef.current = true;
            event.currentTarget.setPointerCapture(event.pointerId);
            updateFromPointer(event);
        },
        [readonly, onChange, updateFromPointer]
    );

    const onPointerMove = useCallback(
        (event: PointerEvent<SVGSVGElement>) => {
            if (!draggingRef.current) {
                return;
            }

            updateFromPointer(event);
        },
        [updateFromPointer]
    );

    const stopDrag = useCallback(() => {
        draggingRef.current = false;
    }, []);

    const onKeyDown = useCallback(
        (event: KeyboardEvent<SVGSVGElement>) => {
            if (readonly || isNullish(onChange)) {
                return;
            }

            // The edges of the range are reported as they are: the step grid may not reach `max`
            const isEdge = event.key === "Home" || event.key === "End";

            let next = value;

            if (event.key === "ArrowUp" || event.key === "ArrowRight") {
                next = value + step;
            } else if (event.key === "ArrowDown" || event.key === "ArrowLeft") {
                next = value - step;
            } else if (event.key === "Home") {
                next = min;
            } else if (event.key === "End") {
                next = max;
            } else {
                return;
            }

            event.preventDefault();
            onChange(isEdge ? next : snapMeterValue(next, min, max, step));
        },
        [readonly, onChange, value, step, min, max]
    );

    const interactive = !readonly && isNotNullish(onChange);

    // Only an interactive meter is a slider; a read-only one is a progress bar
    const meterRole = interactive ? "slider" : "progressbar";

    // The interactive arc is always filled from the top and keeps the whole ring to itself
    const visibleSections = readonly ? sections : undefined;

    const containerClassName = getClassName([
        "bbr-circular-meter",
        getSizeClassName(size, ElementSize.Normal),
        getElementColorClassName(style ?? color),
        interactive ? "is-editable" : "",
        className
    ]);

    const dataAttributes = mapDataAttributes(data);
    const rootStyle = { "--bbr-meter-transition": `${transitionDuration}ms` } as CSSProperties;
    const trackStyle: CSSProperties | undefined = isNotNullish(trackColor) ? { stroke: trackColor } : undefined;
    const dashOffset = CIRCUMFERENCE * (1 - pct);

    // The arc is cut at the edges of the range: assistive technology gets the value it shows
    const shown = clamp(value, min, max);

    return (
        <svg
            {...dataAttributes}

            ref={svgRef}
            role={meterRole}
            style={rootStyle}
            aria-valuemin={min}
            aria-valuemax={max}
            viewBox="0 0 100 100"
            aria-valuenow={shown}
            onKeyDown={onKeyDown}
            onPointerUp={stopDrag}
            onPointerCancel={stopDrag}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            className={containerClassName}
            onLostPointerCapture={stopDrag}
            tabIndex={interactive ? 0 : undefined}
            aria-labelledby={label ? labelId : undefined}
        >
            {title ? <title>{title}</title> : null}
            <circle
                r={RADIUS}
                cx={CENTER}
                cy={CENTER}
                fill="none"
                style={trackStyle}
                strokeWidth={strokeWidth}
                className="bbr-circular-meter__track"
            />
            {visibleSections ? (
                <CircularMeterSections
                    min={min}
                    max={max}
                    sectionGap={sectionGap}
                    startAngle={startAngle}
                    strokeWidth={strokeWidth}
                    sections={visibleSections}
                />
            ) : (
                <circle
                    r={RADIUS}
                    cx={CENTER}
                    cy={CENTER}
                    fill="none"
                    strokeLinecap="round"
                    strokeWidth={strokeWidth}
                    strokeDashoffset={dashOffset}
                    strokeDasharray={CIRCUMFERENCE}
                    className="bbr-circular-meter__arc"
                    transform={`rotate(${interactive ? DEFAULT_START_ANGLE : startAngle} ${CENTER} ${CENTER})`}
                />
            )}
            <text x={CENTER} y={CENTER} textAnchor="middle" dominantBaseline="central" className="bbr-circular-meter__value">
                {formatMeterValue(value, valueTemplate, step)}
            </text>
            {label ? (
                <text
                    x={CENTER}
                    id={labelId}
                    y={CENTER + 16}
                    textAnchor="middle"
                    dominantBaseline="central"
                    className="bbr-circular-meter__label"
                >
                    {label}
                </text>
            ) : null}
        </svg>
    );
};

export default CircularMeter;
