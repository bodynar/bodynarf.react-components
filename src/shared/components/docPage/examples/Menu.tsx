import { Menu } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <Menu
            activeItemId={String(values.activeItemId)}
            sections={[
                {
                    items: [
                        { id: "inbox", label: "Inbox" },
                        { id: "drafts", label: "Drafts" }
                    ]
                }
            ]}
            onItemClick={(item) => report("onItemClick", item)}
        />
    );
};
export default Example;
