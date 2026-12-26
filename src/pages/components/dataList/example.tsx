import { DataList } from "@bodynarf/react.components";

const DataListExample = () => {
    return (
        <DataList withDivider>
            <DataList.Item>
                <DataList.Label>Owner</DataList.Label>
                <DataList.Value>Mira Chen</DataList.Value>
            </DataList.Item>
            <DataList.Item>
                <DataList.Label>Status</DataList.Label>
                <DataList.Value>Active</DataList.Value>
            </DataList.Item>
        </DataList>
    );
};

export default DataListExample;
