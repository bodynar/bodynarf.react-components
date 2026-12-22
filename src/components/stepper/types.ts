import type { BaseElementProps, ElementColor, SizableElement, StylableElement } from "@bbr/types";

/** Single step item */
export interface StepItem {
    /** Unique step identifier */
    id: string;

    /** Step title/label */
    title: string;

    /** Optional step description */
    description?: string;

    /**
     * Bootstrap icon name (without `bi-` prefix).
     * Shown only with `showNumbers` set as `false`; a completed step shows the check icon instead
     */
    icon?: string;

    /**
     * Is step clickable (can navigate to this step).
     * Works only with `clickable` of the component: the current and the upcoming steps are clickable too, unless this is `false`
     */
    clickable?: boolean;
}

/** Step status */
export type StepStatus = "completed" | "current" | "upcoming";

/** Props that work in both variants */
type StepperBaseProps = BaseElementProps &
    SizableElement &
    StylableElement & {
        /** Array of steps to display */
        steps: Array<StepItem>;

        /** Currently active step id */
        currentStep: string;

        /**
         * Component color for completed/active steps
         * @deprecated [Will be removed in v1.18] Since v1.16 — use `style` prop instead.
         */
        color?: ElementColor;

        /**
         * Show step numbers in the markers.
         * Step icons are shown only with `false`
         * @default true
         */
        showNumbers?: boolean;

        /**
         * Make the steps clickable: every step with `clickable !== false`, the current and the upcoming ones included,
         * is reached by Tab and activated by a click or by Enter / Space. Calls `onStepClick`
         * @default false
         */
        clickable?: boolean;

        /**
         * Show connector lines between steps.
         * @default true
         */
        showConnectors?: boolean;

        /**
         * Use animated connectors for completed steps.
         * Has no effect with `variant` set as `panel`: the panel steps have no connectors
         * @default false
         */
        animated?: boolean;

        /**
         * Show arrow connectors (line with arrowhead) between steps.
         * When enabled, replaces regular connectors with arrow-style connectors.
         * Has no effect with `variant` set as `panel`: the panel steps have no connectors
         * @default false
         */
        showArrows?: boolean;

        /**
         * Step activation handler.
         * Receives the activated step and its index: by a click or by Enter / Space on the focused step.
         * Called only with `clickable` enabled
         */
        onStepClick?: (step: StepItem, index: number) => void;
    };

/** Props of the stepper of the `default` variant */
export type StepperDefaultProps = StepperBaseProps & {
    /**
     * Display variant.
     * - `default` — circles connected by lines.
     * - `panel` — attached chevron/flag steps pointing to the right, in a row
     * @default "default"
     */
    variant?: "default";

    /**
     * Display stepper vertically: a column of steps with the connectors going down.
     * Is not supported together with `variant="panel"` in this version: the steps of the panel stand in a row
     * @default false
     */
    vertical?: boolean;
};

/** Props of the stepper of the `panel` variant */
export type StepperPanelProps = StepperBaseProps & {
    /**
     * Display variant: attached chevron/flag steps pointing to the right.
     * The steps stand in a row: `vertical` is not supported with this variant in this version
     */
    variant: "panel";

    /** Always `undefined`: the steps of the panel stand in a row */
    vertical?: never;
};

/**
 * Props of the stepper whose `variant` is chosen at runtime:
 * `vertical` is not allowed here, it is supported by the `default` variant alone
 */
export type StepperAnyVariantProps = StepperBaseProps & {
    /**
     * Display variant.
     * - `default` — circles connected by lines.
     * - `panel` — attached chevron/flag steps pointing to the right, in a row
     * @default "default"
     */
    variant: "default" | "panel";

    /** Always `undefined`: the steps of the panel stand in a row */
    vertical?: never;
};

/**
 * Stepper component props.
 * `vertical` is not supported together with `variant="panel"` in this version: the steps of the panel stand in a row
 */
export type StepperProps = StepperDefaultProps | StepperPanelProps | StepperAnyVariantProps;
