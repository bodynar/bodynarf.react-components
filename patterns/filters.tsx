import { useState } from "react";
import { DateRangePicker, Multiselect, Search } from "@bodynarf/react.components";
import type { DateRange } from "@bodynarf/react.components";
const records = [
    { name: "Ada", team: "Sales", day: 5 },
    { name: "Bob", team: "Design", day: 10 }
];
const App = () => {
    const [range, setRange] = useState<DateRange>();
    const [teams, setTeams] = useState<string[]>([]);
    const [query, setQuery] = useState("");
    const matches = records.filter((r) => {
        const date = new Date(2026, 0, r.day);
        return (
            (!range?.start || date >= range.start) &&
            (!range?.end || date <= range.end) &&
            (!teams.length || teams.includes(r.team)) &&
            r.name.toLowerCase().includes(query.toLowerCase())
        );
    });
    return (
        <>
            <DateRangePicker value={range} onChange={setRange} asPopover />
            <Multiselect
                label={{ caption: "Teams" }}
                items={records.map(({ team }) => ({ id: team, displayValue: team, value: team, selected: false }))}
                value={teams}
                onClear={() => setTeams([])}
                onChange={(item, selected) =>
                    setTeams(selected ? [...teams, item.id] : teams.filter((id) => id !== item.id))
                }
            />
            <Search caption="Find" searchType="byTyping" onSearch={setQuery} />
            <output>{matches.map((r) => r.name).join(", ") || "No matches"}</output>
        </>
    );
};
export default App;
