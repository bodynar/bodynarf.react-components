import { FC, useState } from "react";

import { useComponentOutsideClick } from "@bodynarf/react.components/hooks";

import DemoComponentTitleInfoMessage from "@app/sharedComponents/title";
import ComponentUseCase from "@app/sharedComponents/useCase";
import CodeExample from "@app/sharedComponents/codeExample";

/** useComponentOutsideClick hook demo */
const UseComponentOutsideClickPage: FC = () => {
    const [outsideOpen, setOutsideOpen] = useState(false);
    const [outsideClickLog, setOutsideClickLog] = useState("");
    useComponentOutsideClick({
        selector: "#outside-click-demo",
        listening: outsideOpen,
        enabled: outsideOpen,
        onOutsideClick: () => {
            setOutsideClickLog("Clicked outside!");
            setOutsideOpen(false);
        },
    });

    return (
        <section>
            <DemoComponentTitleInfoMessage
                name="useComponentOutsideClick"
                description="Pass one options object. Set listening to subscribe to pointer presses and keyboard clicks. Set enabled to run onOutsideClick for events outside the selector. Both flags must be true."
            />

            <ComponentUseCase
                caption="Basic usage"
                description="Click the button to activate, then click anywhere outside to trigger the outside click handler."
                code={
                    <CodeExample
                        code={[
                            `import { useState } from "react";`,
                            "",
                            `import { useComponentOutsideClick } from "@bodynarf/react.components/hooks";`,
                            "",
                            "const MyComponent = () => {",
                            "    const [open, setOpen] = useState(false);",
                            "",
                            "    useComponentOutsideClick({",
                            '        selector: "#my-component",',
                            "        listening: open,",
                            "        enabled: open,",
                            "        onOutsideClick: () => setOpen(false),",
                            "    });",
                            "",
                            "    return (",
                            `        <div id="my-component">`,
                            "            <button onClick={() => setOpen(true)}>Open</button>",
                            "            {open && <div>Click outside to close</div>}",
                            "        </div>",
                            "    );",
                            "};",
                        ].join("\n")}
                    />
                }
            >
                <div id="outside-click-demo">
                    <button
                        type="button"
                        className={`button is-small ${outsideOpen ? "is-warning" : "is-info"}`}
                        onClick={() => {
                            setOutsideOpen(true);
                            setOutsideClickLog("");
                        }}
                    >
                        {outsideOpen ? "Now click outside me!" : "Click to activate"}
                    </button>
                    {outsideClickLog !== "" &&
                        <span className="tag is-danger is-medium ml-2">
                            {outsideClickLog}
                        </span>
                    }
                </div>
            </ComponentUseCase>
        </section>
    );
};

export default UseComponentOutsideClickPage;
