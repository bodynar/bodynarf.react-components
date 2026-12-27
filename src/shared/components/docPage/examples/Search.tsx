import { Search } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values, report }: DemoProps) => {
    return (
        <Search
            caption={String(values.caption)}
            searchType="byButton"
            rounded={!!values.rounded}
            clearable={!!values.clearable}
            onSearch={(q) => report("onSearch", q)}
        />
    );
};
export default Example;
