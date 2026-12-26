import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import optionalPropsLast from "../optional-props-last.js";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
    languageOptions: {
        parser: tseslint.parser,
        ecmaVersion: "latest",
        sourceType: "module"
    }
});

ruleTester.run("optional-props-last", optionalPropsLast, {
    valid: [
        "interface Props { label: string; value?: string; onClick: () => void; onClose?: () => void; }",
        "interface Props { label: string; onClick(): void; onClose?(): void; }",
        "type Props = { label: string; value?: string; };",
        "interface Props { label: string; value?: string; onClose: ActionFn | undefined; }",
        "type ActionFn = () => void; interface Props { label: string; value?: string; onClose: ActionFn | undefined; }",
        "type Name = string; interface Props { name: Name; value?: string; }",
        "type Shade = 'light' | 'dark'; interface Props { shade: Shade; value?: string; }",
        "interface Props { value?: string; onClose: (() => void) | undefined; }"
    ],

    invalid: [
        {
            name: "an optional member before a required one",
            code: "interface Props { value?: string; label: string; }",
            errors: [{ messageId: "wrongMemberOrder" }]
        },
        {
            name: "a required function before an optional member",
            code: "interface Props { onClick: () => void; value?: string; }",
            errors: [{ messageId: "wrongMemberOrder" }]
        },
        {
            name: "an optional function before a required one",
            code: "interface Props { onClose?: () => void; onClick: () => void; }",
            errors: [{ messageId: "wrongMemberOrder" }]
        },
        {
            name: "a required function with undefined in its type goes before optional members",
            code: "interface Props { onClose: (() => void) | undefined; value?: string; }",
            errors: [{ messageId: "wrongMemberOrder" }]
        },
        {
            name: "a type alias of a function declared in the file",
            code: "type OnPick = (id: number) => void; interface Props { onPick: OnPick; value?: string; }",
            errors: [{ messageId: "wrongMemberOrder" }]
        },
        {
            name: "a function type through a union of two aliases",
            code: "type OnPick = () => void; type PickHandler = OnPick | undefined; interface Props { onPick: PickHandler; value?: string; }",
            errors: [{ messageId: "wrongMemberOrder" }]
        },
        {
            name: "a member of a type literal",
            code: "type Props = { value?: string; label: string; };",
            errors: [{ messageId: "wrongMemberOrder" }]
        }
    ]
});
