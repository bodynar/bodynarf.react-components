import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import componentPascalCase from "../component-pascal-case.js";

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

ruleTester.run("component-pascal-case", componentPascalCase, {
    valid: [
        "const MyComponent = () => <div />; const App = () => <MyComponent />;",
        "const MyComponent = forwardRef((props, ref) => <div ref={ref} />); const App = () => <MyComponent />;",
        "const MyComponent = memo(() => <div />); const App = () => <MyComponent />;",
        "function Wrapper() { const Inner = () => <div />; return <Inner />; }",
        {
            name: "an intrinsic element is not a component",
            code: "const App = () => <div><span>x</span><link /><style />{<title>t</title>}</div>;"
        },
        {
            name: "a binding with the name of an intrinsic element does not turn the element into a component",
            code: "const App = ({ label, title }) => { const input = useRef(null); return <label title={title}><input ref={input} />{label}</label>; };"
        },
        {
            name: "a property of an object is not a component",
            code: "const App = ({ item }) => <item.View />;"
        },
        {
            name: "a function that returns JSX is not a component until it is used as a tag",
            code: "const renderAddon = (addon) => <p>{addon}</p>; const App = () => <div>{renderAddon(1)}</div>;"
        },
        {
            name: "a function passed as a callback is not a component",
            code: "const renderItem = (item) => <li key={item} />; const App = ({ items }) => <ul>{items.map(renderItem)}</ul>;"
        },
        {
            name: "a type argument of the tag is kept",
            code: "const MyComponent = () => <div />; const App = () => <MyComponent<string> />;"
        }
    ],

    invalid: [
        {
            name: "an arrow function component",
            code: "const myComponent = () => <div />; const App = () => <myComponent />;",
            errors: [{ messageId: "componentPascalCase", data: { name: "myComponent" } }]
        },
        {
            name: "a component declared with forwardRef",
            code: "const myComponent = forwardRef((props, ref) => <div ref={ref} />); const App = () => <myComponent />;",
            errors: [{ messageId: "componentPascalCase", data: { name: "myComponent" } }]
        },
        {
            name: "an imported component",
            code: 'import myComponent from "./myComponent"; const App = () => <myComponent />;',
            errors: [{ messageId: "componentPascalCase", data: { name: "myComponent" } }]
        },
        {
            name: "a component declared in a nested function",
            code: "const App = ({ items }) => items.map(item => { const row = () => <div />; return <row />; });",
            errors: [{ messageId: "componentPascalCase", data: { name: "row" } }]
        },
        {
            name: "a name with an underscore",
            code: "const My_Component = () => <div />; const App = () => <My_Component />;",
            errors: [{ messageId: "componentPascalCase", data: { name: "My_Component" } }]
        },
        {
            name: "every use of the component is reported",
            code: "const myComponent = () => <div />; const App = () => <div><myComponent /><myComponent /></div>;",
            errors: [
                { messageId: "componentPascalCase", data: { name: "myComponent" } },
                { messageId: "componentPascalCase", data: { name: "myComponent" } }
            ]
        }
    ]
});
