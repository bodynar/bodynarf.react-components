import { Breadcrumbs } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Breadcrumbs
            separator={values.separator as "arrow" | "dot" | "bullet"}
            items={[
                { caption: "Library", href: "#/components" },
                { caption: "Button", href: "#/components/button" }
            ]}
        />
    );
};
export default Example;
