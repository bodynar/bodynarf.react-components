import { type FC, useState } from "react";
import { Checkbox, Dropdown, Search } from "@bodynarf/react.components";

import "./style.scss";

const options = ["Published", "Archived", "Draft", "IntroductionToBuildingAccessibleOnlineLearningEnvironments"].map((value) => ({
    id: value,
    value,
    displayValue: value
}));

const Controls: FC<{ title: string; theme?: "light" | "dark" }> = ({ title, theme }) => {
    const [active, setActive] = useState(true);
    const [query, setQuery] = useState("");
    return (
        <section className="filter-sample" aria-label={title} data-bbr-theme={active ? theme : undefined}>
            <header>
                <h3>{title}</h3>
                {theme && (
                    <button className="button is-small" type="button" aria-pressed={active} onClick={() => setActive(!active)}>
                        {active ? "Remove theme" : "Restore theme"}
                    </button>
                )}
            </header>
            <Search searchType="byTyping" caption="Find courses" showIcon clearable onSearch={setQuery} />
            <p className="filter-query">{query ? "Search for " + query : "Showing all courses"}</p>
            <Dropdown items={options} label={{ caption: "Status" }} placeholder="Any status" hint={{ content: "Select one status" }} />
            <Dropdown items={options} searchable label={{ caption: "Topic" }} placeholder="Find a topic" noDataByQuery="No matches" />
            <div className="filter-compact">
                <Dropdown items={options} compact placeholder="All topics" />
            </div>
            <fieldset>
                <legend>Selection</legend>
                <Checkbox label={{ caption: "Select row" }} />
                <Checkbox label={{ caption: "Published" }} defaultValue />
                <Checkbox label={{ caption: "Some selected" }} checked={false} indeterminate />
            </fieldset>
            <fieldset>
                <legend>Unavailable</legend>
                <Checkbox label={{ caption: "Not selected" }} disabled />
                <Checkbox label={{ caption: "Selected" }} checked disabled />
                <Checkbox label={{ caption: "Partly selected" }} indeterminate disabled />
            </fieldset>
        </section>
    );
};

const LocalFilters: FC = () => (
    <div className="filter-samples">
        <Controls title="Original" />
        <Controls title="Light" theme="light" />
        <Controls title="Dark" theme="dark" />
    </div>
);

export default LocalFilters;
