import { FC, useRef, useState } from "react";

import AlertComponent from "@bodynarf/react.components/components/alert";
import { ElementColor } from "@bodynarf/react.components";

import ComponentUseCase from "@app/sharedComponents/useCase";
import ComponentColorCase from "@app/sharedComponents/colorUse";
import DemoComponentTitleInfoMessage from "@app/sharedComponents/title";
import CodeExample from "@app/sharedComponents/codeExample";
import Log, { LogRef } from "@app/sharedComponents/log";
import SubHeading from "@app/sharedComponents/subHeading";

/** Alert component demo */
const Alert: FC = () => {
    const [closed, setClosed] = useState(false);
    const [dismissed, setDismissed] = useState(false);
    const onCloseLogRef = useRef<LogRef>(null);

    return (
        <section>
            <DemoComponentTitleInfoMessage
                name="Alert"
                version="1.15"
                baseTypeName="BaseElementProps"
                description="A styled message banner for informational, warning or error notices. Supports an optional closable header."
            />

            <ComponentUseCase
                caption="Minimal use"
                description="Provide children content to display inside the alert."
                code={
                    <CodeExample
                        code={[
                            `import Alert from "@bodynarf/react.components/components/alert";`,
                            "",
                            "<Alert>",
                            "    This is a default alert message.",
                            "</Alert>",
                        ].join("\n")}
                    />
                }
            >
                <AlertComponent>
                    This is a default alert message.
                </AlertComponent>
            </ComponentUseCase>

            <SubHeading>Custom component props</SubHeading>

            <ComponentUseCase
                captionIsCode
                caption="children"
                description="Alert body content. Accepts any ReactNode."
                code={
                    <CodeExample
                        code={[
                            `import Alert from "@bodynarf/react.components/components/alert";`,
                            "",
                            "<Alert>",
                            "    <p>Any <strong>ReactNode</strong> can go here.</p>",
                            "</Alert>",
                        ].join("\n")}
                    />
                }
            >
                <AlertComponent>
                    <p>Any <strong>ReactNode</strong> can go here.</p>
                </AlertComponent>
            </ComponentUseCase>

            <ComponentColorCase
                captionIsCode
                caption="style"
                description="Color variant of the alert. Defaults to ElementColor.Info."
                codeProvider={id =>
                    <CodeExample
                        code={[
                            `import { ElementColor } from "@bodynarf/react.components";`,
                            `import Alert from "@bodynarf/react.components/components/alert";`,
                            "",
                            "<Alert",
                            `    style={ElementColor.${id}}`,
                            ">",
                            "    Alert with color variant.",
                            "</Alert>",
                        ].join("\n")}
                    />
                }
                componentProvider={color =>
                    <AlertComponent style={color}>
                        Alert with <strong>{color}</strong> color variant.
                    </AlertComponent>
                }
            />

            <ComponentUseCase
                captionIsCode
                caption="header"
                description="Optional title displayed in a header block above the body."
                code={
                    <CodeExample
                        code={[
                            `import { ElementColor } from "@bodynarf/react.components";`,
                            `import Alert from "@bodynarf/react.components/components/alert";`,
                            "",
                            "<Alert",
                            `    header="Important notice"`,
                            `    style={ElementColor.Warning}`,
                            ">",
                            "    Please review the terms before proceeding.",
                            "</Alert>",
                        ].join("\n")}
                    />
                }
            >
                <AlertComponent header="Important notice" style={ElementColor.Warning}>
                    Please review the terms before proceeding.
                </AlertComponent>
            </ComponentUseCase>

            <ComponentUseCase
                captionIsCode
                caption="closable"
                description="The header shows a close button when onClose is provided and closable is true. Set closable to false to hide it."
                code={
                    <CodeExample
                        code={[
                            `import { ElementColor } from "@bodynarf/react.components";`,
                            `import Alert from "@bodynarf/react.components/components/alert";`,
                            "",
                            `// closable: true (default)`,
                            "<Alert",
                            "    closable",
                            '    onClose={() => console.log("Closed")}',
                            "    header=\"Notice\"",
                            "    style={ElementColor.Info}",
                            ">",
                            "    Closable alert.",
                            "</Alert>",
                            "",
                            `// closable: false`,
                            "<Alert",
                            "    closable={false}",
                            "    header=\"Notice\"",
                            "    style={ElementColor.Info}",
                            ">",
                            "    Non-closable alert.",
                            "</Alert>",
                        ].join("\n")}
                    />
                }
            >
                <div className="is-flex is-flex-direction-column" style={{ gap: "0.75rem" }}>
                    <div>
                        <p className="mb-1 has-text-grey">closable: true (default)</p>
                        {closed ? (
                            <button type="button" className="button" onClick={() => setClosed(false)}>Show alert</button>
                        ) : (
                            <AlertComponent header="Notice" style={ElementColor.Info} closable onClose={() => setClosed(true)}>
                                Close this alert with the header button.
                            </AlertComponent>
                        )}
                    </div>
                    <div>
                        <p className="mb-1 has-text-grey">closable: false</p>
                        <AlertComponent header="Notice" style={ElementColor.Info} closable={false}>
                            Non-closable alert — no close button.
                        </AlertComponent>
                    </div>
                </div>
            </ComponentUseCase>

            <ComponentUseCase
                captionIsCode
                caption="closeLabel"
                description="Accessible aria-label for the close button. Defaults to &quot;Close&quot;."
                code={
                    <CodeExample
                        code={[
                            `import { ElementColor } from "@bodynarf/react.components";`,
                            `import Alert from "@bodynarf/react.components/components/alert";`,
                            "",
                            "<Alert",
                            `    header="Notice"`,
                            `    closeLabel="Dismiss"`,
                            '    onClose={() => console.log("Dismissed")}',
                            `    style={ElementColor.Info}`,
                            ">",
                            "    Alert with custom close button label.",
                            "</Alert>",
                        ].join("\n")}
                    />
                }
            >
                {dismissed ? (
                    <button type="button" className="button" onClick={() => setDismissed(false)}>Show alert</button>
                ) : (
                    <AlertComponent header="Notice" style={ElementColor.Info} closeLabel="Dismiss" onClose={() => setDismissed(true)}>
                        Alert with custom close button aria-label.
                    </AlertComponent>
                )}
            </ComponentUseCase>

            <ComponentUseCase
                captionIsCode
                caption="onClose"
                description="Called when the close button in the header is clicked."
                code={
                    <CodeExample
                        code={[
                            `import { ElementColor } from "@bodynarf/react.components";`,
                            `import Alert from "@bodynarf/react.components/components/alert";`,
                            "",
                            "<Alert",
                            `    header="Closable"`,
                            `    style={ElementColor.Danger}`,
                            `    onClose={() => console.log("closed")}`,
                            ">",
                            "    Click the × to trigger onClose.",
                            "</Alert>",
                        ].join("\n")}
                    />
                }
            >
                <AlertComponent
                    header="Closable"
                    style={ElementColor.Danger}
                    onClose={() => onCloseLogRef.current?.append("onClose fired")}
                >
                    Click the × to trigger onClose.
                </AlertComponent>
                <Log ref={onCloseLogRef} />
            </ComponentUseCase>
        </section>
    );
};

export default Alert;
