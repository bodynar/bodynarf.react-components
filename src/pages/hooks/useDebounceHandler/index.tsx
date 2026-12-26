import { FC, useCallback } from "react";

import { useDebounceHandler } from "@bodynarf/react.components/hooks";

import DemoComponentTitleInfoMessage from "@app/sharedComponents/title";
import ComponentUseCase from "@app/sharedComponents/useCase";
import CodeExample from "@app/sharedComponents/codeExample";

/** useDebounceHandler hook demo */
const UseDebounceHandlerPage: FC = () => {
    const handleAsyncAction = useCallback(async () => {
        await new Promise(resolve => setTimeout(resolve, 500));
    }, []);
    const [debounceActive, debouncedHandler] = useDebounceHandler(handleAsyncAction, 3000);

    return (
        <section>
            <DemoComponentTitleInfoMessage
                name="useDebounceHandler"
                version="1.15"
                description="Returns a debounced handler that prevents rapid successive calls. Useful for buttons that trigger async operations."
            />

            <ComponentUseCase
                caption="Basic usage"
                description="The hook accepts an async handler and a cooldown in milliseconds. It returns the ready flag, the wrapped handler and the last error. The three-second cooldown starts after success. A failure allows an immediate retry."
                code={
                    <CodeExample
                        code={[
                            `import { useDebounceHandler } from "@bodynarf/react.components/hooks";`,
                            "",
                            "const MyComponent = () => {",
                            "    const handleAsync = async () => {",
                            "        await fetchData();",
                            "    };",
                            "",
                            "    const [isActive, debouncedHandler] = useDebounceHandler(handleAsync, 3000);",
                            "",
                            "    return (",
                            "        <button",
                            "            disabled={!isActive}",
                            "            onClick={debouncedHandler}",
                            "        >",
                            "            {isActive ? 'Click me' : 'Please wait...'}",
                            "        </button>",
                            "    );",
                            "};",
                        ].join("\n")}
                    />
                }
            >
                <div>
                    <button
                        type="button"
                        className={`button ${debounceActive ? "is-primary" : "is-loading"}`}
                        disabled={!debounceActive}
                        onClick={debouncedHandler}
                    >
                        {debounceActive ? "Click me (3s cooldown)" : "Please wait..."}
                    </button>
                </div>
            </ComponentUseCase>
        </section>
    );
};

export default UseDebounceHandlerPage;
