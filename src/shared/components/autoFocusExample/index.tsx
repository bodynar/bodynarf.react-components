import { FC, ReactNode, useState } from "react";

/** Mount on demand so the demo cannot steal focus or scroll the page on navigation. */
const AutoFocusExample: FC<{ children: ReactNode }> = ({ children }) => {
    const [instance, setInstance] = useState(0);

    return (
        <>
            <button type="button" className="button is-small is-light" onClick={() => setInstance(i => i + 1)}>
                {instance === 0 ? "Mount field" : "Remount field"}
            </button>
            {instance > 0 ? <div key={instance} className="mt-3">{children}</div> : null}
        </>
    );
};

export default AutoFocusExample;
