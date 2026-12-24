import { FC, ReactNode, useCallback, useState } from "react";

import { ElementColor, SelectableItem } from "@bodynarf/react.components";
import SegmentedControlComponent from "@bodynarf/react.components/components/segmentedControl";

import { Colors } from "../../../../shared";
import ColorSelectorView from "../../../../shared/components/colorSelector";

import { ViewMode, previewOptions } from "../../constants";
import styles from "../../styles.module.scss";

type SelectorProps = { value: ViewMode; onChange: (mode: ViewMode) => void };

type OptionProps = {
    /** Name of the way of display */
    label: string;

    /** Whether this way is chosen */
    selected: boolean;

    /** Chooses this way */
    onClick: () => void;

    /** The example which shows the way */
    children: ReactNode;
};

// The label takes the keyboard focus; a click anywhere in the card chooses the way, so the example stays usable
const Option: FC<OptionProps> = ({ label, selected, onClick, children }) => (
    <div
        className={`${styles.option}${selected ? ` ${styles["option--selected"]}` : ""}`}
        onClick={onClick}
    >
        <button type="button" className={styles["option__label"]} aria-pressed={selected}>
            {label}
            {selected ? (
                <i className={`bi bi-check-lg ${styles["option__check"]}`} aria-hidden="true" />
            ) : null}
        </button>
        <div className={styles["option__preview"]}>{children}</div>
    </div>
);

/** Color variations display mode selector */
const ColorOptionSelector: FC<SelectorProps> = ({ value, onChange }) => (
    <div className={styles.options}>
        <Option label="Dropdown" selected={value === "dropdown"} onClick={() => onChange("dropdown")}>
            <ColorDropdownPreview />
        </Option>
        <Option label="Buttons" selected={value === "buttons"} onClick={() => onChange("buttons")}>
            <ColorButtonsPreview />
        </Option>
    </div>
);

const ColorDropdownPreview: FC = () => {
    const [selected, setSelected] = useState<SelectableItem>(Colors.selectableItems[0]);
    const [previewValue, setPreviewValue] = useState("a");
    const handleSelect = useCallback((item?: SelectableItem) => { if (item) setSelected(item); }, []);

    return (
        <>
            <ColorSelectorView viewMode="dropdown" value={selected} onSelect={handleSelect} />
            <SegmentedControlComponent
                className={styles["option__control"]}
                style={selected.value as ElementColor}
                value={previewValue}
                options={previewOptions}
                onChange={setPreviewValue}
            />
        </>
    );
};

const ColorButtonsPreview: FC = () => {
    const [selected, setSelected] = useState<SelectableItem>(Colors.selectableItems[0]);
    const [previewValue, setPreviewValue] = useState("a");
    const handleSelect = useCallback((item?: SelectableItem) => { if (item) setSelected(item); }, []);

    return (
        <>
            <ColorSelectorView viewMode="buttons" value={selected} onSelect={handleSelect} />
            <SegmentedControlComponent
                className={styles["option__control"]}
                style={selected.value as ElementColor}
                value={previewValue}
                options={previewOptions}
                onChange={setPreviewValue}
            />
        </>
    );
};

export default ColorOptionSelector;
