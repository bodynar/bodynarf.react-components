import { useState } from "react";
import { ModalWrapper, Text, Checkbox, Button } from "@bodynarf/react.components";
const App = () => {
    const [open, setOpen] = useState(false);
    const [name, setName] = useState("");
    const [shared, setShared] = useState(false);
    const [saved, setSaved] = useState("");
    return (
        <>
            <Button
                caption="New record"
                onClick={() => {
                    setName("");
                    setShared(false);
                    setOpen(true);
                }}
            />
            <output aria-label="Created record">{saved}</output>
            {open ? (
                <ModalWrapper title="New record" onCloseClick={() => setOpen(false)}>
                    <Text label={{ caption: "Name" }} required value={name} onValueChange={setName} />
                    <Checkbox label={{ caption: "Public" }} checked={shared} onValueChange={setShared} />
                    <Button
                        caption="Create"
                        disabled={!name.trim()}
                        onClick={() => {
                            setSaved(name.trim() + (shared ? " (public)" : ""));
                            setOpen(false);
                        }}
                    />
                </ModalWrapper>
            ) : null}
        </>
    );
};
export default App;
