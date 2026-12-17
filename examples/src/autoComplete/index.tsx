import { FC, FormEvent, useRef, useState } from "react";

import AutoComplete from "@bodynarf/react.components/components/primitives/autoComplete";
import { AutoCompleteItem, ValidationState, ValidationStatus } from "@bodynarf/react.components";

const COUNTRIES: AutoCompleteItem[] = [
    "Afghanistan", "Albania", "Algeria", "Argentina", "Australia", "Austria",
    "Belgium", "Brazil", "Canada", "Chile", "China", "Colombia", "Croatia",
    "Czech Republic", "Denmark", "Egypt", "Finland", "France", "Germany",
    "Greece", "Hungary", "India", "Indonesia", "Iran", "Iraq", "Ireland",
    "Israel", "Italy", "Japan", "Jordan", "Kenya", "Malaysia", "Mexico",
    "Morocco", "Netherlands", "New Zealand", "Nigeria", "Norway", "Pakistan",
    "Peru", "Philippines", "Poland", "Portugal", "Romania", "Russia",
    "Saudi Arabia", "South Africa", "Spain", "Sweden", "Switzerland",
    "Thailand", "Turkey", "Ukraine", "United Kingdom", "United States",
    "Vietnam", "Yemen", "Zimbabwe",
].map((c, i) => ({ id: String(i), label: c }));

const LANGS: AutoCompleteItem[] = [
    { id: "ts", label: "TypeScript", value: "ts" },
    { id: "js", label: "JavaScript", value: "js" },
    { id: "py", label: "Python", value: "py" },
    { id: "rs", label: "Rust", value: "rs" },
    { id: "go", label: "Go", value: "go" },
    { id: "java", label: "Java", value: "java" },
    { id: "cs", label: "C#", value: "cs" },
    { id: "cpp", label: "C++", value: "cpp" },
];

const INVALID: ValidationState = { status: ValidationStatus.Invalid, messages: ["Choose a country from the list"] };

/** All AutoComplete component variations */
const AutoCompleteExamples: FC = () => {
    const [selected1, setSelected1] = useState<AutoCompleteItem | undefined>();
    const [selected2, setSelected2] = useState<AutoCompleteItem | undefined>();
    const [rawValue, setRawValue] = useState("");
    const [isSearching, setIsSearching] = useState(false);
    const [controlledText, setControlledText] = useState("France");
    const [submittedCountry, setSubmittedCountry] = useState("(not submitted)");
    const inputRef = useRef<HTMLInputElement>(null);

    const onCountrySubmit = (event: FormEvent<HTMLFormElement>): void => {
        event.preventDefault();

        setSubmittedCountry(String(new FormData(event.currentTarget).get("country") ?? ""));
    };

    const asyncSearch = (query: string): Promise<AutoCompleteItem[]> => {
        setIsSearching(true);
        return new Promise(resolve => {
            setTimeout(() => {
                setIsSearching(false);
                resolve(COUNTRIES.filter(c => c.label.toLowerCase().includes(query.toLowerCase())).slice(0, 5));
            }, 600);
        });
    };

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">AutoComplete</h1>

                {/* Static list */}
                <div className="box">
                    <p className="subtitle is-5">Static list</p>
                    <p className="help mb-4">Filters <code>items</code> client-side (58 countries).</p>
                    <AutoComplete
                        items={COUNTRIES}
                        placeholder="Search country..."
                        label={{ caption: "Country", horizontal: false }}
                        onSelect={setSelected1}
                    />
                    {selected1 && <p className="help mt-2">Selected: <strong>{selected1.label}</strong></p>}
                </div>

                {/* Separate value */}
                <div className="box">
                    <p className="subtitle is-5">Separate value/label</p>
                    <p className="help mb-4">
                        Each item has a distinct <code>value</code> (language code) separate from its displayed <code>label</code>.
                    </p>
                    <AutoComplete
                        items={LANGS}
                        placeholder="Search language…"
                        onSelect={setSelected2}
                    />
                    {selected2 && <p className="help mt-2">Value: <strong>{selected2.value}</strong>, Label: <strong>{selected2.label}</strong></p>}
                </div>

                {/* maxSuggestions */}
                <div className="box">
                    <p className="subtitle is-5">maxSuggestions</p>
                    <p className="help mb-4">Limits dropdown to 3 results.</p>
                    <AutoComplete
                        items={COUNTRIES}
                        placeholder="Search..."
                        maxSuggestions={3}
                    />
                </div>

                {/* noResultsText */}
                <div className="box">
                    <p className="subtitle is-5">noResultsText</p>
                    <p className="help mb-4">Shown when the query has no matches. Try typing "xyz".</p>
                    <AutoComplete
                        items={COUNTRIES}
                        placeholder="Search..."
                        noResultsText="Nothing found - try a different term"
                    />
                </div>

                {/* Async onSearch */}
                <div className="box">
                    <p className="subtitle is-5">Async onSearch</p>
                    <p className="help mb-4">Simulates a 600 ms server search with a spinner.</p>
                    <AutoComplete
                        onSearch={asyncSearch}
                        isSearching={isSearching}
                        placeholder="Search..."
                    />
                </div>

                {/* onValueChange */}
                <div className="box">
                    <p className="subtitle is-5">onValueChange</p>
                    <p className="help mb-4">
                        Fires while the text is typed, again with the label of the item picked from the list or on
                        leaving the field, and with an empty string when the field is cleared.
                    </p>
                    <AutoComplete
                        items={COUNTRIES}
                        placeholder="Type to see raw value..."
                        onValueChange={setRawValue}
                    />
                    <p className="help mt-2">Raw: <strong>{rawValue || "(empty)"}</strong></p>
                </div>

                {/* Clearable */}
                <div className="box">
                    <p className="subtitle is-5">clearable</p>
                    <p className="help mb-4">Shows a clear button after an item is selected.</p>
                    <AutoComplete
                        items={COUNTRIES}
                        placeholder="Pick a country..."
                        clearable
                    />
                </div>

                {/* defaultValue */}
                <div className="box">
                    <p className="subtitle is-5">defaultValue</p>
                    <p className="help mb-4">Field is pre-filled on mount.</p>
                    <AutoComplete
                        items={COUNTRIES}
                        defaultValue="France"
                    />
                </div>

                {/* Disabled / readonly */}
                <div className="box">
                    <p className="subtitle is-5">Disabled and readonly</p>
                    <div className="columns">
                        <div className="column">
                            <p className="help mb-2">Disabled</p>
                            <AutoComplete items={COUNTRIES} placeholder="Disabled..." disabled defaultValue="Germany" />
                        </div>
                        <div className="column">
                            <p className="help mb-2">Readonly</p>
                            <AutoComplete items={COUNTRIES} placeholder="Readonly..." readonly defaultValue="Spain" />
                        </div>
                    </div>
                </div>

                {/* Custom debounce */}
                <div className="box">
                    <p className="subtitle is-5">Custom debounce (800 ms)</p>
                    <p className="help mb-4">Waits 800 ms after last keystroke before filtering.</p>
                    <AutoComplete
                        items={COUNTRIES}
                        debounce={800}
                        placeholder="Type slowly..."
                    />
                </div>

                {/* Controlled value */}
                <div className="box">
                    <p className="subtitle is-5">Controlled value</p>
                    <p className="help mb-4">
                        <code>value</code> keeps the text of the field in the parent: the field follows it, and edits
                        are only reported through <code>onValueChange</code>. Set it from outside with the buttons.
                    </p>
                    <AutoComplete
                        items={COUNTRIES}
                        value={controlledText}
                        onValueChange={setControlledText}
                        placeholder="Search country..."
                    />
                    <div className="buttons mt-2">
                        <button type="button" className="button is-small" onClick={() => setControlledText("Japan")}>
                            Set to Japan
                        </button>
                        <button type="button" className="button is-small" onClick={() => setControlledText("")}>
                            Clear
                        </button>
                    </div>
                    <p className="help mt-2">Value: <strong>{controlledText || "(empty)"}</strong></p>
                </div>

                {/* Keyboard and ref */}
                <div className="box">
                    <p className="subtitle is-5">Keyboard and ref</p>
                    <p className="help mb-4">
                        The field is a combo box. Tab to it and type: the list opens after the debounce, and focusing
                        the field with text in it searches at once. <kbd>&#8595;</kbd> / <kbd>&#8593;</kbd> move the
                        highlight between the suggestions (<kbd>&#8593;</kbd> from the first one removes it),
                        <kbd>Home</kbd> / <kbd>End</kbd> jump to the edges; the highlighted one is announced through
                        <code>aria-activedescendant</code>. <kbd>Enter</kbd> picks it, <kbd>Esc</kbd> closes the list.
                        Leaving the field with <kbd>Tab</kbd> picks the suggestion equal to the typed text, or the only
                        one of the list that starts with it; when nothing matches, the text stays and the field turns

                        invalid until it is changed. <code>ref</code> points at the <code>input</code>. The highlighted
                        suggestion is scrolled into the list, and a text typed with an input method (CJK) is searched
                        once, when the composition is over. A failed <code>onSearch</code> ends with an empty list
                        and &quot;No results&quot;.
                    </p>
                    <AutoComplete
                        ref={inputRef}
                        items={COUNTRIES}
                        placeholder="Search country..."
                    />
                    <button type="button" className="button is-small mt-2" onClick={() => inputRef.current?.focus()}>
                        Focus the field
                    </button>
                </div>

                {/* Field attributes, hint and validation */}
                <div className="box">
                    <p className="subtitle is-5">Field attributes, hint and validation</p>
                    <p className="help mb-4">
                        <code>id</code> ties the label, the hint and the validation message to the field,
                        <code>name</code> defaults to it. The form receives the text of the field: the label of the
                        picked item. <code>required</code> blocks the submit while the field is empty,
                        <code>autoComplete</code> is <code>off</code> unless it is set. The hint is read through
                        <code>aria-describedby</code>; validation messages replace it, and the <code>Invalid</code>
                        status adds <code>aria-invalid</code>.
                    </p>
                    <form onSubmit={onCountrySubmit}>
                        <AutoComplete
                            label={{ caption: "Country", horizontal: false }}
                            id="demo-autocomplete"
                            name="country"
                            required
                            autoComplete="country-name"
                            items={COUNTRIES}
                            placeholder="Search country..."
                            hint={{ content: "Type a few letters and pick the country from the list" }}
                        />
                        <button type="submit" className="button is-small is-primary mt-2">Submit</button>
                    </form>
                    <p className="help mt-2">
                        Submitted <code>country</code>: <strong>{submittedCountry}</strong>
                    </p>
                    <div className="columns mt-1">
                        <div className="column is-6">
                            <AutoComplete
                                defaultValue="Atlantis"
                                items={COUNTRIES}
                                validationState={INVALID}
                                placeholder="Search country..."
                            />
                        </div>
                        <div className="column is-6">
                            <AutoComplete
                                defaultValue="France"
                                clearable
                                clearTitle="Remove the country"
                                items={COUNTRIES}
                                placeholder="Search country..."
                            />
                        </div>
                    </div>
                    <p className="help mt-2">
                        The clear (×) button of a <code>clearable</code> field appears after an item is picked;
                        <code>clearTitle</code> is its tooltip and accessible name.
                    </p>
                </div>
            </div>
        </section>
    );
};

export default AutoCompleteExamples;
