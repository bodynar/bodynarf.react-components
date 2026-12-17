import { FC, useRef, useState } from "react";

import Multiselect from "@bodynarf/react.components/components/multiselect";
import { ElementColor, LabelConfiguration, MultiselectItem, ValidationState, ValidationStatus } from "@bodynarf/react.components";

function makeNumberedItems(prefix: string, count: number): Array<MultiselectItem> {
    return Array.from({ length: count }, (_, i) => ({
        id: String(i + 1),
        value: `${prefix.toLowerCase()}-${i + 1}`,
        displayValue: `${prefix} ${i + 1}`,
        selected: false,
    }));
}

const COLORS = makeNumberedItems("Color", 120);
const FRAMEWORKS = makeNumberedItems("Framework", 110);
const PRESELECTED = makeNumberedItems("Option", 105).map(
    (it, i) => ({ ...it, selected: i < 5 })
);

const LABEL: LabelConfiguration = { caption: "Pick colors:", horizontal: false };

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["Pick at least one color"] };

const MultiselectExamples: FC = () => {
    const [items1, setItems1] = useState(COLORS);
    const [items2, setItems2] = useState(FRAMEWORKS);
    const [items3, setItems3] = useState(PRESELECTED);
    const [items4, setItems4] = useState(makeNumberedItems("Item", 115));
    const [items5] = useState(makeNumberedItems("Choice", 100));
    const [items6, setItems6] = useState(makeNumberedItems("Color", 120));
    const [items7, setItems7] = useState(
        makeNumberedItems("Language", 100).map(
            (it, i) => ({ ...it, selected: i < 5 })
        )
    );
    const [items8, setItems8] = useState(makeNumberedItems("Department", 110));
    const [items9, setItems9] = useState(
        makeNumberedItems("Category", 105).map(
            (it, i) => ({ ...it, selected: i < 3 })
        )
    );
    const [items10] = useState(makeNumberedItems("City", 60));
    const [controlledSelection, setControlledSelection] = useState<Array<string>>(["1", "3"]);
    const triggerRef = useRef<HTMLElement>(null);

    const [flaggedItems] = useState(() =>
        makeNumberedItems("Fruit", 8).map((it, i) => ({ ...it, selected: i === 0 || i === 7 }))
    );
    const [noSearchItems] = useState(() => makeNumberedItems("Tone", 12));
    const [keyboardItems] = useState(() => makeNumberedItems("Tag", 12));
    const [fieldItems] = useState(() => makeNumberedItems("Color", 24));
    const [invalidItems] = useState(() => makeNumberedItems("Color", 12));
    const [lastChange, setLastChange] = useState("none");

    const toggle = <T extends MultiselectItem>(
        setItems: React.Dispatch<React.SetStateAction<T[]>>,
        item: T,
        selected: boolean,
    ) => setItems(prev => prev.map(it => it.id === item.id ? { ...it, selected } : it));

    const selected1 = items1.filter(i => i.selected).map(i => i.displayValue).join(", ");

    return (
        <section className="section">
            <div className="container bbr-demo-bounded">
                <h1 className="title is-3">Multiselect</h1>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic</p>
                    <Multiselect
                        items={items1}
                        placeholder="Pick colors..."
                        onChange={(item, sel) => toggle(setItems1, item, sel)}
                        onClear={() => setItems1(prev => prev.map(it => ({ ...it, selected: false })))}
                    />
                    <p className="help mt-2">Selected: <strong>{selected1 || "none"}</strong></p>
                    <p className="help">
                        Without <code>value</code> and <code>defaultValue</code> the first selection comes from the
                        <code>selected</code> flags of the items, read once. The component never changes the items:
                        this demo keeps them in its own state through <code>onChange</code>.
                    </p>
                </div>

                {/* With label */}
                <div className="box">
                    <p className="subtitle is-5">With Label</p>
                    <Multiselect
                        items={items2}
                        placeholder="Pick frameworks..."
                        label={LABEL}
                        onChange={(item, sel) => toggle(setItems2, item, sel)}
                        onClear={() => setItems2(prev => prev.map(it => ({ ...it, selected: false })))}
                    />
                </div>

                {/* Pre-selected */}
                <div className="box">
                    <p className="subtitle is-5">Pre-selected Items</p>
                    <Multiselect
                        items={items3}
                        placeholder="Options..."
                        onChange={(item, sel) => toggle(setItems3, item, sel)}
                        onClear={() => setItems3(prev => prev.map(it => ({ ...it, selected: false })))}
                    />
                </div>

                {/* With selection caption */}
                <div className="box">
                    <p className="subtitle is-5">With Selection Caption</p>
                    <p className="help mb-2">Shows a summary text when items are selected.</p>
                    <Multiselect
                        items={items4}
                        placeholder="Select options..."
                        selectionCaption="items selected"
                        onChange={(item, sel) => toggle(setItems4, item, sel)}
                        onClear={() => setItems4(prev => prev.map(it => ({ ...it, selected: false })))}
                    />
                </div>

                {/* Custom search placeholder */}
                <div className="box">
                    <p className="subtitle is-5">Custom Search Placeholder</p>
                    <p className="help mb-2">
                        <code>searchPlaceholder</code> sets the placeholder of the search input inside the dropdown (default is <code>Search...</code>). Open the menu to see it.
                    </p>
                    <Multiselect
                        items={items5}
                        searchable
                        placeholder="Pick choices..."
                        searchPlaceholder="Find a choice..."
                        onChange={() => { }}
                    />
                </div>

                {/* Chips: position "label" */}
                <div className="box">
                    <p className="subtitle is-5">Chips — Inside Label</p>
                    <p className="help mb-2">Selected items shown as removable chips in the input trigger.</p>
                    <Multiselect
                        items={items6}
                        placeholder="Pick colors..."
                        onChange={(item, sel) => toggle(setItems6, item, sel)}
                        onClear={() => setItems6(prev => prev.map(it => ({ ...it, selected: false })))}
                        resultDisplayConfig={{
                            position: "label",
                            style: ElementColor.Primary,
                        }}
                    />
                </div>

                {/* Chips: position "label" — pre-selected, rounded, info */}
                <div className="box">
                    <p className="subtitle is-5">Chips — Inside Label (pre-selected, rounded, info)</p>
                    <Multiselect
                        items={items7}
                        placeholder="Pick languages..."
                        onChange={(item, sel) => toggle(setItems7, item, sel)}
                        onClear={() => setItems7(prev => prev.map(it => ({ ...it, selected: false })))}
                        clearLabel="Clear languages"
                        resultDisplayConfig={{
                            position: "label",
                            style: ElementColor.Info,
                            rounded: true,
                            lightColor: true,
                        }}
                    />
                    <p className="help mt-2">
                        With chips inside the label and <code>onClear</code> set, the (×) button before the chips
                        clears the selection; <code>clearLabel</code> is its title and accessible name
                        (default <code>Clear selection</code>).
                    </p>
                </div>

                {/* Chips: position "belowLabel" */}
                <div className="box">
                    <p className="subtitle is-5">Chips — Below Label</p>
                    <p className="help mb-2">Selection count in the trigger, removable chips below it.</p>
                    <Multiselect
                        items={items8}
                        placeholder="Pick departments..."
                        onChange={(item, sel) => toggle(setItems8, item, sel)}
                        onClear={() => setItems8(prev => prev.map(it => ({ ...it, selected: false })))}
                        resultDisplayConfig={{
                            position: "belowLabel",
                            style: ElementColor.Primary,
                        }}
                    />
                </div>

                {/* Chips: position "belowLabel" — pre-selected + config */}
                <div className="box">
                    <p className="subtitle is-5">Chips — Below Label (pre-selected, custom caption)</p>
                    <Multiselect
                        items={items9}
                        placeholder="Pick categories..."
                        selectionCaption="Selected: {0}"
                        onChange={(item, sel) => toggle(setItems9, item, sel)}
                        onClear={() => setItems9(prev => prev.map(it => ({ ...it, selected: false })))}
                        resultDisplayConfig={{
                            position: "belowLabel",
                            style: ElementColor.Warning,
                            rounded: true,
                            lightColor: true,
                        }}
                    />
                </div>

                {/* Controlled */}
                <div className="box">
                    <p className="subtitle is-5">Controlled (value prop)</p>
                    <Multiselect
                        items={items10}
                        value={controlledSelection}
                        placeholder="Pick cities..."
                        onChange={(item, sel) =>
                            setControlledSelection(prev =>
                                sel
                                    ? [...prev, item.id]
                                    : prev.filter(id => id !== item.id)
                            )
                        }
                        onClear={() => setControlledSelection([])}
                    />
                    <p className="help mt-2">
                        Value: <strong>{controlledSelection.join(", ") || "none"}</strong>
                        <button
                            className="button is-small ml-2"
                            onClick={() => setControlledSelection(["2", "4"])}
                        >
                            Set [&quot;2&quot;, &quot;4&quot;] from outside
                        </button>
                    </p>
                </div>

                {/* Disabled */}
                <div className="box">
                    <p className="subtitle is-5">Disabled</p>
                    <Multiselect
                        disabled
                        items={items5}
                        onChange={() => { }}
                        placeholder="Disabled multiselect"
                    />
                </div>

                {/* Default value */}
                <div className="box">
                    <p className="subtitle is-5">Default value (uncontrolled)</p>
                    <p className="help mb-2">
                        Without <code>value</code> the component keeps the selection itself. It starts from
                        <code>defaultValue</code>, which replaces the <code>selected</code> flags of the items as
                        the source of the first selection, and reports every change through <code>onChange</code>.
                    </p>
                    <Multiselect
                        items={flaggedItems}
                        defaultValue={["2", "4"]}
                        placeholder="Pick fruits..."
                        onChange={(item, selected) =>
                            setLastChange(`${item.displayValue}: ${selected ? "checked" : "unchecked"}`)
                        }
                    />
                    <p className="help mt-2">Last change: <strong>{lastChange}</strong></p>
                </div>

                {/* With the search field */}
                <div className="box">
                    <p className="subtitle is-5">With the search field</p>
                    <p className="help mb-2">
                        The search field above the items is hidden by default: <code>searchable</code> shows it, the
                        same prop as in Dropdown. The search is reset every time the list closes;
                        <code>searchPlaceholder</code> has an effect only while the search is on.
                    </p>
                    <Multiselect
                        searchable
                        items={noSearchItems}
                        placeholder="Pick tones..."
                        onChange={() => { }}
                    />
                </div>

                {/* Keyboard and the clear button */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard and the clear button</p>
                    <p className="help mb-2">
                        <kbd>Enter</kbd> or <kbd>Space</kbd> on the trigger toggles the list. <kbd>&#8595;</kbd> opens
                        it and moves the focus to the first selected item (or the first one), <kbd>&#8593;</kbd> to
                        the last one. The items form a single Tab stop: <kbd>&#8593;</kbd> / <kbd>&#8595;</kbd> move
                        through them, <kbd>Home</kbd> / <kbd>End</kbd> jump to the edges, <kbd>Enter</kbd> or
                        <kbd>Space</kbd> toggles the focused item and keeps the list open, <kbd>Esc</kbd> closes the
                        list and returns the focus to the trigger, <kbd>Tab</kbd> leaves it. This demo has the search
                        field switched off; with it on, <kbd>Tab</kbd> from the trigger lands in the search field.
                    </p>
                    <Multiselect
                        searchable={false}
                        items={keyboardItems}
                        defaultValue={["1"]}
                        placeholder="Pick tags..."
                        listMaxHeight="240px"
                        onChange={() => { }}
                        onClear={() => { }}
                    />
                    <p className="help mt-2">
                        The (×) icon on the trigger appears only when <code>onClear</code> is set and something is
                        selected. It clears the whole selection, as do <kbd>Del</kbd> / <kbd>Backspace</kbd> on the
                        focused trigger. The list opens upward when its height does not fit between the
                        trigger and the bottom of the window: scroll this block to the bottom edge and
                        open it.
                    </p>
                </div>

                {/* Field attributes, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Field attributes, hint and validation</p>
                    <p className="help mb-2">
                        <code>id</code> ties the label, the hint and the validation message to the trigger,
                        <code>name</code> defaults to it and <code>ref</code> points at the trigger. The trigger is
                        a <code>button</code>, so <code>required</code> only marks it with <code>aria-required</code>:
                        the browser does not block a submit. With chips inside the label <code>ref</code> points at
                        the arrow button next to them. Each selected item is submitted with the form from a hidden
                        input under <code>name</code>.
                    </p>
                    <div className="columns">
                        <div className="column is-6">
                            <Multiselect
                                ref={triggerRef}
                                items={fieldItems}
                                id="demo-multiselect"
                                name="colors"
                                label={LABEL}
                                required
                                hint={{ content: "Pick one or more colors" }}
                                onChange={() => { }}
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
                            <Multiselect
                                items={invalidItems}
                                placeholder="Pick colors..."
                                validationState={INVALID}
                                onChange={() => { }}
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

export default MultiselectExamples;
