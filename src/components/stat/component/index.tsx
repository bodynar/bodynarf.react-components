import { FC } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, mapDataAttributes } from "@bbr/utils";
import Icon from "@bbr/components/icon";
import Skeleton from "@bbr/components/skeleton";

import "../../../styles/tokens.scss";
import "./style.scss";

import { StatProps, StatTrendDirection } from "../types";

const TREND_ICON: Record<StatTrendDirection, string> = {
    [StatTrendDirection.Up]: "arrow-up-short",
    [StatTrendDirection.Down]: "arrow-down-short",
    [StatTrendDirection.Neutral]: "dash",
};

const TREND_COLOR: Record<StatTrendDirection, string> = {
    [StatTrendDirection.Up]: "has-text-success",
    [StatTrendDirection.Down]: "has-text-danger",
    [StatTrendDirection.Neutral]: "has-text-grey",
};

/** KPI / statistics display card */
const Stat: FC<StatProps> = ({
    value,
    label,
    icon,
    color = ElementColor.Primary,
    style,
    trend,
    prefix,
    suffix,
    wrapper = "box",
    size = ElementSize.Normal,
    valueColor,
    loading = false,

    className, title, data,
}) => {
    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName([
        "bbr-stat",
        wrapper === "none" ? "bbr-stat--no-wrapper" : "box",
        size === ElementSize.Normal ? undefined : `bbr-stat--${size}`,
        className,
    ]);

    const iconBadgeClassName = getClassName([
        "bbr-stat__icon",
        getElementColorClassName(style ?? color),
    ]);

    const valueClassName = getClassName([
        "bbr-stat__value",
        isNotNullish(valueColor) ? getElementColorClassName(valueColor) : undefined,
    ]);

    return (
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
            aria-busy={loading || undefined}
        >
            <div className="bbr-stat__inner">
                <div className="bbr-stat__body">
                    {loading
                        ? (
                            <Skeleton.Block
                                width="3.5em"
                                height="1.1em"
                                className={valueClassName}
                            />
                        )
                        : (
                            <p className={valueClassName}>
                                {isNotNullish(prefix) && (
                                    <span className="bbr-stat__prefix">
                                        {prefix}
                                    </span>
                                )}
                                {value}
                                {isNotNullish(suffix) && (
                                    <span className="bbr-stat__suffix">
                                        {suffix}
                                    </span>
                                )}
                            </p>
                        )}

                    <p className="bbr-stat__label">
                        {label}
                    </p>

                    {!loading && isNotNullish(trend) && (
                        <span className={getClassName(["bbr-stat__trend", TREND_COLOR[trend.direction]])}>
                            <Icon name={TREND_ICON[trend.direction]} />
                            {trend.label}
                        </span>
                    )}
                </div>

                {isNotNullish(icon) && (
                    <span className={iconBadgeClassName}>
                        {typeof icon === "string" ? <Icon name={icon} /> : icon}
                    </span>
                )}
            </div>
        </div>
    );
};

export default Stat;
