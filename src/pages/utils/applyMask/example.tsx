import { applyMask, getMaskCaret } from "@bodynarf/react.components/utils";

const Code = () => {
    const input = "1234";
    const result = applyMask("99-99", input);

    return (
        <output>
            {result.rawValue} → {result.value} (caret {getMaskCaret(result, input.length)})
        </output>
    );
};

export default Code;
