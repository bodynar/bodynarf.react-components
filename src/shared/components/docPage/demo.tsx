import type { ComponentType } from "react";
import type { DemoProps } from "./configs";

const files = import.meta.glob<{ default: ComponentType<DemoProps> }>("./examples/*.tsx", { eager: true });
const Demo = ({ name, values, report }: DemoProps & { name: string }) => {
    const Component = files["./examples/" + name + ".tsx"]?.default;
    return Component ? (
        <Component values={values} report={report} />
    ) : (
        <p role="alert">Missing example for {name}.</p>
    );
};
export default Demo;
