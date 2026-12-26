import { useState } from "react";
import { useElementRef, useIsomorphicLayoutEffect, useMergeRefs } from "@bodynarf/react.components/hooks";

const Field = () => {
    const input = useElementRef<HTMLInputElement>();
    const measured = useElementRef<HTMLInputElement>();
    const ref = useMergeRefs([input, measured]);
    const [width, setWidth] = useState(0);

    useIsomorphicLayoutEffect(() => {
        setWidth(measured.current?.offsetWidth ?? 0);
    }, [measured]);

    return (
        <div>
            <input ref={ref} aria-label="Search" className="input" />
            <button type="button" className="button is-small mt-2" onClick={() => input.current?.focus()}>
                Focus field (initial width {width}px)
            </button>
        </div>
    );
};

export default Field;
