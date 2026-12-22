import type { FC } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { ElementSize, type LabelConfiguration } from "@bbr/types";
import { getSizeClassName, mapDataAttributes } from "@bbr/utils";

/** Form input component with label props */
export type ComponentWithLabelProps = {
    /** Component size */
    size: ElementSize;

    /** Unique component identifier */
    id: string;

    /** Node element with input element */
    children: React.ReactNode;

    /** Label configuration */
    label?: LabelConfiguration;

    /** Container used when the field has no label */
    wrapperClassName?: string;
};

/** Form input component with describing label */
const ComponentWithLabel: FC<ComponentWithLabelProps> = ({ label, id, size, children, wrapperClassName }) => {
    const horizontal = label?.horizontal === true;
    const container = isNullish(label) ? wrapperClassName : getClassName(["bbr-field bbr-input field", horizontal ? "is-horizontal" : ""]);
    const labelClassName = getClassName(["label", horizontal ? "" : getSizeClassName(size, ElementSize.Normal), label?.className]);
    const dataAttributes = isNullish(label?.data) ? undefined : mapDataAttributes(label.data);
    const caption = isNullish(label) ? null : (
        <label
            {...dataAttributes}

            htmlFor={id}
            title={label.title}
            className={labelClassName}
        >
            {label.caption}
        </label>
    );

    // Standalone labels (Checkbox, Switch and Slider) expect their controls as direct children.
    if (!horizontal && isNullish(wrapperClassName) && !isNullish(label)) {
        return (
            <div className={container}>
                {caption}
                {children}
            </div>
        );
    }

    const labelContainer = getClassName(["field-label", getSizeClassName(size), label?.horizontalContainerClassName]);
    const body = getClassName(["field-body", label?.horizontalFieldContainerClassName]);

    // Preserve the field's parent chain and focus even when switching to the horizontal layout.
    const transparent = { display: "contents" };

    return (
        <div className={container} style={isNullish(container) ? transparent : undefined}>
            {horizontal ? <div className={labelContainer}>{caption}</div> : caption}
            <div className={horizontal ? body : undefined} style={horizontal ? undefined : transparent}>
                <div className={horizontal ? "field" : undefined} style={horizontal ? undefined : transparent}>
                    {children}
                </div>
            </div>
        </div>
    );
};

export default ComponentWithLabel;
