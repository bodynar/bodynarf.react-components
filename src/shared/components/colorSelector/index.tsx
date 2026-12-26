import { FC, useLayoutEffect, useRef } from "react";

import { Button, ButtonStyle, Dropdown, ElementColor, ElementSize, SelectableItem } from "@bodynarf/react.components";

import { Colors } from "../..";
import { ViewMode } from "../../../pages/customization/constants";

/** Map to convert ElementColor to ButtonStyle */
const elementColorToButtonStyleMap: Map<ElementColor, ButtonStyle> = new Map([
    [ElementColor.Default, ButtonStyle.Default],
    [ElementColor.Primary, ButtonStyle.Primary],
    [ElementColor.Info, ButtonStyle.Info],
    [ElementColor.Success, ButtonStyle.Success],
    [ElementColor.Warning, ButtonStyle.Warning],
    [ElementColor.Danger, ButtonStyle.Danger],
    [ElementColor.Link, ButtonStyle.Link],
]);

/** Props for pure color selector view */
type ColorSelectorViewProps = {
    /** Current display mode */
    viewMode: ViewMode;

    /** Currently selected item */
    value: SelectableItem;

    /** Selection handler */
    onSelect: (item?: SelectableItem) => void;
};

/** Seven color buttons, one of them is chosen */
const ColorButtons: FC<{ value: SelectableItem; onSelect: ColorSelectorViewProps["onSelect"] }> = ({ value, onSelect }) => {
    const box = useRef<HTMLDivElement>(null);

    // The button of the library takes no aria attributes, so the pressed state goes to the rendered buttons
    useLayoutEffect(() => {
        const pressed = Colors.selectableItems.map((item: SelectableItem) => item.id === value?.id);

        box.current?.querySelectorAll("button").forEach((button, index) => {
            button.setAttribute("aria-pressed", String(pressed[index]));
        });
    }, [value]);

    return (
        <div ref={box} className="buttons is-flex-wrap-wrap">
            {Colors.selectableItems.map((item: SelectableItem) => (
                <Button
                    key={item.id}
                    size={ElementSize.Small}
                    caption={item.displayValue}
                    onClick={() => onSelect(item)}
                    outlined={value?.id !== item.id}
                    style={elementColorToButtonStyleMap.get(item.value as ElementColor) ?? ButtonStyle.Default}
                />
            ))}
        </div>
    );
};

/** Pure color selector — renders either a Dropdown or colored Buttons depending on viewMode */
const ColorSelectorView: FC<ColorSelectorViewProps> = ({ viewMode, value, onSelect }) => {
    if (viewMode === "buttons") {
        return <ColorButtons value={value} onSelect={onSelect} />;
    }

    return (
        <Dropdown
            value={value}
            hideOnOuterClick
            onSelect={onSelect}
            placeholder="Color"
            items={Colors.selectableItems}
        />
    );
};

export default ColorSelectorView;
