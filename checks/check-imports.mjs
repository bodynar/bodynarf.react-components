import ts from "typescript";
import manifest from "@bodynarf/react.components/package.json" with { type: "json" };
const approved = new Set([
    "react",
    "react-dom",
    "react-dom/client",
    manifest.name,
    ...Object.keys(manifest.exports)
        .filter((key) => key.startsWith("./") && key !== "./" && key !== "./package.json" && !key.includes("*"))
        .map((key) => manifest.name + key.slice(1))
]);
// Resolve lexical bindings only in this reviewed example. Never load other files for this check.
function localChecker(ast) {
    const options = { noLib: true, noResolve: true, types: [], target: ts.ScriptTarget.Latest };
    const host = ts.createCompilerHost(options);
    host.getSourceFile = (name) => (name === ast.fileName ? ast : undefined);
    return ts.createProgram([ast.fileName], options, host).getTypeChecker();
}
function requireReference(node) {
    if (!ts.isIdentifier(node) || node.text !== "require") return false;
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
function loaderAccess(node) {
    const name = accessName(node);
    if (name === "getBuiltinModule" || name === "createRequire") return true;
    if (
        name === "require" &&
        ts.isIdentifier(node.expression) &&
        ["globalThis", "window", "module"].includes(node.expression.text)
    )
        return true;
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
    function visit(node) {
        if (
            ts.isImportEqualsDeclaration(node) ||
            ts.isImportTypeNode(node) ||
            node.kind === ts.SyntaxKind.ImportKeyword ||
            node.kind === ts.SyntaxKind.DeclareKeyword ||
            ts.isModuleDeclaration(node) ||
            loaderAccess(node) ||
            (requireReference(node) &&
                !(checker ??= localChecker(ast)).resolveName("require", node, ts.SymbolFlags.Value, false))
        )
            throw Error("Unexpected dynamic dependency " + id);
        if (
            (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
            node.moduleSpecifier &&
            !approved.has(node.moduleSpecifier.text)
        )
            throw Error("Unexpected dependency " + id);
        ts.forEachChild(node, visit);
    }
    visit(ast);
}
