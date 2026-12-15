import { FC } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementColor } from "@bbr/types";
import { getElementColorClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { AlertProps } from "..";

/** Persistent inline notification block based on Bulma `.message` */
const Alert: FC<AlertProps> = ({
    children,
    color = ElementColor.Info,
    style,
    header,
    closable = true,
    onClose,
    closeLabel = "Close",

    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-alert",
        "message",
        getElementColorClassName(style ?? color),
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <article
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {isNotNullish(header) && (
                <div className="message-header">
                    <p>
                        {header}
                    </p>

                    {closable && isNotNullish(onClose) ? (
                        <button
                            type="button"
                            onClick={onClose}
                            className="delete"
                            aria-label={closeLabel}
                        />
                    ) : null}
                </div>
            )}
            <div className="message-body">
                {children}
            </div>
        </article>
    );
};

export default Alert;
