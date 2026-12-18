import js from "@eslint/js";

import { globalIgnores } from "eslint/config";

import pluginA11y from "eslint-plugin-jsx-a11y";
import reactHooks from "eslint-plugin-react-hooks";
import reactRefresh from "eslint-plugin-react-refresh";
import tseslint from "typescript-eslint";
import pluginImport from "eslint-plugin-import";
import pluginReact from "eslint-plugin-react";
import prettierConfig from "eslint-config-prettier";

import customRules from "./eslint-rules/index.js";

export default tseslint.config([
    globalIgnores(["dist"]),
    {
        files: ["**/*.{ts,tsx}"],
        plugins: {
            react: pluginReact,
            custom: customRules,
            "jsx-a11y": pluginA11y
        },
        extends: [
            js.configs.recommended,
            tseslint.configs.recommended,
            reactHooks.configs["recommended-latest"],
            reactRefresh.configs.vite,
            pluginImport.flatConfigs.react,
            pluginReact.configs.flat.all,
            // Goes last: it only turns off the rules that Prettier answers for
            prettierConfig
        ],
        languageOptions: {
            parserOptions: {
                ecmaFeatures: {
                    jsx: true
                }
            }
        },
        rules: {
            "react/no-multi-comp": 0,
            "react/react-in-jsx-scope": 0,
            "no-unused-vars": 0,
            "react/jsx-no-literals": 0,
            "react/no-set-state": 0,
            "react/require-optimization": 0,
            "react/jsx-max-depth": [1, { max: 7 }],
            "react/jsx-sort-props": 0,
            "react/jsx-props-no-spreading": 0,
            "react/require-default-props": 0,
            "react/prefer-read-only-props": 0,
            "react/forbid-component-props": 0,
            "react/hook-use-state": 0,
            "react/jsx-no-bind": 0,
            "react/no-unstable-nested-components": 0,
            "react/function-component-definition": [2, { namedComponents: "arrow-function" }],
            "react/jsx-filename-extension": [
                "warn",
                {
                    extensions: [".tsx"]
                }
            ],
            "react/prop-types": 0,
            "react-hooks/rules-of-hooks": "error",
            "react-hooks/exhaustive-deps": [
                "error",
                {
                    additionalHooks: "(useIsomorphicLayoutEffect)"
                }
            ],
            "custom/jsx-props-per-line": [
                "error",
                {
                    ignoreDataAttributes: false,
                    ignoreAriaAttributes: false
                }
            ],
            "custom/optional-props-last": "warn",
            "custom/hooks-grouped": "warn",
            "custom/functional-component-definition": "error",
            "import/no-duplicates": "error",
            "custom/no-snake-case": "error",
            "custom/component-pascal-case": "error",
            "custom/props-camel-case": "error",
            "jsx-a11y/click-events-have-key-events": "error",
            "jsx-a11y/no-static-element-interactions": [
                "error",
                {
                    // Focus and hover tracking and the keys taken for the children are not an interaction of the element itself
                    handlers: ["onClick", "onMouseDown", "onMouseUp", "onTouchStart", "onTouchEnd"],
                    // A role set through an expression, like `role={isClickable ? "button" : undefined}`, is trusted
                    allowExpressionValues: true
                }
            ]
        },
        settings: {
            react: {
                version: "detect"
            }
        }
    },
    {
        // Demo sandbox — JSX formatting rules are relaxed there
        files: ["examples/**/*.{ts,tsx}"],
        rules: {
            "custom/jsx-props-per-line": "off",
            "react/jsx-no-leaked-render": "off",
            "react/no-unescaped-entities": "off",
            "react/button-has-type": "off",
            "react/no-array-index-key": "off",
            "react/jsx-handler-names": "off",
            "react/jsx-max-depth": "off",
            "react/self-closing-comp": "off"
        }
    }
]);
