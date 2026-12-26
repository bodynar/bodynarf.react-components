import { FC } from "react";
import { Link } from "react-router";

import { Stack, Tag } from "@bodynarf/react.components";

import ComponentUseCase from "@app/sharedComponents/useCase";
import DemoComponentTitleInfoMessage from "@app/sharedComponents/title";
import CodeExample from "@app/sharedComponents/codeExample";

const StackPage: FC = () => (
    <section>
        <DemoComponentTitleInfoMessage
            name="Stack"
            version="1.16"
            baseTypeName="BaseElementProps"
            description={
                <>
                    Stack lays out a vertical column. In 2.0, replace VStack with Stack and HStack with{" "}
                    <Link to="/components/group">Group</Link>. Use <Link to="/components/flexbox">Flexbox</Link>
                    {" "}for a custom direction or wrapping.
                </>
            }
        />

        <ComponentUseCase
            caption="Vertical layout"
            description="Children stretch across the column by default. The default gap is 1rem. Set align to position narrower items along the horizontal axis."
            code={
                <CodeExample
                    code={`import { Stack, Tag } from "@bodynarf/react.components";

<Stack align="flex-start">
    <Tag content="Draft" />
    <Tag content="Ready to review" />
</Stack>`}
                />
            }
        >
            <Stack align="flex-start">
                <Tag content="Draft" />
                <Tag content="Ready to review" />
            </Stack>
        </ComponentUseCase>

        <ComponentUseCase
            caption="gap"
            captionIsCode
            description='Numbers use rem. A gap of 0.5 means 0.5rem. Use gap="8px" for the former eight-pixel default.'
            code={
                <CodeExample
                    code={`import { Stack } from "@bodynarf/react.components";

<Stack gap="8px" align="center">
    <strong>Storage</strong>
    <span>24 GB available</span>
</Stack>`}
                />
            }
        >
            <Stack gap="8px" align="center">
                <strong>Storage</strong>
                <span>24 GB available</span>
            </Stack>
        </ComponentUseCase>

        <ComponentUseCase
            caption="reverse and justify"
            description="Reverse changes the visual order only. Justify distributes free space along the vertical axis when the column has extra height."
            code={
                <CodeExample
                    code={`import { Stack } from "@bodynarf/react.components";

<Stack reverse justify="space-between" className="is-flex-grow-1">
    <span>First in the DOM</span>
    <span>Second in the DOM</span>
</Stack>`}
                />
            }
        >
            <Stack reverse justify="space-between" className="is-flex-grow-1">
                <span>First in the DOM</span>
                <span>Second in the DOM</span>
            </Stack>
        </ComponentUseCase>
    </section>
);

export default StackPage;
