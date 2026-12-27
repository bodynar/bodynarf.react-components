import { FC, useState } from "react";

import Search from "@bodynarf/react.components/components/search";
import { ElementSize } from "@bodynarf/react.components";

import LocalFilters from "./themes";

const SearchExamples: FC = () => {
    const [query1, setQuery1] = useState("");
    const [query2, setQuery2] = useState("");
    const [controlled, setControlled] = useState("react");
    const [controlledButton, setControlledButton] = useState("react");
    const [searchedButton, setSearchedButton] = useState<string | undefined>(undefined);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Search</h1>

                <h2 className="subtitle">Local filters</h2>
                <LocalFilters />

                {/* By typing */}
                <div className="box">
                    <p className="subtitle is-5">Search by Typing</p>
                    <p className="help mb-2">
                        Fires <code>onSearch</code> on each keystroke.
                    </p>
                    <Search searchType="byTyping" caption="Search..." onSearch={setQuery1} />
                    <p className="help mt-2">
                        Query: <strong>{query1 || "(empty)"}</strong>
                    </p>
                </div>

                {/* By button */}
                <div className="box">
                    <p className="subtitle is-5">Search by Button</p>
                    <p className="help mb-2">
                        Calls <code>onSearch</code> when the button is clicked or Enter is pressed in the field. Typing alone is reported
                        through <code>onValueChange</code>
                    </p>
                    <Search searchType="byButton" caption="Search..." onSearch={setQuery2} />
                    <p className="help mt-2">
                        Query: <strong>{query2 || "(empty)"}</strong>
                    </p>
                </div>

                {/* Controlled value with the button */}
                <div className="box">
                    <p className="subtitle is-5">Controlled Value, by Button</p>
                    <p className="help mb-2">
                        A controlled <code>value</code> works with the button type too: every edit comes to the parent through{" "}
                        <code>onValueChange</code>, so the field follows the typing;
                        <code>onSearch</code> gets the current text by the button or Enter
                    </p>
                    <Search
                        searchType="byButton"
                        caption="Search..."
                        value={controlledButton}
                        onValueChange={setControlledButton}
                        onSearch={setSearchedButton}
                    />
                    <p className="help mt-2">
                        Value: <strong>{controlledButton || "(empty)"}</strong>; searched:{" "}
                        <strong>{searchedButton ?? "(nothing yet)"}</strong>
                    </p>
                </div>

                {/* Custom button caption */}
                <div className="box">
                    <p className="subtitle is-5">Custom Button Caption</p>
                    <Search
                        searchType="byButton"
                        caption="Enter product name..."
                        searchButtonCaption="Find"
                        searchButtonTitle="Search products"
                        onSearch={() => {}}
                    />
                    <p className="help mt-2">
                        <code>caption</code> is both the placeholder and the accessible name of the field;
                        <code>id</code>, <code>name</code>, <code>required</code>, <code>onFocus</code>, <code>onBlur</code> and{" "}
                        <code>ref</code> work as in the other fields
                    </p>
                </div>

                {/* With icon */}
                <div className="box">
                    <p className="subtitle is-5">With Icon</p>
                    <Search searchType="byTyping" caption="Search with icon..." showIcon onSearch={() => {}} />
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((size) => (
                        <div key={size} className="mb-3">
                            <p className="help mb-1">{size}</p>
                            <Search searchType="byTyping" caption={`Size: ${size}`} size={size} onSearch={() => {}} />
                        </div>
                    ))}
                </div>

                {/* Rounded */}
                <div className="box">
                    <p className="subtitle is-5">Rounded</p>
                    <Search searchType="byTyping" caption="Rounded search..." rounded onSearch={() => {}} />
                </div>

                {/* Default value */}
                <div className="box">
                    <p className="subtitle is-5">Default Value</p>
                    <Search searchType="byTyping" caption="Search..." defaultValue="react" onSearch={() => {}} />
                </div>

                {/* Controlled value */}
                <div className="box">
                    <p className="subtitle is-5">Controlled Value</p>
                    <p className="help mb-2">
                        The <code>value</code> prop is driven by the state of the parent: with <code>byTyping</code> every edit comes
                        through <code>onSearch</code> (and <code>onValueChange</code>).
                    </p>
                    <Search searchType="byTyping" caption="Search..." value={controlled} onSearch={setControlled} />
                    <p className="help mt-2">
                        Value: <strong>{controlled || "(empty)"}</strong>
                    </p>
                    <button type="button" className="button is-small mt-1" onClick={() => setControlled("react")}>
                        Set from parent
                    </button>
                </div>

                {/* Clearable */}
                <div className="box">
                    <p className="subtitle is-5">Clearable</p>
                    <p className="help mb-2">
                        <code>clearable</code> shows the clear button while the field has a value, instead of the native one of the browser.
                        The focus stays in the field after clearing;
                        <code>clearTitle</code> is the name of the button
                    </p>
                    <div className="columns">
                        <div className="column is-6">
                            <Search searchType="byTyping" caption="Search..." defaultValue="react" clearable onSearch={() => {}} />
                        </div>
                        <div className="column is-6">
                            <Search
                                searchType="byTyping"
                                caption="Search..."
                                defaultValue="react"
                                clearable
                                clearTitle="Clear the query"
                                onSearch={() => {}}
                            />
                        </div>
                    </div>
                </div>

                {/* Disabled / Loading */}
                <div className="box">
                    <p className="subtitle is-5">Disabled &amp; Loading</p>
                    <div className="mb-3">
                        <p className="help mb-1">Disabled</p>
                        <Search searchType="byTyping" caption="Disabled..." disabled onSearch={() => {}} />
                    </div>
                    <div>
                        <p className="help mb-1">Loading</p>
                        <Search searchType="byTyping" caption="Loading..." isLoading onSearch={() => {}} />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default SearchExamples;
