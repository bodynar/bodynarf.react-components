import type {
    BaseInputElementProps,
    BaseNullableInputElementProps,
    BlurableElement,
    ElementWithAddons,
    KeyboardElement,
    TextFieldElement
} from "@bbr/types";
import type { CalendarProps } from "../../calendar";

/** DateInput component props */
export type DateInputProps = Omit<BaseNullableInputElementProps<Date>, "placeholder"> &
    BlurableElement &
    KeyboardElement &
    TextFieldElement & {
        /**
         * Date of the field kept by the parent. When the prop is passed, even as `undefined`,
         * the field is controlled: the shown date follows it and changes only when it does;
         * edits are reported through `onValueChange`.
         * Without the prop the date is kept inside the field from `defaultValue`
         */
        value?: Date;

        /**
         * Date format pattern built of the `dd`, `MM` and `yyyy` tokens
         * separated by a single character, like `dd.MM.yyyy` or `MM/dd/yyyy`.
         * A pattern with another token (`DD`, `YYYY`) works as `dd.MM.yyyy` and warns in development
         * @default "dd.MM.yyyy"
         */
        format?: string;

        /**
         * Locale for calendar.
         * @default "en-US"
         */
        locale?: string;

        /**
         * Minimum selectable date. The day of this date is selectable too, as in the calendar;
         * a typed date before it is not accepted and is replaced on blur
         */
        minDate?: Date;

        /**
         * Maximum selectable date. The day of this date is selectable too, as in the calendar;
         * a typed date after it is not accepted and is replaced on blur
         */
        maxDate?: Date;

        /** Calendar appearance configuration */
        calendarConfig?: Omit<
            CalendarProps,
            | "value"
            | "onChange"
            | "minDate"
            | "maxDate"
            | "locale"
            | "size"
            | "style"
            | "rangeStart"
            | "rangeEnd"
            | "hoverDate"
            | "onDayHover"
            | "className"
            | "title"
            | "data"
        >;

        /** Label configuration. When provided, input is wrapped with a label */
        label?: BaseInputElementProps<unknown>["label"];
    } & ElementWithAddons;

/**
 * Parsed date format descriptor.
 * Used internally for masking and validation.
 */
export type DateFormatDescriptor = {
    /** Separator character (e.g. ".", "/", "-") */
    separator: string;

    /** Ordered parts of the format */
    parts: Array<DateFormatPart>;
};

/** Single part of a date format */
export type DateFormatPart = {
    /** Type of the part */
    type: "day" | "month" | "year";

    /** Length of the part (2 or 4) */
    length: number;

    /** Start index in the formatted string */
    start: number;

    /** End index in the formatted string (exclusive) */
    end: number;
};
