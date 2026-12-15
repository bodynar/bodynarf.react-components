import { BaseElementProps, BaseNullableInputElementProps, ElementFloatPosition, ElementPosition } from "@bbr/types";

/** File upload component props type */
export type FileUploadProps = BaseElementProps & Pick<
    BaseNullableInputElementProps<File>,
    | "onValueChange" | "disabled"
    | "size" | "style"
    | "name"
> & {
    /** Input element placeholder */
    placeholder: string;

    /**
     * File types\extensions allowed to select via component
     * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept
     */
    accept?: string;

    /**
     * Display file name after selection
     * @default true
     */
    displayFileName?: boolean;

    /**
     * Title for clear button. The button is not rendered in a disabled component
     */
    clearSelectionTitle?: string;
} & (
    | {
        /**
         * Position of the upload file: on the left.
         * The right position is not available together with the boxed style
         */
        alignment?: Exclude<ElementFloatPosition, ElementPosition.Right>;

        /** Is boxed block. Not available with the right `alignment` */
        boxed?: boolean;
    }
    | {
        /**
         * Position of the upload file: on the right.
         * Cannot be used with the boxed style, so `boxed` is not available here
         */
        alignment: ElementPosition.Right;

        /** Is boxed block. Only `false` is allowed with the right alignment */
        boxed?: false;
    }
);
