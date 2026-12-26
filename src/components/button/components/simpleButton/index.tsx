import { forwardRef } from "react";

import { mapDataAttributes } from "@bbr/utils";

import type { SimpleButtonProps } from "../../types";

/** Simple button component, without icon */
const SimpleButton = forwardRef<HTMLButtonElement, SimpleButtonProps>(function SimpleButton(
    {
        className,
        disabled,
        isLoading,
        static: isStatic,
        onClick,
        caption,

        type = "button",
        name,
        value,
        form,
        autoFocus,
        ariaLabel,

        title,
        data
    },
    ref
) {
    const dataAttributes = mapDataAttributes(data);

    return (
        <button
            {...dataAttributes}

            ref={ref}
            form={form}
            name={name}
            title={title}
            value={value}

            onClick={onClick}
            autoFocus={autoFocus}
            className={className}
            aria-label={ariaLabel}

            // eslint-disable-next-line react/button-has-type -- the type comes from the caller: `button` unless it is set
            type={type}
            aria-busy={isLoading || undefined}
            disabled={disabled || isLoading || isStatic}
        >
            {caption}
        </button>
    );
});

export default SimpleButton;
