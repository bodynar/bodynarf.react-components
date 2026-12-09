import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import { DataListValueProps } from "../..";

/** Value of a DataList item */
const DataListValue: FC<DataListValueProps> = ({
    children,
    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-data-list__value",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <dd
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {children}
        </dd>
    );
};

export default DataListValue;
