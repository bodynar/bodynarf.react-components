import { FC, ReactNode, useCallback, useState } from "react";

import { ElementSize, SelectableItem } from "@bodynarf/react.components";
import SegmentedControlComponent from "@bodynarf/react.components/components/segmentedControl";

import { Sizes } from "../../../../shared";
import SizeSelectorView from "../../../../shared/components/sizeSelector";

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

/** Size variations display mode selector */
const SizeOptionSelector: FC<SelectorProps> = ({ value, onChange }) => (
    <div className={styles.options}>
        <Option label="Dropdown" selected={value === "dropdown"} onClick={() => onChange("dropdown")}>
            <SizeDropdownPreview />
        </Option>
        <Option label="Buttons" selected={value === "buttons"} onClick={() => onChange("buttons")}>
            <SizeButtonsPreview />
        </Option>
    </div>
);

const SizeDropdownPreview: FC = () => {
    const [selected, setSelected] = useState<SelectableItem>(Sizes.selectableItems[0]);
    const [previewValue, setPreviewValue] = useState("a");
    const handleSelect = useCallback((item?: SelectableItem) => { if (item) setSelected(item); }, []);

    return (
        <>
            <SizeSelectorView viewMode="dropdown" value={selected} onSelect={handleSelect} />
            <SegmentedControlComponent
                className={styles["option__control"]}
                size={selected.value as ElementSize}
                value={previewValue}
                options={previewOptions}
                onChange={setPreviewValue}
            />
        </>
    );
};

const SizeButtonsPreview: FC = () => {
    const [selected, setSelected] = useState<SelectableItem>(Sizes.selectableItems[0]);
    const [previewValue, setPreviewValue] = useState("a");
    const handleSelect = useCallback((item?: SelectableItem) => { if (item) setSelected(item); }, []);

    return (
        <>
            <SizeSelectorView viewMode="buttons" value={selected} onSelect={handleSelect} />
            <SegmentedControlComponent
                className={styles["option__control"]}
                size={selected.value as ElementSize}
                value={previewValue}
                options={previewOptions}
                onChange={setPreviewValue}
            />
        </>
    );
};

export default SizeOptionSelector;
