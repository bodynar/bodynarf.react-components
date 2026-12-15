import { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { ProgressProps } from "../types";

/** Progress/Loader component */
const Progress: FC<ProgressProps> = ({
    value,
    min = 0,
    max = 100,
    size = ElementSize.Normal,
    color = ElementColor.Primary,
    style,
    showValue = true,
    indeterminate = false,
    loadingText = "Loading...",
    animated = true,

    className, title, data,
}) => {
    if (indeterminate) {
        const elClassName = getClassName([
            "bbr-progress",
            "bbr-progress--indeterminate",
            className,
            getElementColorClassName(style ?? color),
            getSizeClassName(size),
        ]);

        const dataAttributes = mapDataAttributes(data);

        // The visible text is the only name of the bar
        const indeterminateLabel = showValue ? loadingText : undefined;

        return (
            <div>
                <div
                    {...dataAttributes}

                    title={title}
                    aria-busy="true"
                    role="progressbar"
                    aria-valuemin={min}
                    aria-valuemax={max}
                    className={elClassName}
                    aria-label={indeterminateLabel}
                />
                {!!showValue && (
                    <div className="bbr-progress-value">
                        {loadingText}
                    </div>
                )}
            </div>
        );
    }

    const clampedValue = isNullish(value) ? 0 : Math.min(max, Math.max(min, value));

    // A range without room (`max` not greater than `min`) is either reached or not
    const ratio = max > min
        ? (clampedValue - min) / (max - min)
        : Number((value ?? 0) >= max);

    const displayValue = Math.round(ratio * 100);

    // The native bar cannot show a share with a non-positive `max`: such a range is stretched to 1
    const nativeMax = max > 0 ? max : 1;
    const progressValue = ratio * nativeMax;

    const elClassName = getClassName([
        "bbr-progress",
        animated ? "bbr-progress--animated" : "",
        getElementColorClassName(style ?? color),
        getSizeClassName(size),
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div>
            {animated ? (
                <div
                    {...dataAttributes}

                    title={title}
                    data-min={min}
                    data-max={max}
                    role="progressbar"
                    aria-valuemin={min}
                    aria-valuemax={max}
                    className={elClassName}
                    data-value={progressValue}
                    aria-valuenow={clampedValue}
                >
                    <div
                        className="bbr-progress-fill"
                        style={{
                            width: `${ratio * 100}%`
                        }}
                    />
                </div>
            ) : (
                <progress
                    {...dataAttributes}

                    title={title}
                    data-min={min}
                    max={nativeMax}
                    aria-valuemin={min}
                    aria-valuemax={max}
                    value={progressValue}
                    className={elClassName}
                    aria-valuenow={clampedValue}
                />
            )}
            {!!showValue && (
                <div className="bbr-progress-value">
                    {displayValue}
                    %
                </div>
            )}
        </div>
    );
};

export default Progress;
