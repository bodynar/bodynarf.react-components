import { useStableId } from "@bodynarf/react.components/hooks";
import { getFieldAriaAttributes, getFieldHintId } from "@bodynarf/react.components/utils";

const EmailField = () => {
    const id = useStableId();
    const hint = { content: "Use your work email." };

    return (
        <div>
            <label htmlFor={id}>Email</label>
            <input id={id} type="email" className="input" {...getFieldAriaAttributes(id, { hint })} />
            <small id={getFieldHintId(id)}>{hint.content}</small>
        </div>
    );
};

export default EmailField;
