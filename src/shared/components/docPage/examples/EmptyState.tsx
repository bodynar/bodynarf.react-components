import { EmptyState } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return <EmptyState title={String(values.title)} compact={!!values.compact} description="Create your first task." />;
};
export default Example;
