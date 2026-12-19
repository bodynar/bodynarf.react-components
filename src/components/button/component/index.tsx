import { forwardRef } from "react";

import { getClassName, isNotNullish, isNullOrEmpty, isNullish } from "@bodynarf/utils";

import { ButtonStyle } from "@bbr/types";
import { getButtonStyleClassName, getSizeClassName, warnInDevelopment } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { ButtonContentRequirement, ButtonProps } from "../types";

import ButtonWithIcon from "../components/buttonWithIcon";
import SimpleButton from "../components/simpleButton";

/**
 * Button view: requires `caption` or `icon`, an empty one renders nothing
 * @see Button
 */
const ButtonView = forwardRef<HTMLButtonElement, ButtonProps>(function ButtonView(props, ref) {
    if (isNullOrEmpty(props.caption) && isNullish(props.icon)) {
        warnInDevelopment("[Button] No content provided: set caption or icon");

        return null;
    }

    const {
        light = false,
        outlined = false,
        rounded = false,
        isLoading = false,
        static: isStatic = false,
        disabled = false,
        style = ButtonStyle.Primary
    } = props;

    const className: string = getClassName([
        "bbr-button",
        "button",
        props.className,
        getButtonStyleClassName(style),
        light ? "is-light" : "",
        getSizeClassName(props.size),
        outlined ? "is-outlined" : "",
        rounded ? "is-rounded" : "",
        isLoading ? "is-loading" : "",
        isStatic ? "is-static" : "",
        !disabled && (isLoading || isStatic) ? "bbr-button--locked" : ""
    ]);

    if (isNotNullish(props.icon)) {
        return (
            <ButtonWithIcon
                {...props}

                ref={ref}
                icon={props.icon}
                className={className}
            />
        );
    }

    return (
        <SimpleButton
            {...props}

            ref={ref}
            className={className}
        />
    );
});

/**
 * Button component
 *
 * Props written inline in JSX must set `caption` or `icon` — such props do not compile.
 * A props object without both renders nothing and warns in development.
 * `ref` gives the `<button>` element; `type="submit"` makes the button send the form
 */
const Button = <TProps extends ButtonProps>({ ref, ...props }: TProps & ButtonContentRequirement<TProps>) => (
    <ButtonView
        {...props}

        ref={ref}
    />
);

export default Button;
