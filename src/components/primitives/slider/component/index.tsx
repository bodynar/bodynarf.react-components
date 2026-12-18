import { type ChangeEvent, forwardRef, useCallback, useMemo } from "react";

import { emptyFn, getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementSize, ElementColor } from "@bbr/types";
import { useControllableState, useStableId } from "@bbr/hooks";
import { getFieldAriaAttributes, getFieldHintId, getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import InternalHint from "@bbr/internalComponent/hint";
import ComponentWithLabel from "@bbr/internalComponent/componentWithLabel";

import "../../../../styles/tokens.scss";
import "./style.scss";

import type { SliderProps } from "../types";

/** Get thumb size in rem based on ElementSize */
const getThumbSize = (size: ElementSize): number => {
    switch (size) {
        case ElementSize.Small:
            return 0.75;
        case ElementSize.Medium:
            return 1.25;
        case ElementSize.Large:
            return 1.5;
        default:
            return 1; // Normal
    }
};

/** Slider/Range input component. `ref` points at the `<input>` element */
const Slider = forwardRef<HTMLInputElement, SliderProps>(
    (
        {
            onValueChange = emptyFn,
            defaultValue,
            value,
            name,
            id,
            required,
            size = ElementSize.Normal,
            style = ElementColor.Primary,
            disabled = false,
            min = 0,
            max = 100,
            step = 1,
            showValue = false,
            showMinMax = false,
            valuePosition = "top",
            vertical = false,
            circle = false,
            showProgress = true,
            verticalHeight = "200px",
            valueFormatter,
            label,
            hint,
            validationState,
            autoFocus,
            onBlur,
            onFocus,

            className,
            data,
            title
        },
        ref
    ) => {
        const elementId = useStableId(id);
        const [shownValue, setValue] = useControllableState<number>({ value, defaultValue: defaultValue ?? min, onValueChange });

        const currentValue = shownValue ?? min;

        const thumbSize = useMemo(() => getThumbSize(size), [size]);

        const progressPercent = useMemo(() => {
            if (max === min) {
                return 0;
            }
            return ((currentValue - min) / (max - min)) * 100;
        }, [currentValue, min, max]);

        const onChange = useCallback((event: ChangeEvent<HTMLInputElement>) => setValue(Number(event.target.value)), [setValue]);

        const inputName = name ?? elementId;

        const elClassName = getClassName([
            "slider",
            "bbr-slider",
            className,
            getSizeClassName(size, ElementSize.Normal),
            getElementColorClassName(style),
            showProgress ? "has-output-tooltip" : "",
            circle ? "is-circle" : "",
            vertical ? "is-vertical" : ""
        ]);

        const containerClassName = getClassName(["bbr-slider-container", vertical ? "is-vertical" : ""]);

        const dataAttributes = mapDataAttributes(data);
        const fieldAriaAttributes = getFieldAriaAttributes(elementId, { hint, validationState });

        const outputClassName = getClassName([
            "bbr-slider-output",
            getElementColorClassName(style),
            vertical ? "is-vertical" : "",
            !vertical && valuePosition === "bottom" ? "is-bottom" : ""
        ]);

        const wrapperClassName = getClassName(["bbr-slider-track-wrapper", vertical ? "is-vertical" : ""]);

        const slider = (
            <div className={containerClassName} style={vertical ? { height: verticalHeight } : undefined}>
                <div className={wrapperClassName}>
                    {showValue === true && (
                        <output
                            htmlFor={elementId}
                            className={outputClassName}
                            style={
                                vertical
                                    ? {
                                          // Calibrated so the output tracks the thumb along the track
                                          // for any track height: top = (100% - 0.9·T)·(1 - pct) - 0.4·T
                                          top: `calc(${100 - progressPercent}% - ${0.4 * thumbSize + 0.9 * thumbSize - (0.9 * thumbSize * progressPercent) / 100}rem)`
                                      }
                                    : {
                                          left: `calc(${progressPercent}% - ${1.5 - thumbSize / 2 + (thumbSize * progressPercent) / 100}rem)`,
                                          marginBottom: valuePosition === "top" ? `${(thumbSize - 1) * 0.5}rem` : undefined,
                                          marginTop: valuePosition === "bottom" ? `${0.5 - (thumbSize - 1) * 0.5}rem` : undefined
                                      }
                            }
                        >
                            {valueFormatter ? valueFormatter(currentValue) : currentValue}
                        </output>
                    )}
                    <input
                        {...dataAttributes}
                        {...fieldAriaAttributes}

                        ref={ref}
                        min={min}
                        max={max}
                        step={step}
                        type="range"
                        title={title}
                        id={elementId}
                        onBlur={onBlur}
                        name={inputName}
                        onFocus={onFocus}
                        onChange={onChange}
                        disabled={disabled}
                        required={required}
                        value={currentValue}
                        autoFocus={autoFocus}
                        className={elClassName}
                        style={{
                            ["--progress-percent" as string]: `${progressPercent}%`,
                            ...(vertical ? { height: verticalHeight } : {})
                        }}
                    />
                </div>
                {showMinMax === true && (
                    <div className="bbr-slider-labels">
                        <span className="bbr-slider-label-min">{min}</span>
                        <span className="bbr-slider-label-max">{max}</span>
                    </div>
                )}
            </div>
        );

        const content = (
            <>
                {slider}
                <InternalHint hint={hint} id={getFieldHintId(elementId)} validationState={validationState} />
            </>
        );

        if (isNotNullish(label)) {
            return (
                <ComponentWithLabel size={size} label={label} id={elementId}>
                    {content}
                </ComponentWithLabel>
            );
        }

        return content;
    }
);

Slider.displayName = "Slider";

export default Slider;
