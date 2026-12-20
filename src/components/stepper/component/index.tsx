import { type FC, type HTMLAttributes, useCallback, useMemo } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, getClickableElementProps, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import Icon from "../../icon";
import type { StepItem, StepperProps, StepStatus } from "../types";

/** Get step status based on current step */
const getStepStatus = (steps: Array<StepItem>, currentStepId: string, stepId: string): StepStatus => {
    const currentIndex = steps.findIndex((s) => s.id === currentStepId);
    const stepIndex = steps.findIndex((s) => s.id === stepId);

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

    const handleStepClick = useCallback(
        (step: StepItem, index: number) => {
            if (!clickable || isNullish(onStepClick)) {
                return;
            }

            const isStepClickable = step.clickable !== false;

            if (isStepClickable) {
                onStepClick(step, index);
            }
        },
        [clickable, onStepClick]
    );

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            className={containerClassName}
        >
            {steps.map((step, index) => {
                const status = getStepStatus(steps, currentStep, step.id);
                // Without `onStepClick` a step cannot act: it keeps no place in the Tab order
                const isClickable = clickable && step.clickable !== false && !isNullish(onStepClick);

                const stepClassName = getClassName(["bbr-stepper-step", `is-${status}`, isClickable ? "is-clickable" : ""]);

                // A step is a block with nested blocks, so it cannot be a `<button>`
                const { role, tabIndex, onKeyDown }: HTMLAttributes<HTMLDivElement> = isClickable
                    ? getClickableElementProps<HTMLDivElement>()
                    : {};

                return (
                    <div
                        key={step.id}

                        role={role}
                        tabIndex={tabIndex}
                        onKeyDown={onKeyDown}

                        className={stepClassName}
                        onClick={() => handleStepClick(step, index)}
                        aria-current={status === "current" ? "step" : undefined}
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
