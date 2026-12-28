import { Button, Text } from "@bodynarf/react.components";
import { useState } from "react";

const App = () => {
    const [name, setName] = useState("");
    const [saved, setSaved] = useState("");
    return (
        <>
            <Text label={{ caption: "Name" }} value={name} onValueChange={setName} />
            <Button caption="Save" disabled={!name} onClick={() => setSaved(name)} />
            <output>{saved}</output>
        </>
    );
};
export default App;
