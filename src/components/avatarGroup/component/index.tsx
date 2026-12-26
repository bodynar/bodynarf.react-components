import { type FC, useMemo } from "react";

import { getClassName } from "@bodynarf/utils";

import { ElementSize } from "@bbr/types";
import { mapDataAttributes } from "@bbr/utils";
import Avatar, { AvatarShape } from "@bbr/components/avatar";
import Popover, { PopoverPosition } from "@bbr/components/popover";

import "../../../styles/tokens.scss";
import "./style.scss";

import type { AvatarGroupProps } from "../types";

/** Group of overlapping avatars with a `+N` overflow indicator */
const AvatarGroup: FC<AvatarGroupProps> = ({
    items,
    maxVisible = 5,
    size = ElementSize.Normal,
    shape = AvatarShape.Circle,
    overflowPopoverTitle = "More",

    className,
    title,
    data
}) => {
    // The key tells one avatar from another and stays the same while the array holds the same avatars:
    // an array written inline in JSX does not remount the avatars on every render of the parent.
    // Equal keys of different items would confuse React, so such a list is keyed by position
    const itemsWithKeys = useMemo(() => {
        const sources = items.map((item) => item.src ?? item.icon ?? item.initials ?? "");
        const isUnique = new Set(sources).size === sources.length;

        return items.map((item, index) => ({ item, key: isUnique ? sources[index] : index }));
    }, [items]);

    const visibleItems = itemsWithKeys.slice(0, maxVisible);
    const overflowItems = itemsWithKeys.slice(maxVisible);

    const dataAttributes = mapDataAttributes(data);

    const elClassName = getClassName(["bbr-avatar-group", className]);

    return (
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {visibleItems.map(({ item, key }) => (
                <Avatar
                    key={key}

                    {...item}

                    size={size}
                    shape={item.shape ?? shape}
                />
            ))}
            {overflowItems.length > 0 ? (
                // The panel flips to the top by itself when there is no room below.
                // `bbr-avatar-group__more` is a styling hook for the application: the library sets no rule for it
                <Popover position={PopoverPosition.Bottom}>
                    <Popover.Trigger>
                        <Avatar
                            initials={`+${overflowItems.length}`}

                            size={size}
                            shape={shape}
                            title={overflowPopoverTitle}
                            className="bbr-avatar-group__more"
                        />
                    </Popover.Trigger>
                    <Popover.Content title={overflowPopoverTitle}>
                        <div className="bbr-avatar-group__overflow">
                            {overflowItems.map(({ item, key }) => (
                                <div
                                    key={key}

                                    className="bbr-avatar-group__overflow-item"
                                >
                                    <Avatar
                                        {...item}

                                        size={size}
                                        shape={item.shape ?? shape}
                                    />
                                    <span>{item.label ?? item.alt ?? item.initials ?? ""}</span>
                                </div>
                            ))}
                        </div>
                    </Popover.Content>
                </Popover>
            ) : null}
        </div>
    );
};

export default AvatarGroup;
