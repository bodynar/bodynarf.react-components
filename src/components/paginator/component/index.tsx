import { useCallback, useMemo, type MouseEvent, type FC } from "react";

import { getClassName, isNullOrEmpty, isNullish } from "@bodynarf/utils";

import { getPositionClassName, getSizeClassName, mapDataAttributes, warnInDevelopment } from "@bbr/utils";
import { ElementPosition, ElementSize } from "@bbr/types";

import type { PaginatorProps } from "../types";
import { generatePageNumbers } from "../utils";
import PaginatorNextButtons from "../components/nextButtons";
import PaginatorNavButtons from "../components/navButtons";
import "../../../styles/tokens.scss";
import "./style.scss";

/**
 * Paginator component.
 * Used for visualization of paging configuration
 */
const Paginator: FC<PaginatorProps> = ({
    count,
    onPageChange,
    currentPage = 1,
    position = ElementPosition.Left,
    size = ElementSize.Normal,
    rounded = false,
    nearPagesCount = 3,
    resources,
    nextButtonsConfig,
    pageButtonsConfig,
    ariaLabel = "Pagination",

    className,
    title,
    data
}) => {
    const pageNumbers = useMemo(() => generatePageNumbers(currentPage, count, nearPagesCount), [currentPage, count, nearPagesCount]);

    const canGoBack = useMemo(() => currentPage > 1, [currentPage]);
    const canGoForward = useMemo(() => currentPage < count, [currentPage, count]);

    const goBack = useCallback(() => onPageChange(currentPage - 1), [currentPage, onPageChange]);
    const goForward = useCallback(() => onPageChange(currentPage + 1), [currentPage, onPageChange]);

    const pageChange = useCallback(
        (event: MouseEvent<HTMLElement>) => {
            const target = event.currentTarget;

            const pageRaw = target.dataset["page"];

            if (isNullish(pageRaw) || isNullOrEmpty(pageRaw)) {
                return;
            }

            const pageNumber = Number.parseInt(pageRaw);

            if (isNaN(pageNumber)) {
                return;
            }

            if (pageNumber === currentPage || pageNumber <= 0 || pageNumber > count) {
                return;
            }

            onPageChange(pageNumber);
        },
        [onPageChange, currentPage, count]
    );

    if (currentPage <= 0) {
        warnInDevelopment(`[Paginator] currentPage (${currentPage}) must be >= 1`);
        return null;
    }

    if (currentPage > count) {
        if (count > 0) {
            warnInDevelopment(`[Paginator] currentPage (${currentPage}) is greater than count (${count})`);
        }

        return null;
    }

    if (count <= 1) {
        return null;
    }

    const classNames = getClassName([
        "bbr-paginator",
        "pagination",
        className,
        getPositionClassName(position),
        rounded ? "is-rounded" : "",
        getSizeClassName(size)
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <nav
            {...dataAttributes}

            title={title}
            role="navigation"
            className={classNames}
            aria-label={ariaLabel}
        >
            <PaginatorNextButtons
                size={size}
                goBack={goBack}
                rounded={rounded}
                goForward={goForward}
                canGoBack={canGoBack}
                canGoForward={canGoForward}
                nextButtonsConfig={nextButtonsConfig}
            />

            <PaginatorNavButtons
                size={size}
                count={count}
                goBack={goBack}
                rounded={rounded}
                goForward={goForward}
                resources={resources}
                canGoBack={canGoBack}
                pageChange={pageChange}
                pageNumbers={pageNumbers}
                currentPage={currentPage}
                canGoForward={canGoForward}
                pageButtonsConfig={pageButtonsConfig}
                nextButtonsConfig={nextButtonsConfig}
            />
        </nav>
    );
};

export default Paginator;
