import { List } from "@bodynarf/react.components";

const ListExample = () => {
    return (
        <List type="ordered" start={3} withPadding>
            <List.Item>Review the preview</List.Item>
            <List.Item>Confirm the changes</List.Item>
        </List>
    );
};

export default ListExample;
