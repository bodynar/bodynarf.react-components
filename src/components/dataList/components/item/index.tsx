import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import { DataListItemProps } from "../..";

/** One «label — value» pair of the DataList */
const DataListItem: FC<DataListItemProps> = ({
    children,
    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-data-list__item",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {children}
        </div>
    );
};

export default DataListItem;
