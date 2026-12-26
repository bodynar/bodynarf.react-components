import { FC } from "react";

import CodeExample from "../codeExample";
import Title from "../title";
import ComponentUseCase from "../useCase";

type ExamplePageProps = {
    name: string;
    description: string;
    caption: string;
    source: string;
    example: FC;
};

/** The code shown to readers is the source of the running example. */
const ExamplePage: FC<ExamplePageProps> = ({ name, description, caption, source, example: Example }) => (
    <section>
        <Title name={name} version="2.0" />
        <ComponentUseCase caption={caption} description={description} code={<CodeExample code={source.trim()} />}>
            <Example />
        </ComponentUseCase>
    </section>
);

export default ExamplePage;
