import { useEffect, useRef, useState } from "react";
import { ConfirmDialog, Button } from "@bodynarf/react.components";
const App = () => {
    const [visible, setVisible] = useState(false);
    const [removed, setRemoved] = useState(false);
    const status = useRef<HTMLParagraphElement>(null);
    useEffect(() => {
        if (removed) status.current?.focus();
    }, [removed]);
    return (
        <>
            <p role="status" tabIndex={-1} ref={status}>
                {removed ? "No drafts" : ""}
            </p>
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
