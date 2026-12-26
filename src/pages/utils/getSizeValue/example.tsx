import { getSizeValue } from "@bodynarf/react.components/utils";

const Sizes = () => (
    <output>
        {getSizeValue(2, "rem")} · {getSizeValue(8, "px")} · {getSizeValue("50%")}
    </output>
);

export default Sizes;
