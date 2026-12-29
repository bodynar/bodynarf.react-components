import { resolve } from "node:path";
import ts from "typescript";
import manifest from "@bodynarf/react.components/package.json" with { type: "json" };
const approved = new Set([
    "react",
    "react-dom",
    "react-dom/client",
    manifest.name,
    ...Object.keys(manifest.exports ?? {})
        .filter((key) => key.startsWith("./") && key !== "./" && key !== "./package.json" && !key.includes("*"))
        .map((key) => manifest.name + key.slice(1))
]);
// Resolve lexical bindings only in this reviewed example. Never load other files for this check.
function localChecker(ast) {
    const options = { noLib: true, noResolve: true, types: [], target: ts.ScriptTarget.Latest };
    const file = resolve(ast.fileName);
    const matches = (name) => resolve(name) === file;
    const host = {
        getSourceFile: (name) => (matches(name) ? ast : undefined),
        fileExists: matches,
        readFile: (name) => (matches(name) ? ast.text : undefined),
        getDefaultLibFileName: () => "",
        getCurrentDirectory: () => process.cwd(),
        getCanonicalFileName: (name) => name,
        useCaseSensitiveFileNames: () => true,
        getNewLine: () => "\n",
        writeFile: () => {
            throw Error("Unexpected emit");
        }
    };
    return ts.createProgram([ast.fileName], options, host).getTypeChecker();
}
function isReference(node) {
    if (!ts.isIdentifier(node)) return false;
    const parent = node.parent;
    return !(
        parent?.name === node &&
        (ts.isPropertyAssignment(parent) ||
            ts.isMethodDeclaration(parent) ||
            ts.isMethodSignature(parent) ||
            ts.isPropertyDeclaration(parent) ||
            ts.isGetAccessorDeclaration(parent) ||
            ts.isSetAccessorDeclaration(parent) ||
            ts.isEnumMember(parent) ||
            ts.isPropertySignature(parent) ||
            ts.isPropertyAccessExpression(parent))
    );
}
function accessName(node) {
    if (ts.isPropertyAccessExpression(node)) return node.name.text;
    if (ts.isElementAccessExpression(node) && ts.isStringLiteralLike(node.argumentExpression))
        return node.argumentExpression.text;
    return undefined;
}
const loaders = new Set(["require", "getBuiltinModule", "createRequire", "eval", "Function"]);
const globals = new Set(["globalThis", "global", "window", "self", "module", "process"]);
function loaderAccess(node, isLocal) {
    if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent)) {
        const key = node.propertyName ?? node.name;
        const field = ts.isComputedPropertyName(key) ? ts.skipOuterExpressions(key.expression) : key;
        if ((!ts.isComputedPropertyName(key) || ts.isStringLiteralLike(field)) && loaders.has(field.text))
            return true;
    }
    if (
        isReference(node) &&
        (node.text === "eval" || node.text === "Function") &&
        !ts.isTypeReferenceNode(node.parent)
    )
        return true;
    if (isReference(node) && globals.has(node.text) && !isLocal(node)) {
        // Only allow statically named non-loader properties of browser globals.
        const parent = node.parent;
        if (
            parent.expression !== node ||
            !ts.isPropertyAccessExpression(parent) ||
            globals.has(parent.name.text) ||
            parent.name.text === "mainModule" ||
            loaders.has(parent.name.text)
        )
            return true;
    }
    const name = accessName(node);
    if (name && name !== "require" && loaders.has(name)) return true;
    if (!ts.isCallExpression(node)) return false;
    const callee = ts.skipOuterExpressions(node.expression);
    return ts.isIdentifier(callee)
        ? ["require", "createRequire", "getBuiltinModule"].includes(callee.text)
        : accessName(callee) === "require";
}
// The benchmark accepts reviewed, static TSX imports only. This is not a JS sandbox.
export function checkImports(ast, id) {
    if (ast.referencedFiles.length || ast.typeReferenceDirectives.length || ast.libReferenceDirectives.length)
        throw Error("Unexpected reference dependency " + id);
    let checker;
    // TypeScript also resolves the built-in globalThis symbol without any local declaration.
    const isLocal = (node) => {
        const symbol = (checker ??= localChecker(ast)).resolveName(
            node.text,
            node,
            ts.SymbolFlags.Value,
            false
        );
        return symbol?.declarations?.some((declaration) => declaration.getSourceFile() === ast) ?? false;
    };
    function visit(node) {
        if (
            ts.isImportEqualsDeclaration(node) ||
            ts.isImportTypeNode(node) ||
            node.kind === ts.SyntaxKind.ImportKeyword ||
            node.kind === ts.SyntaxKind.DeclareKeyword ||
            ts.isModuleDeclaration(node) ||
            loaderAccess(node, isLocal) ||
            (isReference(node) && node.text === "require" && !isLocal(node))
        )
            throw Error("Unexpected dynamic dependency " + id);
        if (
            (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
            node.moduleSpecifier &&
            !approved.has(node.moduleSpecifier.text)
        )
            throw Error("Unexpected dependency " + id + ": " + JSON.stringify(node.moduleSpecifier.text));
        ts.forEachChild(node, visit);
    }
    visit(ast);
}
