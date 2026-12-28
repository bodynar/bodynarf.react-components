import { useEffect, useRef, useState } from "react";
import { Dropzone, Progress, NotificationContainer, useNotification } from "@bodynarf/react.components";
const Upload = () => {
    const { add } = useNotification();
    const [progress, setProgress] = useState(0);
    const timer = useRef<number | undefined>(undefined);
    useEffect(() => () => window.clearTimeout(timer.current), []);
    return (
        <>
            <NotificationContainer />
            <Dropzone
                accept=".pdf"
                text="Select a PDF"
                disabled={progress > 0 && progress < 100}
                onReject={() => add({ content: "PDF required" })}
                onValueChange={(files) => {
                    window.clearTimeout(timer.current);
                    if (!files.length) {
                        setProgress(0);
                        return;
                    }
                    setProgress(50);
                    timer.current = window.setTimeout(() => {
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
