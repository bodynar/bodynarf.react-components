/* eslint-disable react/destructuring-assignment */
import { FC } from "react";

import { getClassName, isNotNullish, isNullOrEmpty, isNullish } from "@bodynarf/utils";

import { getButtonStyleClassName, getSizeClassName, warnInDevelopment } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import { ButtonContentRequirement, ButtonProps } from "..";

import ButtonWithIcon from "../components/buttonWithIcon";
import SimpleButton from "../components/simpleButton";

/**
 * Button view: requires `caption` or `icon`, an empty one renders nothing
 * @see Button
 */
const ButtonView: FC<ButtonProps> = (props) => {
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
    } = props;

    const className: string = getClassName([
        "bbr-button",
        "button",
        props.className,
        getButtonStyleClassName(props.style),
        light ? "is-light" : "",
        getSizeClassName(props.size),
        outlined ? "is-outlined" : "",
        rounded ? "is-rounded" : "",
        isLoading ? "is-loading" : "",
        isStatic ? "is-static" : "",
        !disabled && (isLoading || isStatic) ? "bbr-button--locked" : "",
    ]);

    if (isNotNullish(props.icon)) {
        return (
            <ButtonWithIcon
                {...props}

                icon={props.icon}
                className={className}
            />
        );
    } else {
        return (
            <SimpleButton
                {...props}

                className={className}
            />
        );
    }
};

/**
 * Button component
 *
 * Props written inline in JSX must set `caption` or `icon` — such props do not compile.
 * A props object without both renders nothing and warns in development
 */
const Button = <TProps extends ButtonProps>(props: TProps & ButtonContentRequirement<TProps>) =>
    ButtonView(props);

export default Button;
