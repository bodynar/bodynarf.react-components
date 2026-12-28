import { TableOfContents } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <div>
            <TableOfContents
                scrollOffset={+values.scrollOffset}
                items={[
                    { label: "Start", anchor: "start" },
                    { label: "End", anchor: "end" }
                ]}
            />
            <section id="start" style={{ minHeight: 420 }}>
                Introduction
            </section>
            <section id="end">Conclusion</section>
        </div>
    );
};
export default Example;
