import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import propsCamelCase from "../props-camel-case.js";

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

ruleTester.run("props-camel-case", propsCamelCase, {
    valid: [
        "interface Props { userId: string; }",
        "const user = { userId: 1 }; const id = user.userId;",
        "const MyComponent = ({ item }) => <div data-test-id={item} />;",
        "const MAX_COUNT = 1;"
    ],

    invalid: [
        {
            name: "a JSX attribute",
            code: 'const MyComponent = () => <div user_name="x" />;',
            errors: [{ messageId: "propsCamelCase", data: { name: "user_name" } }]
        },
        {
            name: "a member of an interface",
            code: "interface Props { user_id: number; }",
            errors: [{ messageId: "propsCamelCase", data: { name: "user_id" } }]
        },
        {
            name: "a method of an interface",
            code: "interface Props { on_click(): void; }",
            errors: [{ messageId: "propsCamelCase", data: { name: "on_click" } }]
        },
        {
            name: "a member of a type with Api in its name is not excepted",
            code: "type ApiResponse = { user_id: number };",
            errors: [{ messageId: "propsCamelCase", data: { name: "user_id" } }]
        },
        {
            name: "a property access",
            code: "const id = user.user_id;",
            errors: [{ messageId: "propsCamelCase", data: { name: "user_id" } }]
        }
    ]
});
