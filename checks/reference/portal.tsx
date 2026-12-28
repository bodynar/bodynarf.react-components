import { Button, ModalWrapper } from "@bodynarf/react.components";
import { useState } from "react";

const App = () => {
    const [open, setOpen] = useState(false);
    return (
        <>
            <Button caption="Open" onClick={() => setOpen(true)} />
            {open ? (
                <ModalWrapper title="Details" onCloseClick={() => setOpen(false)}>
                    Hello
                </ModalWrapper>
            ) : null}
        </>
    );
};
export default App;
