import { useState } from "react";
import { Toolbar } from "@bodynarf/react.components";

const ToolbarExample = () => {
    const [bold, setBold] = useState(false);

    return (
        <Toolbar ariaLabel="Text format" variant="boxed">
            <button
                type="button"
                className={bold ? "button is-small is-primary" : "button is-small"}
                aria-pressed={bold}
                onClick={() => setBold(!bold)}
            >
                Bold
            </button>
            <Toolbar.Divider />
            <button type="button" className="button is-small" onClick={() => setBold(false)}>Reset</button>
            <span style={{ fontWeight: bold ? "bold" : "normal" }}>Sample</span>
        </Toolbar>
    );
};

export default ToolbarExample;
