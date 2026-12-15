import { FC, useRef, useState } from "react";

import Dropdown from "@bodynarf/react.components/components/dropdown";
import { ElementColor, ElementSize, LabelConfiguration, SelectableItem, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const FRUITS: Array<SelectableItem> = [
    { id: "1", value: "apple",      displayValue: "Apple" },
    { id: "2", value: "banana",     displayValue: "Banana" },
    { id: "3", value: "cherry",     displayValue: "Cherry" },
    { id: "4", value: "date",       displayValue: "Date" },
    { id: "5", value: "elderberry", displayValue: "Elderberry" },
];

const FRUITS_WITH_ICONS: Array<SelectableItem> = [
    { id: "1", value: "home",     displayValue: "Home",     icon: { name: "house" } },
    { id: "2", value: "profile",  displayValue: "Profile",  icon: { name: "person" } },
    { id: "3", value: "settings", displayValue: "Settings", icon: { name: "gear" } },
    { id: "4", value: "logout",   displayValue: "Logout",   icon: { name: "box-arrow-right" } },
];

const MANY_ITEMS: Array<SelectableItem> = Array.from({ length: 20 }, (_, i) => ({
    id: String(i + 1),
    value: `item-${i + 1}`,
    displayValue: `Item ${i + 1}`,
}));

const LABEL: LabelConfiguration = { caption: "Select fruit:", horizontal: false };

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["Pick a fruit to continue"] };

const DropdownExamples: FC = () => {
    const [value1, setValue1]   = useState<SelectableItem | undefined>();
    const [value2, setValue2]   = useState<SelectableItem | undefined>();
    const [value3, setValue3]   = useState<SelectableItem | undefined>(FRUITS[0]);
    const [value4, setValue4]   = useState<SelectableItem | undefined>();
    const [value5, setValue5]   = useState<SelectableItem | undefined>();
    const [value6, setValue6]   = useState<SelectableItem | undefined>();
    const [value7, setValue7]   = useState<SelectableItem | undefined>();
    const triggerRef = useRef<HTMLElement>(null);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Dropdown</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <Dropdown
                        items={FRUITS}
                        value={value1}
                        placeholder="Select a fruit..."
                        onSelect={setValue1}
                    />
                    <p className="help mt-2">Selected: <strong>{value1?.displayValue ?? "none"}</strong></p>
                </div>

                {/* Deselectable */}
                <div className="box">
                    <p className="subtitle is-5">Deselectable</p>
                    <p className="help mb-2">The plus icon next to the field clears the selection.</p>
                    <Dropdown
                        items={FRUITS}
                        value={value2}
                        placeholder="Select and click again to clear"
                        deselectable
                        onSelect={setValue2}
                    />
                </div>

                {/* Pre-selected */}
                <div className="box">
                    <p className="subtitle is-5">Pre-selected Value</p>
                    <Dropdown
                        items={FRUITS}
                        value={value3}
                        onSelect={setValue3}
                    />
                </div>

                {/* With label */}
                <div className="box">
                    <p className="subtitle is-5">With Label</p>
                    <Dropdown
                        items={FRUITS}
                        value={value4}
                        label={LABEL}
                        placeholder="Select..."
                        onSelect={setValue4}
                    />
                </div>

                {/* With icons */}
                <div className="box">
                    <p className="subtitle is-5">Items with Icons</p>
                    <p className="help mb-2">The icon of an item is clickable too: it selects the item like its caption.</p>
                    <Dropdown
                        items={FRUITS_WITH_ICONS}
                        value={value5}
                        placeholder="Navigate to..."
                        onSelect={setValue5}
                    />
                </div>

                {/* Searchable */}
                <div className="box">
                    <p className="subtitle is-5">Searchable</p>
                    <p className="help mb-2">
                        Type to filter items. Typing keeps the selected value until another item is picked;
                        emptying the search clears the selection.
                    </p>
                    <Dropdown
                        items={MANY_ITEMS}
                        value={value6}
                        placeholder="Search items..."
                        searchable
                        listMaxHeight="200px"
                        noDataByQuery="No items match your search"
                        onSelect={setValue6}
                    />
                    <p className="help mt-2">Selected: <strong>{value6?.displayValue ?? "none"}</strong></p>
                </div>

                {/* Colors & Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Colors</p>
                    <div className="columns">
                        {[
                            ElementColor.Primary,
                            ElementColor.Success,
                            ElementColor.Warning,
                            ElementColor.Danger,
                            ElementColor.Info,
                        ].map(color => (
                            <div key={color} className="column is-2">
                                <Dropdown
                                    items={FRUITS}
                                    placeholder={color}
                                    style={color}
                                />
                            </div>
                        ))}
                    </div>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map(size => (
                        <div key={size} className="mb-3">
                            <p className="help mb-1">{size}</p>
                            <Dropdown
                                items={FRUITS}
                                placeholder={`Size: ${size}`}
                            />
                        </div>
                    ))}
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled</p>
                    <Dropdown
                        items={FRUITS}
                        value={value7}
                        placeholder="Disabled dropdown"
                        disabled
                        onSelect={setValue7}
                    />
                </div>

                {/* Compact */}
                <div className="box">
                    <p className="subtitle is-5">Compact Mode</p>
                    <p className="help mb-2">
                        The trigger shrinks to the width of its content instead of the full width of the
                        container; the list keeps a minimum width.
                    </p>
                    <Dropdown
                        items={FRUITS}
                        placeholder="Compact..."
                        compact
                    />
                </div>

                {/* Uncontrolled with defaultValue */}
                <div className="box">
                    <p className="subtitle is-5">Uncontrolled with defaultValue</p>
                    <p className="help mb-2">
                        Without <code>value</code> the component keeps the selection itself, starting from
                        <code>defaultValue</code>, and <code>onSelect</code> is optional. Passing
                        <code>value</code>, even as <code>undefined</code>, makes it controlled: the trigger then
                        shows only what the prop holds, and a pick is only reported through
                        <code>onSelect</code>.
                    </p>
                    <Dropdown
                        items={FRUITS}
                        defaultValue={FRUITS[1]}
                    />
                </div>

                {/* Keyboard */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard</p>
                    <p className="help mb-2">
                        <kbd>Enter</kbd> or <kbd>Space</kbd> on the trigger opens the list. <kbd>&#8595;</kbd> opens it
                        and moves the focus to the selected item (or the first one), <kbd>&#8593;</kbd> to the last one.
                        The list is a single Tab stop: <kbd>&#8593;</kbd> / <kbd>&#8595;</kbd> move through the items,
                        <kbd>Home</kbd> / <kbd>End</kbd> jump to its edges, <kbd>Enter</kbd> or <kbd>Space</kbd> picks
                        the focused item, <kbd>Esc</kbd> closes the list and returns the focus to the trigger,
                        <kbd>Tab</kbd> leaves it. <kbd>Del</kbd> / <kbd>Backspace</kbd> on the focused trigger of
                        a <code>deselectable</code> dropdown clear the selection.
                    </p>
                    <Dropdown
                        items={FRUITS}
                        defaultValue={FRUITS[2]}
                        deselectable
                        listMaxHeight="200px"
                    />
                    <p className="help mt-2">
                        In the <code>searchable</code> variant <kbd>Enter</kbd> and the arrows in the search field
                        open the list the same way.
                    </p>
                </div>

                {/* Field attributes, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Field attributes, hint and validation</p>
                    <p className="help mb-2">
                        <code>id</code> ties the label, the hint and the validation message to the trigger,
                        <code>name</code> defaults to it and <code>ref</code> points at the trigger. The trigger is
                        a <code>button</code>, so <code>required</code> only marks it with <code>aria-required</code>:
                        the browser does not block a submit.
                    </p>
                    <div className="columns">
                        <div className="column is-6">
                            <Dropdown
                                ref={triggerRef}
                                items={FRUITS}
                                id="demo-dropdown"
                                name="fruit"
                                label={LABEL}
                                required
                                hint={{ content: "The list opens with Enter or Arrow Down" }}
                            />
                            <button
                                type="button"
                                className="button is-small mt-2"
                                onClick={() => triggerRef.current?.focus()}
                            >
                                Focus the trigger
                            </button>
                        </div>
                        <div className="column is-6">
                            <Dropdown
                                items={FRUITS}
                                placeholder="Select a fruit..."
                                validationState={INVALID}
                            />
                        </div>
                    </div>
                    <p className="help mt-2">
                        The hint is read through <code>aria-describedby</code>. Validation messages replace the hint,
                        and the <code>Invalid</code> status adds <code>aria-invalid</code> to the trigger.
                    </p>
                </div>
            </div>
        </section>
    );
};

export default DropdownExamples;
