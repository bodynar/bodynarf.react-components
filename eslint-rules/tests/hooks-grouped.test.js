import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import hooksGrouped from "../hooks-grouped.js";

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

ruleTester.run("hooks-grouped", hooksGrouped, {
    valid: [
        "const MyComponent = () => { const [a, setA] = useState(0); const [b, setB] = useState(1); const x = helper(); return null; };",
        "function MyComponent() { const [a, setA] = useState(0); useEffect(() => {}, []); return null; }",
        "const MyComponent = () => { const [a, setA] = useState(0); useEffect(() => {}, []); const x = helper(); return <div />; };",
        "const MyComponent = () => { return <div />; };",
        "function useValue() { const [a, setA] = useState(0); const [b, setB] = useState(1); return a + b; }",
        "const Button = forwardRef<HTMLButtonElement, Props>((props, ref) => { const [a, setA] = useState(0); useImperativeHandle(ref, () => ({})); return null; });",
        "const helper = () => { const [a, setA] = useState(0); const x = compute(); useId(); return a + x; };",
        {
            name: "a hook before the block of hooks is not a gap",
            code: "const value = useMemo(() => 1, []); const MyComponent = () => { const [a, setA] = useState(0); const [b, setB] = useState(1); return null; };"
        }
    ],

    invalid: [
        {
            name: "a hook after a gap in a component made with forwardRef",
            code: "const Button = forwardRef<HTMLButtonElement, Props>((props, ref) => { const [a, setA] = useState(0); const x = helper(); useId(); return null; });",
            errors: [{ messageId: "hooksNotGrouped", data: { hookName: "useId" } }]
        },
        {
            name: "a hook after a gap in a custom hook",
            code: "function useValue() { const [a, setA] = useState(0); const x = helper(); useId(); return a; }",
            errors: [{ messageId: "hooksNotGrouped", data: { hookName: "useId" } }]
        },
        {
            name: "a statement between two hooks",
            code: "const MyComponent = () => { const [a, setA] = useState(0); const x = helper(); const [b, setB] = useState(1); return null; };",
            errors: [{ messageId: "hooksNotGrouped", data: { hookName: "useState" } }]
        },
        {
            name: "an effect after a gap",
            code: "const MyComponent = () => { const [a, setA] = useState(0); const x = helper(); useEffect(() => {}, [x]); return null; };",
            errors: [{ messageId: "hooksNotGrouped", data: { hookName: "useEffect" } }]
        },
        {
            name: "a function declaration component",
            code: "function MyComponent() { const [a, setA] = useState(0); const x = helper(); useId(); return null; }",
            errors: [{ messageId: "hooksNotGrouped", data: { hookName: "useId" } }]
        }
    ]
});
