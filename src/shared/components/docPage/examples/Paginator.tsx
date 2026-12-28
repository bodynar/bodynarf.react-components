import { Paginator } from "@bodynarf/react.components";
import { useState } from "react";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    const [page, setPage] = useState(1);
    return (
        <Paginator
            count={Math.max(1, +values.count)}
            currentPage={page}
            rounded={!!values.rounded}
            onPageChange={setPage}
        />
    );
};
export default Example;
