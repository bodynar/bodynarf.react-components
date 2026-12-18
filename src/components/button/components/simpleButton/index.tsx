import type { FC } from "react";

import { mapDataAttributes } from "@bbr/utils";

import type { SimpleButtonProps } from "../../types";

/** Simple button component, without icon */
const SimpleButton: FC<SimpleButtonProps> = ({
    className,
    disabled,
    isLoading,
    static: isStatic,
    onClick,
    caption,

    title,
    data
}) => {
    const dataAttributes = mapDataAttributes(data);

    return (
        <button
            {...dataAttributes}

            type="button"
            title={title}
            onClick={onClick}
            className={className}
            aria-busy={isLoading || undefined}
            disabled={disabled || isLoading || isStatic}
        >
            {caption}
        </button>
    );
};

export default SimpleButton;
