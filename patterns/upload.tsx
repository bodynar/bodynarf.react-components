import { useState } from "react";
import { Dropzone, Progress, NotificationContainer, useNotification } from "@bodynarf/react.components";
const Upload = () => {
    const { add } = useNotification();
    const [progress, setProgress] = useState(0);
    return (
        <>
            <NotificationContainer />
            <Dropzone
                accept=".pdf"
                text="Select a PDF"
                disabled={progress === 50}
                onReject={() => add({ content: "PDF required" })}
                onValueChange={(files) => {
                    if (!files.length) return;
                    setProgress(50);
                    window.setTimeout(() => {
                        setProgress(100);
                        add({ content: "Upload complete" });
                    }, 350);
                }}
            />
            <Progress value={progress} title="Upload progress" />
        </>
    );
};
const App = () => {
    return (
        <NotificationContainer.Provider>
            <Upload />
        </NotificationContainer.Provider>
    );
};
export default App;
