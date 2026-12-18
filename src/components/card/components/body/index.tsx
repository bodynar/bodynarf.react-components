import { FC, useContext } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { useIsomorphicLayoutEffect, useStableId } from "@bbr/hooks";
import { getInertAttributes, mapDataAttributes } from "@bbr/utils";

import { CardBodyProps } from "../..";
import { CardCollapseApiContext, CardCollapseStateContext } from "../../component/context";

/** Card body section. The root carries `bbr-card__body` as a styling hook for the application: the library sets no rule for it */
const CardBody: FC<CardBodyProps> = ({
    children,
    className, title, data,
}) => {
    const api = useContext(CardCollapseApiContext);
    const state = useContext(CardCollapseStateContext);
    const id = useStableId();

    // The header lists the bodies it controls in `aria-controls`
    useIsomorphicLayoutEffect(() => {
        if (isNullish(api)) {
            return undefined;
        }

        api.registerBody(id);

        return () => api.unregisterBody(id);
    }, [api, id]);

    const isCollapsed = isNotNullish(api) && state?.expanded !== true;

    const elClassName = getClassName([
        "bbr-card__body",
        "card-content",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}
            {...getInertAttributes(isCollapsed)}

            title={title}
            hidden={isCollapsed}
            className={elClassName}
            id={api ? id : undefined}
            aria-labelledby={api?.headerId}
            role={api ? "region" : undefined}
        >
            {children}
        </div>
    );
};

export default CardBody;
