import { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { getPositionClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";
import { ElementPosition, ElementSize } from "@bbr/types";
import Icon from "@bbr/components/icon";

import "../../../styles/tokens.scss";
import "./style.scss";

import { BreadCrumb, BreadcrumbsProps, BreadCrumbElementGenerator } from "..";

const DefaultElementGenerator: BreadCrumbElementGenerator = (
    (bc, isCurrent) => (
        <BreadCrumbItem
            item={bc}
            isCurrent={isCurrent}
        />
    )
);

/**
 * Breadcrumbs navigation panel.
 * Renders nothing without `items`, with an empty array or with a single item: there is nowhere to navigate back.
 * The last item reports itself as the current page with `aria-current`
*/
const BreadCrumbs: FC<BreadcrumbsProps> = ({
    items,
    position = ElementPosition.Left, size = ElementSize.Normal, separator = "arrow",
    elementGenerator = DefaultElementGenerator,
    ariaLabel = "Breadcrumbs",

    className, title, data,
}) => {
    if (isNullish(items) || items.length <= 1) {
        return null;
    }

    const elClassName = getClassName([
        "bbr-breadcrumbs",
        "breadcrumb",
        className,
        getSizeClassName(size),
        `has-${separator}-separator`,
        getPositionClassName(position),
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <nav
            {...dataAttributes}

            title={title}
            aria-label={ariaLabel}
            className={elClassName}
        >
            <ul>
                {items.map((breadCrumb, i, a) =>
                    <li
                        key={breadCrumb.href}

                        className={i === a.length - 1 ? "is-active" : undefined}
                    >
                        {elementGenerator(breadCrumb, i === a.length - 1)}
                    </li>
                )}
            </ul>
        </nav>
    );
};

export default BreadCrumbs;

/** Props of `BreadCrumbItem` */
type BreadCrumbItemProps = {
    /** Breadcrumb item */
    item: BreadCrumb;

    /** Whether the item is the current page: it reports itself with `aria-current` */
    isCurrent: boolean;
};

/** Template for single breadcrumb */
const BreadCrumbItem: FC<BreadCrumbItemProps> = ({
    item, isCurrent
}) => {
    if (isNullish(item.icon)) {
        return (
            <a
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
            >
                {item.caption}
            </a>
        );
    }

    if (item.icon.position === ElementPosition.Right) {
        return (
            <a
                href={item.href}
                aria-current={isCurrent ? "page" : undefined}
            >
                {item.caption}
                <Icon {...item.icon} />
            </a>
        );
    }

    return (
        <a
            href={item.href}
            aria-current={isCurrent ? "page" : undefined}
        >

            <Icon {...item.icon} />
            {item.caption}
        </a>
    );
};
