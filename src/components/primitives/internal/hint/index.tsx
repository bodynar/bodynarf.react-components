import { FC } from "react";

import { getClassName, isNotNullish, isNullish } from "@bodynarf/utils";

import { BaseInputElementProps, ElementPosition, ElementSize, HintConfiguration, ValidationStatus } from "@bbr/types";
import { hasValidationMessages } from "@bbr/utils";
import Icon from "@bbr/components/icon";

import "../../../../styles/tokens.scss";
import "./style.scss";

/** Props of `InternalHint` */
type HintProps = Pick<BaseInputElementProps<unknown>, "validationState" | "hint"> & {
    /**
     * Identifier of the element: the field refers to it through `aria-describedby`,
     * see `getFieldHintId`
     */
    id: string;
};

/** Hint component for internal use (as form input elements hints) */
const InternalHint: FC<HintProps> = ({
    id, validationState, hint,
}) => {
    if (isNullish(validationState) && isNullish(hint)) {
        return null;
    }

    if (isNotNullish(validationState) && hasValidationMessages(validationState)) {
        const validationClassName = validationState.status === ValidationStatus.Valid
            ? "is-success"
            : "is-danger";

        return (
            <p
                id={id}
                className={`help m-help bbr-hint ${validationClassName}`}
            >
                {(validationState.messages ?? []).join("\n")}
            </p>
        );
    }

    if (isNullish(hint)) {
        return null;
    }

    const className = getClassName([
        "bbr-hint",
        "help",
        "m-help",
        (hint.grey ?? false) ? "has-text-grey" : undefined,
        (hint.italic ?? false) ? "is-italic" : undefined,
    ]);

    if (isNotNullish(hint.icon)) {
        return (
            <HintWithIcon
                id={id}
                icon={hint.icon}
                className={className}
                content={hint.content}
            />
        );
    }

    return (
        <p
            id={id}
            className={className}
        >
            {hint.content}
        </p>
    );
};

export default InternalHint;

/** Props of `HintWithIcon` */
type HintWithIconProps = Required<
    Pick<
        HintConfiguration,
        | "content" | "icon"
    >
> & {
    /** Built element class name */
    className: string;

    /** Identifier of the element */
    id: string;
};

/** Hint element with icon */
const HintWithIcon: FC<HintWithIconProps> = ({
    className,
    id,
    content, icon,
}) => {
    const iconClassName: string =
        getClassName([
            icon.className,
            icon.position === ElementPosition.Right
                ? "bbr-icon--right"
                : "bbr-icon--left"
        ]);

    if (icon.position === ElementPosition.Right) {
        return (
            <p
                id={id}
                className={className}
            >
                {content}
                <Icon
                    name={icon.name}
                    className={iconClassName}
                    size={icon.size ?? ElementSize.Small}
                />
            </p>
        );
    }

    return (
        <p
            id={id}
            className={className}
        >
            <Icon
                name={icon.name}
                className={iconClassName}
                size={icon.size ?? ElementSize.Small}
            />
            {content}
        </p>
    );
};
