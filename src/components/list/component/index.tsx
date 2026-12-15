import { CSSProperties, FC, useMemo } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { ListProps } from "..";
import { ListContext } from "./context";

/** Ordered or unordered list with optional icons instead of the markers */
const List: FC<ListProps> = ({
    children,

    type = "unordered",
    center = false,
    withPadding = false,
    reversed = false,
    icon, spacing,
    listStyleType, start,
    size,

    className, title, data,
}) => {
    const contextValue = useMemo(() => ({ icon, center, size }), [icon, center, size]);

    const withIcon = isNotNullish(icon);

    const elClassName = getClassName([
        "bbr-list",
        "content",
        getSizeClassName(size),
        withIcon ? "bbr-list--with-icon" : "",
        withPadding ? "bbr-list--with-padding" : "",
        className,
    ]);

    const elStyle = {
        "--bbr-list-spacing": typeof spacing === "number" ? `${spacing}px` : spacing,
        listStyleType: withIcon ? undefined : listStyleType,
    } as CSSProperties;

    const elProps = {
        ...mapDataAttributes(data),

        // The markers are hidden, Safari keeps announcing a list only with an explicit role
        role: withIcon ? "list" : undefined,
        title,
        style: elStyle,
        className: elClassName,
    };

    return (
        <ListContext.Provider value={contextValue}>
            {type === "ordered"
                ? (
                    <ol
                        {...elProps}

                        start={start}
                        reversed={reversed}
                    >
                        {children}
                    </ol>
                )
                : (
                    <ul {...elProps}>
                        {children}
                    </ul>
                )
            }
        </ListContext.Provider>
    );
};

export default List;
