import { Group } from "@bodynarf/react.components";

const GroupExample = () => {
    return (
        <Group gap="8px" justify="space-between">
            <strong>Invoice</strong>
            <span className="tag is-success">Paid</span>
            <span>€120</span>
        </Group>
    );
};

export default GroupExample;
