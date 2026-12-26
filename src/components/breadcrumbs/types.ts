import type { ReactNode } from "react";

import type { BaseElementProps, ElementIcon, ElementPosition, SizableElement } from "@bbr/types";

/** Breadcrumb item */
export interface BreadCrumb {
    /** Displayable caption */
    caption: string;

    /** Link address */
    href: string;

    /** Icon configuration: Bootstrap icon name (without `bi-` prefix), its size and position */
    icon?: ElementIcon;
}

/**
 * Generator of a single breadcrumb element.
 * Receives the breadcrumb and whether it is the current one: mark it with `aria-current="page"`
 */
export type BreadCrumbElementGenerator = (bc: BreadCrumb, isCurrent: boolean) => ReactNode;

/** Breadcrumbs component props type */
export type BreadcrumbsProps = BaseElementProps &
    SizableElement & {
        /**
         * Breadcrumbs items.
         * Without `items`, with an empty array or with a single item the component renders nothing
         */
        items?: Array<BreadCrumb>;

        /** Items position */
        position?: ElementPosition;

        /** Items separator. By default `arrow` */
        separator?: "arrow" | "bullet" | "dot" | "succeeds";

        /**
         * Accessible label for the `<nav>` landmark.
         * @default "Breadcrumbs"
         */
        ariaLabel?: string;

        /**
         * Function that generates each element.
         * By default an `<a>` link is rendered, the last one with `aria-current="page"`
         * @example
         * elementGenerator={(breadCrumb, isCurrent) =>
         *  <a href={breadCrumb.href} aria-current={isCurrent ? "page" : undefined}>
         *     {breadCrumb.caption}
         *  </a>
         * }
         */
        elementGenerator?: BreadCrumbElementGenerator;
    };
