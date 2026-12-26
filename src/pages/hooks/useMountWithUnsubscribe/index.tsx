import { FC, useRef, useState } from "react";

import { useMountWithUnsubscribe } from "@bodynarf/react.components/hooks";

import DemoComponentTitleInfoMessage from "@app/sharedComponents/title";
import ComponentUseCase from "@app/sharedComponents/useCase";
import CodeExample from "@app/sharedComponents/codeExample";
import Log, { LogRef } from "@app/sharedComponents/log";

const channel = new EventTarget();

type SubscriberProps = {
    /** Appends a line to the log of the page */
    onEvent: (message: string) => void;
};

/** Listens to the channel while it is mounted */
const Subscriber: FC<SubscriberProps> = ({ onEvent }) => {
    useMountWithUnsubscribe(() => {
        const listener = () => onEvent("event received");

        channel.addEventListener("message", listener);
        onEvent("subscribed");

        return () => {
            channel.removeEventListener("message", listener);
            onEvent("unsubscribed");
        };
    });

    return (
        <span className="tag is-success is-medium">
            Listening
        </span>
    );
};

/** useMountWithUnsubscribe hook demo */
const UseMountWithUnsubscribePage: FC = () => {
    const logRef = useRef<LogRef>(null);
    const [isMounted, setIsMounted] = useState(false);

    const onEvent = (message: string) => logRef.current?.append(message);

    return (
        <section>
            <DemoComponentTitleInfoMessage
                name="useMountWithUnsubscribe"
                description="Runs a function once when the component mounts, like useMount. If that function returns a function, React runs it on unmount, like the cleanup of an effect: subscribe on mount, unsubscribe on unmount."
            />

            <ComponentUseCase
                caption="Subscribe on mount, unsubscribe on unmount"
                description="Mount the component and send an event: the log shows it. Unmount the component and send again: nobody listens. In development mode StrictMode mounts the component twice, so the log starts with three lines."
                code={
                    <CodeExample
                        code={[
                            `import { useMountWithUnsubscribe } from "@bodynarf/react.components/hooks";`,
                            ``,
                            `const channel = new EventTarget();`,
                            ``,
                            `const Subscriber = ({ onEvent }: { onEvent: (message: string) => void }) => {`,
                            `    useMountWithUnsubscribe(() => {`,
                            `        // runs once on mount`,
                            `        const listener = () => onEvent("event received");`,
                            `        channel.addEventListener("message", listener);`,
                            `        onEvent("subscribed");`,
                            ``,
                            `        // the returned function runs once on unmount`,
                            `        return () => {`,
                            `            channel.removeEventListener("message", listener);`,
                            `            onEvent("unsubscribed");`,
                            `        };`,
                            `    });`,
                            ``,
                            `    return <span>Listening</span>;`,
                            `};`,
                        ].join("\n")}
                    />
                }
            >
                <div className="is-flex" style={{ gap: "8px", flexWrap: "wrap" }}>
                    <button
                        type="button"
                        className={`button is-small ${isMounted ? "is-danger is-outlined" : "is-primary"}`}
                        onClick={() => setIsMounted(!isMounted)}
                    >
                        {isMounted ? "Unmount" : "Mount"}
                    </button>
                    <button
                        type="button"
                        className="button is-small is-light"
                        disabled={!isMounted}
                        onClick={() => channel.dispatchEvent(new Event("message"))}
                    >
                        Send event
                    </button>
                </div>
                <div className="mt-3">
                    {isMounted
                        ? <Subscriber onEvent={onEvent} />
                        : <span className="tag is-light is-medium">Not mounted</span>}
                </div>
                <Log ref={logRef} />
            </ComponentUseCase>
        </section>
    );
};

export default UseMountWithUnsubscribePage;
