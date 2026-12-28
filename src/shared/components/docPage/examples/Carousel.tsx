import { Carousel } from "@bodynarf/react.components";
import type { DemoProps } from "../configs";

const Example = ({ values }: DemoProps) => {
    return (
        <div style={{ width: "100%" }}>
            <Carousel
                items={[
                    { key: "one", children: "Spring" },
                    { key: "two", children: "Summer" }
                ]}
                showDots={!!values.showDots}
                loop={!!values.loop}
            />
        </div>
    );
};
export default Example;
