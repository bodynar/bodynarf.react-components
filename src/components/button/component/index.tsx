/* eslint-disable react/destructuring-assignment */
import { FC } from "react";

import { isNullOrEmpty, isNotNullish, isNullish, getClassName } from "@bodynarf/utils";

import { getSizeClassName } from "@bbr/utils";

import "./style.scss";

import { ButtonProps } from "..";

import ButtonWithIcon from "../components/buttonWithIcon";
import SimpleButton from "../components/simpleButton";

/**
 * Button component
 * @throws Caption is not defined and icon configuration is not defined at the same time
 */
const Button: FC<ButtonProps> = (props) => {
    if (isNullOrEmpty(props.caption) && isNullish(props.icon)) {
        throw new Error("No button content provided.");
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
        `is-${props.style}`,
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

export default Button;
