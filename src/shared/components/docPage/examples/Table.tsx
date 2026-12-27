import { Table } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <Table
            headings={[
                { caption: "Name", sortable: false },
                { caption: "Team", sortable: false }
            ]}
            hasBorder={!!values.hasBorder}
            zebra={!!values.zebra}
            narrow={!!values.narrow}
        >
            <tr>
                <td>Ada</td>
                <td>Design</td>
            </tr>
            <tr>
                <td>Eve</td>
                <td>Sales</td>
            </tr>
        </Table>
    );
};
export default Example;
