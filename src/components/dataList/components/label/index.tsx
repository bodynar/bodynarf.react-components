import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { mapDataAttributes } from "@bbr/utils";

import { DataListLabelProps } from "../..";

/** Label of a DataList item */
const DataListLabel: FC<DataListLabelProps> = ({
    children,
    className, title, data,
}) => {
    const elClassName = getClassName([
        "bbr-data-list__label",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <dt
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            {children}
        </dt>
    );
};

export default DataListLabel;
