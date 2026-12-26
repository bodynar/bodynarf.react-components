import { useState } from "react";
import { useElementRef, useKeyboardNavigation } from "@bodynarf/react.components/hooks";

const Navigation = () => {
    const containerRef = useElementRef<HTMLDivElement>();
    const [active, setActive] = useState(0);
    const { handleKeyDown } = useKeyboardNavigation({
        containerRef,
        itemSelector: "button",
        orientation: "horizontal",
        loop: true,
    });

    return (
        <div role="toolbar" aria-label="Actions" ref={containerRef} onKeyDown={handleKeyDown}>
            {["Copy", "Move", "Archive"].map((item, index) => (
                <button
                    key={item}
                    className="button"
                    type="button"
                    tabIndex={active === index ? 0 : -1}
                    onFocus={() => setActive(index)}
                >
                    {item}
                </button>
            ))}
        </div>
    );
};

export default Navigation;
