import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import functionalComponentDefinition from "../functional-component-definition.js";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
    languageOptions: {
        parser: tseslint.parser,
        ecmaVersion: "latest",
        sourceType: "module",
        parserOptions: {
            ecmaFeatures: { jsx: true }
        }
    }
});

ruleTester.run("functional-component-definition", functionalComponentDefinition, {
    valid: [
        "const MyComponent: FC = () => { return <div />; };",
        "const MyComponent: FC<Props> = ({ value }) => { return <div>{value}</div>; };",
        "const MyComponent: React.FC = () => { return <div />; };",
        "const MyComponent = () => <div />;",
        "const helper = () => { return <div />; };",
        "function helper() { return 1; }",
        "function MyComponent({ value }: Props) { return value; }"
    ],

    invalid: [
        {
            name: "a component declared as a function",
            code: "function MyComponent() { return <div />; }",
            errors: [{ messageId: "useFunctionalComponent", data: { componentName: "MyComponent", genericType: "", params: "()" } }]
        },
        {
            name: "the generic is named when the function takes props",
            code: "function MyComponent({ value }: Props) { return <div>{value}</div>; }",
            errors: [
                { messageId: "useFunctionalComponent", data: { componentName: "MyComponent", genericType: "<Props>", params: "(props)" } }
            ]
        },
        {
            name: "a component without FC typing",
            code: "const MyComponent = () => { return <div />; }",
            errors: [{ messageId: "missingFCTyping", data: { componentName: "MyComponent" } }]
        },
        {
            name: "a component without FC typing that returns a condition",
            code: "const MyComponent = ({ value }) => { return value ? <div /> : null; }",
            errors: [{ messageId: "missingFCTyping", data: { componentName: "MyComponent" } }]
        }
    ]
});
