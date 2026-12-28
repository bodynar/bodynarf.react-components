import { NotificationContainer, useNotification } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Notice = ({ content }: { content: string }) => {
    const { add } = useNotification();
    return (
        <>
            <NotificationContainer />
            <button type="button" onClick={() => add({ content: content })}>
                Notify
            </button>
        </>
    );
};
const Example = ({ values }: DemoProps) => {
    return (
        <NotificationContainer.Provider>
            <Notice content={String(values.content)} />
        </NotificationContainer.Provider>
    );
};
export default Example;
