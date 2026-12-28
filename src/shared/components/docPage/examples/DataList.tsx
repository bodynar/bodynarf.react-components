import { DataList } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <DataList reverse={!!values.reverse} withDivider={!!values.withDivider}>
            <DataList.Item>
                <DataList.Label>Name</DataList.Label>
                <DataList.Value>Ada</DataList.Value>
            </DataList.Item>
            <DataList.Item>
                <DataList.Label>Team</DataList.Label>
                <DataList.Value>Design</DataList.Value>
            </DataList.Item>
        </DataList>
    );
};
export default Example;
