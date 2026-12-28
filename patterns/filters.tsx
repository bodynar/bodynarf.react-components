import { useState } from "react";
import { DateRangePicker, Multiselect, Search } from "@bodynarf/react.components";
import type { DateRange } from "@bodynarf/react.components";
const records = [
    { name: "Ada", team: "Sales", date: new Date(2026, 0, 5) },
    { name: "Bob", team: "Design", date: new Date(2026, 0, 10) }
];
const teamOptions = [...new Set(records.map((record) => record.team))];
const App = () => {
    const [range, setRange] = useState<DateRange>();
    const [teams, setTeams] = useState<string[]>([]);
    const [query, setQuery] = useState("");
    const term = query.trim().toLowerCase();
    const matches = records.filter(({ date, team, name }) => {
        return (
            (!range?.start || date >= range.start) &&
            (!range?.end || date <= range.end) &&
            (!teams.length || teams.includes(team)) &&
            name.toLowerCase().includes(term)
        );
    });
    return (
        <>
            <DateRangePicker value={range} onChange={setRange} asPopover />
            <Multiselect
                label={{ caption: "Teams" }}
                items={teamOptions.map((team) => ({
                    id: team,
                    displayValue: team,
                    value: team,
                    selected: teams.includes(team)
                }))}
                value={teams}
                onClear={() => setTeams([])}
                onChange={(item, selected) =>
                    setTeams((current) =>
                        selected ? [...new Set([...current, item.id])] : current.filter((id) => id !== item.id)
                    )
                }
            />
            <Search caption="Find" searchType="byTyping" onSearch={setQuery} />
            <output>{matches.map((r) => r.name).join(", ") || "No matches"}</output>
        </>
    );
};
export default App;
