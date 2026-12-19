import type { BaseNotNullableInputElementProps, BlurableElement } from "@bbr/types";

/** Slider/Range component props type */
export type SliderProps = Omit<BaseNotNullableInputElementProps<number>, "readonly" | "loading" | "placeholder" | "rounded"> &
    BlurableElement & {
        /**
         * Current value. When set, the slider is controlled: the shown value
         * follows it and changes only when it changes; edits are reported via `onValueChange`.
         *
         * When omitted or `undefined` — uncontrolled mode, the value is kept
         * from `defaultValue` (or `min` when it is not set).
         * Once controlled, the slider stays controlled when this prop becomes `undefined` again
         */
        value?: number;

        /** Minimum value */
        min?: number;

        /** Maximum value */
        max?: number;

        /**
         * Step increment.
         * @default 1
         */
        step?: number;

        /**
         * Display current value as tooltip/bubble above the slider.
         * @default false
         */
        showValue?: boolean;

        /**
         * Position of the value tooltip in horizontal mode.
         * @default "top"
         */
        valuePosition?: "top" | "bottom";

        /**
         * Display min and max labels below the slider.
         * @default false
         */
        showMinMax?: boolean;

        /**
         * Fill the track from start to current value with color.
         * @default true
         */
        showProgress?: boolean;

        /**
         * Make the slider vertical instead of horizontal.
         * @default false
         */
        vertical?: boolean;

        /**
         * Height of the slider in vertical mode (in px or any CSS unit).
         * @default "200px"
         */
        verticalHeight?: string;

        /**
         * Display as circle/rounded style.
         * @default false
         */
        circle?: boolean;

        /**
         * Format the displayed value.
         * Used when `showValue` is true, and for the min and max labels when `showMinMax` is true
         * @example (value) => `${value}%`
         * @example (value) => `${value}°C`
         */
        valueFormatter?: (value: number) => string;
    };
