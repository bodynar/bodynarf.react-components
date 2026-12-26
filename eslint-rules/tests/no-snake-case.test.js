import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import noSnakeCase from "../no-snake-case.js";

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

ruleTester.run("no-snake-case", noSnakeCase, {
    valid: [
        "const userId = 1;",
        "const MAX_COUNT = 1;",
        "interface UserModel { id: number; }",
        "type ApiResponse = { id: number };",
        "const item = { id: 1 };"
    ],

    invalid: [
        {
            name: "a variable",
            code: "const user_id = 1;",
            errors: [{ messageId: "noSnakeCase", data: { name: "user_id" } }]
        },
        {
            name: "a member of an interface is reported once",
            code: "interface Props { user_id: number; }",
            errors: [{ messageId: "noSnakeCase", data: { name: "user_id" } }]
        },
        {
            name: "a key of an object is reported once",
            code: "const item = { user_id: 1 };",
            errors: [{ messageId: "noSnakeCase", data: { name: "user_id" } }]
        },
        {
            name: "a property access",
            code: "const id = user.user_id;",
            errors: [{ messageId: "noSnakeCase", data: { name: "user_id" } }]
        },
        {
            name: "a shorthand property is reported once",
            code: "const item = { user_id };",
            errors: [{ messageId: "noSnakeCase", data: { name: "user_id" } }]
        },
        {
            name: "a computed key is a variable",
            code: "const item = { [some_key]: 1 };",
            errors: [{ messageId: "noSnakeCase", data: { name: "some_key" } }]
        },
        {
            name: "an enum",
            code: "enum user_mode { idle }",
            errors: [{ messageId: "noSnakeCaseType", data: { name: "user_mode" } }]
        },
        {
            name: "a type",
            code: "type user_model = { id: number };",
            errors: [{ messageId: "noSnakeCaseType", data: { name: "user_model" } }]
        },
        {
            name: "an interface",
            code: "interface user_model { id: number; }",
            errors: [{ messageId: "noSnakeCaseType", data: { name: "user_model" } }]
        }
    ]
});
