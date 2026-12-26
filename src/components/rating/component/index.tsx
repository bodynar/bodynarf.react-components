import { type FC, type KeyboardEvent, useCallback, useState } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { RatingProps } from "../types";

/**
 * Star rating component.
 * The stars are a mouse target only: from the keyboard the value changes by the arrows, Home and End on the focused component
 */
const Rating: FC<RatingProps> = ({
    value: rawValue = 0,
    max: rawMax = 5,
    size = ElementSize.Normal,
    readonly = false,
    clearable = true,
    allowHalf = false,
    onChange,

    className,
    title,
    data
}) => {
    // Use the same bounds for the rendered stars, the slider and keyboard changes.
    // Each star adds interactive DOM nodes. Treat excessive counts like any other invalid maximum.
    const max = rawMax >= 1 && rawMax < 1001 ? Math.floor(rawMax) : 5;
    const step = allowHalf ? 0.5 : 1;
    const bounded = Number.isFinite(rawValue) ? Math.min(max, Math.max(0, rawValue)) : 0;
    const value = Math.floor(bounded / step) * step;

    // Without `onChange` the value cannot change: the rating is shown as is, with no hover and no focus
    const isInteractive = !readonly && !isNullish(onChange);

    const [hovered, setHovered] = useState<number | undefined>(undefined);

    const handleStarClick = useCallback(
        (starValue: number) => {
            if (!isInteractive) {
                return;
            }

            // The stars show the value from now on: a pointer that sends no `mouseleave` (a finger)
            // would keep the clicked stars lit
            setHovered(undefined);

            if (clearable && starValue === value) {
                onChange(0);
            } else {
                onChange(starValue);
            }
        },
        [isInteractive, clearable, value, onChange]
    );

    const handleKeyDown = useCallback(
        (event: KeyboardEvent<HTMLDivElement>) => {
            if (!isInteractive || event.altKey || event.ctrlKey || event.metaKey) {
                return;
            }

            let nextValue: number;

            switch (event.key) {
                case "ArrowUp":
                case "ArrowRight":
                    nextValue = Math.min(max, value + step);
                    break;
                case "ArrowDown":
                case "ArrowLeft":
                    nextValue = Math.max(0, value - step);
                    break;
                case "Home":
                    nextValue = 0;
                    break;
                case "End":
                    nextValue = max;
                    break;
                default:
                    return;
            }

            event.preventDefault();
            setHovered(undefined);

            // A key that keeps the value — an arrow beyond the edge, Home at zero, End at the maximum — reports nothing
            if (nextValue !== value) {
                onChange(nextValue);
            }
        },
        [isInteractive, onChange, step, max, value]
    );

    const handleMouseEnter = useCallback(
        (starValue: number) => {
            if (isInteractive) {
                setHovered(starValue);
            }
        },
        [isInteractive]
    );

    const handleMouseLeave = useCallback(() => {
        setHovered(undefined);
    }, []);

    if (hovered !== undefined && (!isInteractive || hovered > max || (!allowHalf && !Number.isInteger(hovered)))) {
        setHovered(undefined);
    }

    const displayValue = hovered ?? value;

    const dataAttributes = mapDataAttributes(data);

    const wrapperClassName = getClassName(["bbr-rating", getSizeClassName(size), isInteractive ? "" : "bbr-rating--readonly", className]);

    const stars = Array.from({ length: max }, (_, i) => {
        const starNumber = i + 1;
        const halfNumber = i + 0.5;

        // Determine fill state
        const isFull = displayValue >= starNumber;
        const isHalf = allowHalf && !isFull && displayValue >= halfNumber;

        return (
            <span
                key={starNumber}

                aria-hidden="true"
                onMouseLeave={handleMouseLeave}
                className="bbr-rating__star-wrap"
            >
                {allowHalf ? (
                    // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- a mouse target only: the keyboard changes the value on the rating itself
                    <span
                        className="bbr-rating__half-trigger"
                        onClick={() => handleStarClick(halfNumber)}
                        onMouseEnter={() => handleMouseEnter(halfNumber)}
                    />
                ) : null}
                {/* eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- a mouse target only: the keyboard changes the value on the rating itself */}
                <i
                    onClick={() => handleStarClick(starNumber)}
                    onMouseEnter={() => handleMouseEnter(starNumber)}
                    className={getClassName([
                        "bbr-rating__star",
                        "bi",
                        isFull
                            ? "bi-star-fill bbr-rating__star--full"
                            : isHalf
                              ? "bi-star-half bbr-rating__star--half"
                              : "bi-star bbr-rating__star--empty"
                    ])}
                />
            </span>
        );
    });

    return (
        <div
            {...dataAttributes}

            role="slider"
            title={title}
            aria-valuemin={0}
            aria-valuemax={max}
            aria-valuenow={value}
            className={wrapperClassName}
            aria-readonly={!isInteractive}
            aria-valuetext={`${value} / ${max}`}
            aria-label={title?.trim() || "Rating"}
            tabIndex={isInteractive ? 0 : undefined}
            onKeyDown={isInteractive ? handleKeyDown : undefined}
            onPointerLeave={isInteractive ? handleMouseLeave : undefined}
        >
            {stars}
        </div>
    );
};

export default Rating;
