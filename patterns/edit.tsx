import { useState } from "react";
import { SidePanel, Text, Dropdown, Button } from "@bodynarf/react.components";
const teams = ["Design", "Sales"].map((id) => ({ id, displayValue: id, value: id }));
const App = () => {
    const [open, setOpen] = useState(false);
    const [person, setPerson] = useState({ name: "Ada", team: teams[0] });
    const [draft, setDraft] = useState(person);
    return (
        <>
            <output>
                {person.name} · {person.team.id}
            </output>
            <Button
                caption="Edit"
                onClick={() => {
                    setDraft(person);
                    setOpen(true);
                }}
            />
            <SidePanel isOpen={open} onClose={() => setOpen(false)}>
                <SidePanel.Title>Edit record</SidePanel.Title>
                <SidePanel.Body>
                    <Text
                        label={{ caption: "Name" }}
                        value={draft.name}
                        onValueChange={(name) => setDraft({ ...draft, name })}
                    />
                    <Dropdown
                        label={{ caption: "Team" }}
                        items={teams}
                        value={draft.team}
                        onSelect={(team) => {
                            if (team) setDraft({ ...draft, team });
                        }}
                    />
                    <Button
                        caption="Save"
                        disabled={!draft.name.trim()}
                        onClick={() => {
                            setPerson(draft);
                            setOpen(false);
                        }}
                    />
                </SidePanel.Body>
            </SidePanel>
        </>
    );
};
export default App;
