import { Button, ButtonStyle, ElementSize } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    const { caption, icon, style, size, ...flags } = values;
    const appearance = {
        ...flags,
        style: style as ButtonStyle,
        size: size as ElementSize,
        onClick: () => report("onClick")
    };
    if (icon)
        return (
            <Button
                {...appearance}
                icon={{ name: String(icon) }}
                ariaLabel={caption ? undefined : String(icon)}
                caption={String(caption ?? "")}
            />
        );
    return <Button {...appearance} caption={String(caption)} />;
};
export default Example;
