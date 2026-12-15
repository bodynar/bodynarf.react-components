import { FC, useCallback, useMemo, useState } from "react";

import { emptyFn, getClassName, isNullish } from "@bodynarf/utils";

import { useStableId } from "@bbr/hooks";
import { mapDataAttributes } from "@bbr/utils";

import { CardProps } from "..";
import { CardCollapseApiContext, CardCollapseStateContext } from "./context";

import "../../../styles/tokens.scss";
import "./style.scss";

/** Card container */
const Card: FC<CardProps> = ({
    children,
    collapsible = false,
    expanded,
    defaultExpanded = false,
    onExpandedChange = emptyFn,

    className, title, data,
}) => {
    const headerId = useStableId();
    const [bodyIds, setBodyIds] = useState<string[]>([]);
    const [isExpandedInner, setIsExpandedInner] = useState(defaultExpanded);

    const registerBody = useCallback((id: string) => {
        setBodyIds(ids => ids.includes(id) ? ids : [...ids, id]);
    }, []);

    const unregisterBody = useCallback((id: string) => {
        setBodyIds(ids => ids.filter(bodyId => bodyId !== id));
    }, []);

    const toggle = useCallback(() => {
        const next = isNullish(expanded) ? !isExpandedInner : !expanded;

        if (isNullish(expanded)) {
            setIsExpandedInner(next);
        }

        onExpandedChange(next);
    }, [expanded, isExpandedInner, onExpandedChange]);

    // The API context is stable for the life of the card: the body registers itself in it once
    const api = useMemo(
        () => ({ headerId, registerBody, unregisterBody }),
        [headerId, registerBody, unregisterBody]
    );

    const state = useMemo(
        () => ({ expanded: isNullish(expanded) ? isExpandedInner : expanded, bodyIds, toggle }),
        [expanded, isExpandedInner, bodyIds, toggle]
    );

    const elClassName = getClassName([
        "bbr-card",
        "card",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    const content = collapsible
        ? (
            <CardCollapseApiContext.Provider value={api}>
                <CardCollapseStateContext.Provider value={state}>
                    {children}
                </CardCollapseStateContext.Provider>
            </CardCollapseApiContext.Provider>
        )
        : children;

    return (
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {content}
        </div>
    );
};

export default Card;
