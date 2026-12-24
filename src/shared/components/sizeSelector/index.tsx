import { FC, useLayoutEffect, useRef } from "react";

import { Button, ButtonStyle, Dropdown, ElementSize, SelectableItem } from "@bodynarf/react.components";

import { Sizes } from "../..";
import { ViewMode } from "../../../pages/customization/constants";

/** Props for pure size selector view */
type SizeSelectorViewProps = {
    /** Current display mode */
    viewMode: ViewMode;

    /** Currently selected item */
    value: SelectableItem;

    /** Selection handler */
    onSelect: (item?: SelectableItem) => void;
};

/** Four size buttons, one of them is chosen */
const SizeButtons: FC<{ value: SelectableItem; onSelect: SizeSelectorViewProps["onSelect"] }> = ({ value, onSelect }) => {
    const box = useRef<HTMLDivElement>(null);

    // The button of the library takes no aria attributes, so the pressed state goes to the rendered buttons
    useLayoutEffect(() => {
        const pressed = Sizes.selectableItems.map((item: SelectableItem) => item.id === value?.id);

        box.current?.querySelectorAll("button").forEach((button, index) => {
            button.setAttribute("aria-pressed", String(pressed[index]));
        });
    }, [value]);

    return (
        <div ref={box} className="buttons">
            {Sizes.selectableItems.map((item: SelectableItem) => (
                <Button
                    key={item.id}
                    caption={item.displayValue}
                    onClick={() => onSelect(item)}
                    outlined={value?.id !== item.id}
                    size={item.value as ElementSize}
                    style={value?.id !== item.id ? ButtonStyle.Default : ButtonStyle.Primary}
                />
            ))}
        </div>
    );
};

/** Pure size selector — renders either a Dropdown or labeled Buttons depending on viewMode */
const SizeSelectorView: FC<SizeSelectorViewProps> = ({ viewMode, value, onSelect }) => {
    if (viewMode === "buttons") {
        return <SizeButtons value={value} onSelect={onSelect} />;
    }

    return (
        <Dropdown
            value={value}
            hideOnOuterClick
            placeholder="Size"
            onSelect={onSelect}
            items={Sizes.selectableItems}
        />
    );
};

export default SizeSelectorView;
