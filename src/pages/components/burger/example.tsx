import { useState } from "react";
import { Burger } from "@bodynarf/react.components";

const BurgerExample = () => {
    const [open, setOpen] = useState(false);

    return (
        <>
            <Burger opened={open} ariaLabel="Sections" onClick={() => setOpen(!open)} />
            {!!open && <nav aria-label="Sections">Overview · Reports · Settings</nav>}
        </>
    );
};

export default BurgerExample;
