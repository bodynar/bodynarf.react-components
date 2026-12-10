import { FC } from "react";

import { getClassName, isNotNullish } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import Icon from "@bbr/components/icon";

import { ListItemProps } from "../..";
import { useListContext } from "../../component/context";

/** Single item of the List */
const ListItem: FC<ListItemProps> = ({
    children,
    icon, value,
    className, title, data,
}) => {
    const { icon: listIcon, center, size } = useListContext();

    const itemIcon = icon ?? listIcon;
    const withIcon = isNotNullish(itemIcon);

    const elClassName = getClassName([
        "bbr-list__item",
        withIcon ? "bbr-list__item--with-icon" : "",
        className,
    ]);

    const wrapperClassName = getClassName([
        "icon-text",
        center ? "is-align-items-center" : "",
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <li
            {...dataAttributes}

            title={title}
            value={value}
            className={elClassName}
        >
            {withIcon
                ? (
                    <span className={wrapperClassName}>
                        <span className="icon">
                            <Icon
                                {...itemIcon}

                                size={itemIcon.size ?? size}
                            />
                        </span>
                        <span>
                            {children}
                        </span>
                    </span>
                )
                : children}
        </li>
    );
};

export default ListItem;
