import assert from "node:assert/strict";
import { describe, it } from "node:test";

import { Linter, RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import jsxPropsPerLine from "../jsx-props-per-line.js";

RuleTester.describe = describe;
RuleTester.it = it;

const config = {
    plugins: {
        custom: {
            rules: {
                "jsx-props-per-line": jsxPropsPerLine
            }
        }
    },
    languageOptions: {
        parser: tseslint.parser,
        ecmaVersion: "latest",
        sourceType: "module",
        parserOptions: {
            ecmaFeatures: { jsx: true }
        }
    },
    rules: {
        "custom/jsx-props-per-line": "error"
    }
};

const ruleTester = new RuleTester({ languageOptions: config.languageOptions });

ruleTester.run("jsx-props-per-line", jsxPropsPerLine, {
    valid: [
        'const x = <div a="1" bb="2" />;',
        'const x = <div key="k" {...props} a="1" b="2" />;',
        'const x = <div\n    a="1"\n    b="2"\n    bb="3"\n/>;',
        'const x = <div\n    a="1"\n    bb="2"\n/>;',
        'const x = <div\n    key="k"\n\n    a="1"\n/>;',
        'const x = <div\n    {...props}\n\n    a="1"\n/>;',
        'const x = <div\n    key="k"\n\n    {...props}\n\n    a="1"\n    bb="2"\n\n    ccc="3"\n/>;'
    ],

    invalid: [
        { code: 'const x = <div\n    longName="x"\n    a="y" /* keep this with a */\n/>;', output: null, errors: 1 },
        {
            name: "a comment alone does not separate key from props",
            code: 'const x = <div\n    key="k"\n    // title\n    title="a"\n/>;',
            output: null,
            errors: 1
        },
        {
            name: "a comment alone does not split a prop group",
            code: 'const x = <div\n    title="long"\n    // id\n    id="a"\n/>;',
            output: null,
            errors: 1
        },
        {
            name: "tab indentation is preserved",
            code: 'const x = <div\n\tbb="2"\n\ta="1"\n/>;',
            output: 'const x = <div\n\ta="1"\n\tbb="2"\n/>;',
            errors: 1
        },
        {
            name: "props of a group are sorted by length",
            code: 'const x = <div\n    bb="2"\n    a="1"\n/>;',
            output: 'const x = <div\n    a="1"\n    bb="2"\n/>;',
            errors: 1
        },
        {
            name: "every group is sorted by itself",
            code: 'const x = <div\n    bb="2"\n    a="1"\n\n    dddd="4"\n    ccc="3"\n/>;',
            output: 'const x = <div\n    a="1"\n    bb="2"\n\n    ccc="3"\n    dddd="4"\n/>;',
            errors: 1
        },
        {
            name: "key goes first",
            code: 'const x = <div\n    a="1"\n    key="k"\n/>;',
            output: 'const x = <div\n    key="k"\n\n    a="1"\n/>;',
            errors: 1
        },
        {
            name: "key is separated from the other props",
            code: 'const x = <div\n    key="k"\n    a="1"\n/>;',
            output: 'const x = <div\n    key="k"\n\n    a="1"\n/>;',
            errors: 1
        },
        {
            name: "spread precedence is preserved",
            code: 'const x = <div\n    a="1"\n    {...props}\n/>;',
            output: null,
            errors: 1
        },
        {
            name: "a leading spread is not misplaced when only the key is out of place",
            code: 'const x = <div {...props} key="k" />;',
            output: null,
            errors: ["Prop 'key' should be first"]
        },
        {
            name: "key cannot cross a spread",
            code: 'const x = <div\n    a="1"\n    {...props}\n    key="k"\n/>;',
            output: null,
            errors: 1
        },
        {
            name: "duplicate keys are never dropped",
            code: 'const x = <div\n    key="a"\n    key="b"\n/>;',
            output: null,
            errors: 1
        },
        {
            name: "duplicate props retain their precedence",
            code: 'const x = <div\n    id="long"\n    id="a"\n/>;',
            output: null,
            errors: 1
        },
        {
            name: "expression evaluation order is preserved",
            code: "const x = <div\n    title={next()}\n    id={next()}\n/>;",
            output: null,
            errors: 1
        },
        {
            name: "ignored attributes stay in place among namespaced props",
            options: [{ ignoreAriaAttributes: true, ignoreDataAttributes: true }],
            code: 'const x = <svg\n    xml:lang="en"\n    aria-hidden\n    data-test\n    id="x"\n/>;',
            output: 'const x = <svg\n    id="x"\n    aria-hidden\n    data-test\n    xml:lang="en"\n/>;',
            errors: 1
        },
        {
            name: "spread is separated from the other props",
            code: 'const x = <div\n    {...props}\n    a="1"\n/>;',
            output: 'const x = <div\n    {...props}\n\n    a="1"\n/>;',
            errors: 1
        },
        {
            name: "no whitespace-only line is left and the closing bracket stays where it was",
            code: 'const x = (\n    <div\n        className={getClassName(["a", className])}\n        title="title"\n    >\n        {children}\n    </div>\n);',
            output: 'const x = (\n    <div\n        title="title"\n        className={getClassName(["a", className])}\n    >\n        {children}\n    </div>\n);',
            errors: 1
        },
        {
            name: "a prop on the line of the tag goes to a line of its own",
            code: 'const x = <div bb="2"\n    a="1"\n/>;',
            output: 'const x = <div\n    a="1"\n    bb="2"\n/>;',
            errors: 1
        },
        {
            name: "type arguments of the tag are kept",
            code: 'const x = <Foo<string>\n    bb="2"\n    a="1"\n/>;',
            output: 'const x = <Foo<string>\n    a="1"\n    bb="2"\n/>;',
            errors: 1
        },
        {
            name: "a comment between the props is a reason to report without a fix",
            code: 'const x = <div\n    bb="2" // why\n    a="1"\n/>;',
            output: null,
            errors: 1
        },
        {
            name: "key goes first when several props share a line: reported, not fixed",
            code: 'const x = <div className="x" key="k" onClick={() => {}} />;',
            output: null,
            errors: ["Prop 'key' should be first"]
        },
        {
            name: "spread goes first when several props share a line: reported, not fixed",
            code: 'const x = <div className="x" {...props} onClick={() => {}} />;',
            output: null,
            errors: ["Spread props should come first (after 'key' if present)"]
        }
    ]
});

it("keeps the line endings of a CRLF file", () => {
    const source = 'const x = <div\r\n    bb="2"\r\n    a="1"\r\n/>;\r\n';
    const result = new Linter().verifyAndFix(source, config);

    assert.equal(result.output, 'const x = <div\r\n    a="1"\r\n    bb="2"\r\n/>;\r\n');
    assert.equal(result.messages.length, 0);
});
