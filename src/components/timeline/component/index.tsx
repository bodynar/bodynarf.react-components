import { type FC, useMemo, useState } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementColor, ElementSize } from "@bbr/types";
import { getElementColorClassName, getSizeClassName, mapDataAttributes } from "@bbr/utils";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { TimelineProps } from "../types";
import { getAnimationDelays } from "../utils";
import TimelineItemComponent from "../components/item";

/** Ids of the items before the first render: there are none, so every item animates on the mount */
const NO_ITEMS: ReadonlyArray<string> = [];

/**
 * Ids of the current items and the delays their animations were computed for.
 * They are compared with the current items on every render
 */
type AnimationState = {
    /** The ids the `delays` were computed for */
    ids: ReadonlyArray<string>;

    /** Delay of every item of `ids`, in seconds */
    delays: ReadonlyArray<number>;
};

/** Whether both lists hold the same ids in the same order */
const hasSameIds = (left: ReadonlyArray<string>, right: ReadonlyArray<string>): boolean =>
    left.length === right.length && left.every((id, index) => id === right[index]);

/** Timeline component for displaying chronological events */
const Timeline: FC<TimelineProps> = ({
    items,
    size = ElementSize.Normal,
    // eslint-disable-next-line @typescript-eslint/no-deprecated -- a deprecated prop stays supported until it is removed
    color = ElementColor.Primary,
    style,
    leftAligned = true,
    showConnectors = true,
    animated = false,
    showTimestampsSeparate = false,
    hollow = false,

    className,
    title,
    data
}) => {
    const itemIds = items.map(({ id }) => id);

    const containerClassName = useMemo(
        () =>
            getClassName([
                "bbr-timeline",
                className,
                getSizeClassName(size, ElementSize.Normal),
                getElementColorClassName(style ?? color),
                leftAligned ? "is-left-aligned" : "is-centered",
                showConnectors ? "has-connectors" : "",
                animated ? "is-animated" : "",
                showTimestampsSeparate && !leftAligned ? "has-separate-timestamps" : "",
                hollow ? "is-hollow" : ""
            ]),
        [className, size, style, color, leftAligned, showConnectors, animated, showTimestampsSeparate, hollow]
    );

    const [animation, setAnimation] = useState<AnimationState>(() => ({
        ids: itemIds,
        delays: getAnimationDelays(NO_ITEMS, itemIds)
    }));

    const dataAttributes = mapDataAttributes(data);

    // Only the items that appeared since the previous render animate: the ones that are already on
    // the screen keep their final state. The state is updated during the render, so the delays of
    // this render and of the next one (with the new state) are the same
    const isSameItems = hasSameIds(animation.ids, itemIds);

    const animationDelays = isSameItems ? animation.delays : getAnimationDelays(animation.ids, itemIds);

    if (!isSameItems) {
        setAnimation({ ids: itemIds, delays: animationDelays });
    }

    return (
        <div
            {...dataAttributes}

            title={title}
            className={containerClassName}
        >
            {items.map((item, index) => (
                <TimelineItemComponent
                    key={item.id}

                    item={item}
                    index={index}
                    animated={animated}
                    leftAligned={leftAligned}
                    defaultColor={style ?? color}
                    showTimestampsSeparate={showTimestampsSeparate}
                    animationDelay={animated ? animationDelays[index] : undefined}
                    showConnector={showConnectors === true && index < items.length - 1}
                />
            ))}
        </div>
    );
};

export default Timeline;
