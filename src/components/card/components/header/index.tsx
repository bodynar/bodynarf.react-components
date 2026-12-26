import { type FC, type HTMLAttributes, type MouseEvent, useCallback, useContext } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { getClickableElementProps, INTERACTIVE_CONTENT_SELECTOR, mapDataAttributes } from "@bbr/utils";

import type { CardHeaderProps } from "../../types";
import { CardCollapseApiContext, CardCollapseStateContext } from "../../component/context";

/** Card header section */
const CardHeader: FC<CardHeaderProps> = ({ children, onClick, className, title, data }) => {
    const api = useContext(CardCollapseApiContext);
    const state = useContext(CardCollapseStateContext);

    const onHeaderClick = useCallback(
        (event: MouseEvent<HTMLElement>) => {
            onClick?.(event);

            if (isNullish(state)) {
                return;
            }

            // A control inside the header keeps its click to itself; `closest` stops on the header itself
            const control = (event.target as Element).closest(INTERACTIVE_CONTENT_SELECTOR);

            if (isNotNullish(control) && control !== event.currentTarget) {
                return;
            }

            state.toggle();
        },
        [onClick, state]
    );

    const isCollapsible = isNotNullish(state);
    const isClickable = isCollapsible || isNotNullish(onClick);

    const elClassName = getClassName(["bbr-card__header", "card-header", isClickable ? "is-clickable" : "", className]);

    const dataAttributes = mapDataAttributes(data);

    const { role, tabIndex, onKeyDown }: HTMLAttributes<HTMLElement> = isClickable ? getClickableElementProps<HTMLElement>() : {};

    return (
        <header
            {...dataAttributes}

            role={role}
            tabIndex={tabIndex}
            onKeyDown={onKeyDown}

            title={title}
            id={api?.headerId}
            onClick={onHeaderClick}
            className={elClassName}
            aria-expanded={state?.expanded}
            aria-controls={state?.bodyIds.length ? state.bodyIds.join(" ") : undefined}
        >
            {children}
        </header>
    );
};

export default CardHeader;
