import { describe, it } from "node:test";

import { RuleTester } from "eslint";

import tseslint from "typescript-eslint";

import noDuplicateImports from "../no-duplicate-imports.js";

RuleTester.describe = describe;
RuleTester.it = it;

const ruleTester = new RuleTester({
  languageOptions: {
    parser: tseslint.parser,
    ecmaVersion: "latest",
    sourceType: "module",
  },
});

ruleTester.run("no-duplicate-imports", noDuplicateImports, {
  valid: [
    "import { a, b } from \"m\";",
    "import { a } from \"m\";\nimport { b } from \"other\";",
    "import { a, type B } from \"m\";",
  ],

  invalid: [
    {
      name: "named imports are combined",
      code: "import { a } from \"m\";\nimport { b } from \"m\";",
      output: "import { a, b } from \"m\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "a default import and a named one",
      code: "import { a } from \"m\";\nimport Foo from \"m\";",
      output: "import Foo, { a } from \"m\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "a namespace import and a default one",
      code: "import Foo from \"m\";\nimport * as NS from \"m\";",
      output: "import Foo, * as NS from \"m\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "a renamed import keeps its new name",
      code: "import { a as aa } from \"m\";\nimport { b } from \"m\";",
      output: "import { a as aa, b } from \"m\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "quotes and the missing semicolon are taken from the first import",
      code: "import { a } from 'm'\nimport { b } from 'm'\nimport { c } from \"x\";",
      output: "import { a, b } from 'm'\nimport { c } from \"x\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "a blank line before the duplicate goes with it",
      code: "import { a } from \"m\";\n\nimport { b } from \"m\";\nimport { c } from \"x\";",
      output: "import { a, b } from \"m\";\nimport { c } from \"x\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "the duplicates are combined across other imports",
      code: "import { a } from \"m\";\nimport { z } from \"x\";\nimport { b } from \"m\";\nimport { c } from \"m\";\nimport { y } from \"x\";",
      output: "import { a, b, c } from \"m\";\nimport { z, y } from \"x\";",
      errors: [{ messageId: "duplicateImport" }, { messageId: "duplicateImport" }, { messageId: "duplicateImport" }],
    },
    {
      name: "a side effect import and a named one",
      code: "import \"m\";\nimport { a } from \"m\";",
      output: "import { a } from \"m\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "type imports are combined as type imports",
      code: "import type { A } from \"m\";\nimport type { B } from \"m\";",
      output: "import type { A, B } from \"m\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "a type inside a named import stays a type",
      code: "import { type A } from \"m\";\nimport { b } from \"m\";",
      output: "import { type A, b } from \"m\";",
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "a type import and a value one are reported, but not combined",
      code: "import { a } from \"m\";\nimport type { B } from \"m\";",
      output: null,
      errors: [{ messageId: "duplicateImport" }],
    },
    {
      name: "a type import is left alone while the other module is combined",
      code: "import { a } from \"m\";\nimport { p } from \"q\";\nimport type { B } from \"m\";\nimport { r } from \"q\";",
      output: "import { a } from \"m\";\nimport { p, r } from \"q\";\nimport type { B } from \"m\";",
      errors: [{ messageId: "duplicateImport" }, { messageId: "duplicateImport" }],
    },
    {
      name: "a comment before the duplicate stays",
      code: "import { a } from \"m\";\n// note\nimport { b } from \"m\";\nimport { c } from \"x\";",
      output: "import { a, b } from \"m\";\n// note\n\nimport { c } from \"x\";",
      errors: [{ messageId: "duplicateImport" }],
    },
  ],
});
