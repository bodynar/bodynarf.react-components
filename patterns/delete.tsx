import { useState } from "react";
import { ConfirmDialog, Button } from "@bodynarf/react.components";
const App = () => {
    const [visible, setVisible] = useState(false);
    const [removed, setRemoved] = useState(false);
    return (
        <>
            <p role="status">{removed ? "No drafts" : ""}</p>
            {!removed && (
                <>
                    <Button caption="Delete Plan" onClick={() => setVisible(true)} />
                    <ConfirmDialog
                        title="Delete Plan?"
                        message="This cannot be undone."
                        visible={visible}
                        confirmLabel="Delete"
                        onCancel={() => setVisible(false)}
                        onConfirm={() => {
                            setVisible(false);
                            setRemoved(true);
                        }}
                    />
                </>
            )}
        </>
    );
};
export default App;
