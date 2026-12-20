import type { BaseElementProps, ElementPosition, RoundedElement, SizableElement } from "@bbr/types";
import type { ButtonProps } from "@bbr/components/button";

/** Configuration for the next buttons */
export type PaginatorDirectionStepButtonConfig = Omit<ButtonProps, "onClick" | "disabled" | "size" | "rounded" | "caption">;

/** Props for {@link Paginator} component */
export type PaginatorProps = BaseElementProps &
    SizableElement &
    RoundedElement & {
        /** Amount of pages */
        count: number;

        /** Current page */
        currentPage: number;

        /**
         * Page numbers position.
         * Useful with `nextButtonsConfig`
         */
        position?: ElementPosition;

        /** Configuration for next buttons */
        nextButtonsConfig?: {
            /** Configuration for the previous button */
            previousButtonConfig: PaginatorDirectionStepButtonConfig & Pick<ButtonProps, "caption">;

            /** Configuration for the next button */
            nextButtonConfig: PaginatorDirectionStepButtonConfig & Pick<ButtonProps, "caption">;

            /** Buttons placement relative to page numbers: beside pages or at outer edges */
            style: "inline" | "aside";
        };

        /**
         * Max amount of pages from left & right from current page. `3` by default.
         * @description If set to 2 it will show `[1, 2], 3, [4, 5]`. Near the first or the last page the window slides
         * to keep that amount of numbers: `0` leaves the current page between the first and the last one
         */
        nearPagesCount?: number;

        /**
         * Resources for paginator component.
         * If not set, default values will be used.
         */
        resources?: {
            /**
             * Title for button for opening concrete page by its number.
             * Must be template with 1 parameter.
             * @example openConcretePageTitleTemplate="Open {0} page"
             */
            openConcretePageTitleTemplate?: string;
        };

        /**
         * Configuration for the page number buttons.
         * When set, every page number is rendered as a `Button` with the `default` configuration,
         * or with the `active` one for the current page.
         * Without it a page number is a plain `<button>` with the `pagination-link` class:
         * all of them take the focus by Tab, the current one is marked with `is-current`
         * @example
         * pageButtonsConfig={{
         *   default: { style: ButtonStyle.Light },
         *   active: { style: ButtonStyle.Primary },
         * }}
         */
        pageButtonsConfig?: {
            /** Configuration for non-active page buttons */
            default: PaginatorDirectionStepButtonConfig;

            /** Configuration for the current (active) page button */
            active: PaginatorDirectionStepButtonConfig;
        };

        /**
         * Accessible label for the `<nav>` pagination landmark.
         * @default "Pagination"
         */
        ariaLabel?: string;

        /**
         * Page change handler.
         * Receives the number of the page to show: from a page button or a next / previous button
         */
        onPageChange: (page: number) => void;
    };
