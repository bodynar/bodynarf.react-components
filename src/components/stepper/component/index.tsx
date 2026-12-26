import { type FC, useMemo } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, getClickableElementProps, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import Icon from "../../icon";
import type { StepperProps, StepStatus } from "../types";

// Steps contain nested blocks, so clickable ones use button semantics on a div.
const clickableStepProps = getClickableElementProps<HTMLDivElement>();

/** Get step status based on current step */
const getStepStatus = (currentIndex: number, stepIndex: number): StepStatus => {
    if (stepIndex < currentIndex) {
        return "completed";
    }

    if (stepIndex === currentIndex) {
        return "current";
    }

    return "upcoming";
};

/**
 * Stepper component for displaying step-by-step progress.
 * A clickable step is reached by Tab and activated by Enter / Space like by a click
 */
const Stepper: FC<StepperProps> = ({
    steps,
    currentStep,
    size = ElementSize.Normal,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Primary,
    style,
    vertical = false,
    showNumbers = true,
    clickable = false,
    showConnectors = true,
    animated = false,
    showArrows = false,
    variant = "default",
    onStepClick,

    className,
    title,
    data
}) => {
    const containerClassName = useMemo(
        () =>
            getClassName([
                "bbr-stepper",
                className,
                getSizeClassName(size, ElementSize.Normal),
                getElementColorClassName(style ?? color),
                vertical ? "is-vertical" : "",
                showConnectors === true || showArrows === true ? "has-connectors" : "",
                animated ? "is-animated" : "",
                variant === "panel" ? "bbr-stepper--panel" : ""
            ]),
        [className, size, style, color, vertical, showConnectors, animated, showArrows, variant]
    );

    const currentIndex = steps.findIndex((step) => step.id === currentStep);
    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            className={containerClassName}
        >
            {steps.map((step, index) => {
                const status = getStepStatus(currentIndex, index);
                // Without `onStepClick` a step cannot act: it keeps no place in the Tab order
                const isClickable = clickable && step.clickable !== false && !isNullish(onStepClick);

                const action = isClickable ? clickableStepProps : undefined;
                const stepClassName = getClassName(["bbr-stepper-step", `is-${status}`, isClickable ? "is-clickable" : ""]);

                return (
                    <div
                        key={step.id}

                        role={action?.role}
                        tabIndex={action?.tabIndex}
                        onKeyDown={action?.onKeyDown}

                        className={stepClassName}
                        aria-current={status === "current" ? "step" : undefined}
                        onClick={isClickable ? () => onStepClick(step, index) : undefined}
                    >
                        <div className="bbr-stepper-marker">
                            {status === "completed" && !showNumbers ? (
                                <span className="bbr-stepper-icon">
                                    <Icon name="check" />
                                </span>
                            ) : step.icon && !showNumbers ? (
                                <span className="bbr-stepper-icon">
                                    <Icon name={step.icon} />
                                </span>
                            ) : showNumbers ? (
                                <span className="bbr-stepper-number">{index + 1}</span>
                            ) : null}
                        </div>
                        <div className="bbr-stepper-content">
                            <div className="bbr-stepper-title">{step.title}</div>
                            {step.description !== undefined && step.description !== "" && (
                                <div className="bbr-stepper-description">{step.description}</div>
                            )}
                        </div>
                        {index < steps.length - 1 && (
                            <div
                                className={getClassName([
                                    "bbr-stepper-connector",
                                    status === "completed" ? "is-completed" : "",
                                    showArrows === true ? "has-arrow" : "",
                                    showConnectors !== true && showArrows !== true ? "is-hidden" : ""
                                ])}
                            />
                        )}
                    </div>
                );
            })}
        </div>
    );
};

export default Stepper;

// TODO: a column of flag steps (`vertical` with `variant="panel"`) is not supported in this version: the panel has no look of its own in a column, and the props forbid the combination. Left out by the decision of the owner
