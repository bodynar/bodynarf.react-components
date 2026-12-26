import type { BaseElementProps, BaseNullableInputElementProps, HorizontalPosition, ElementPosition } from "@bbr/types";

/** File upload component props type */
export type FileUploadProps = BaseElementProps &
    Pick<
        BaseNullableInputElementProps<File>,
        | "onValueChange"
        | "disabled"
        | "size"
        | "style"
        | "name"
        | "id"
        | "required"
        | "autoFocus"
        | "onFocus"
        | "validationState"
        | "hint"
        | "label"
    > & {
        /**
         * Text of the upload button while no file is selected.
         * With the file name hidden (`displayFileName={false}`) it gives way to `fileSelectedCaption` while a file is selected
         */
        placeholder: string;

        /**
         * Text of the upload button while a file is selected, until the selection is cleared.
         * The default comes only when the name of the file is hidden (`displayFileName={false}`):
         * with the name shown next to the button, the caption stays `placeholder` unless the prop is set
         * @default "Replace file", `placeholder` when the name of the file is shown
         */
        fileSelectedCaption?: string;

        /**
         * File types\extensions allowed to select via component.
         * Narrows the choice in the dialog of the browser; a file of another type picked despite of it
         * is not taken: `onValueChange` receives `undefined`, a warning is logged in development
         * @see https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/accept
         */
        accept?: string;

        /**
         * Show the name of the selected file next to the upload button.
         * In the boxed style (`boxed`) the name and the clear (×) button form one row under the button.
         * The clear (×) button is shown regardless of this flag whenever a file is selected
         * @default true
         */
        displayFileName?: boolean;

        /**
         * Title and accessible name of the clear (×) button. The button is rendered only when a file is selected
         * and the component is not disabled
         */
        clearSelectionTitle?: string;
    } & (
        | {
              /**
               * Position of the upload file: on the left.
               * The right position is not available together with the boxed style
               */
              alignment?: Exclude<HorizontalPosition, ElementPosition.Right>;

              /**
               * Is boxed block. Not available with the right `alignment`.
               * With `displayFileName` the name of the selected file and the clear (×) button form one row under the button
               */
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
