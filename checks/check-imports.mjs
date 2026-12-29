import { resolve } from "node:path";
import ts from "typescript";
import manifest from "@bodynarf/react.components/package.json" with { type: "json" };
if (!manifest.exports || typeof manifest.exports !== "object" || Array.isArray(manifest.exports))
    throw new Error("Expected an export map for " + manifest.name);
const approved = new Set([
    "react",
    "react-dom",
    "react-dom/client",
    manifest.name,
    ...Object.keys(manifest.exports)
        .filter(
            (key) => key.startsWith("./") && key !== "./" && key !== "./package.json" && !key.includes("*")
        )
        .map((key) => manifest.name + key.slice(1))
]);
// Resolve lexical bindings only in this reviewed example. Never load other files for this check.
function localChecker(ast) {
    const options = {
        noLib: true,
        noResolve: true,
        strictNullChecks: true,
        types: [],
        target: ts.ScriptTarget.Latest
    };
    const canonical = ts.sys.useCaseSensitiveFileNames ? (name) => name : (name) => name.toLowerCase();
    const cwd = process.cwd();
    const file = canonical(resolve(cwd, ast.fileName));
    const matches = (name) => canonical(resolve(cwd, name)) === file;
    const host = {
        getSourceFile: (name) => (matches(name) ? ast : undefined),
        fileExists: matches,
        readFile: (name) => (matches(name) ? ast.text : undefined),
        getDefaultLibFileName: () => "",
        getCurrentDirectory: () => cwd,
        getCanonicalFileName: canonical,
        useCaseSensitiveFileNames: () => ts.sys.useCaseSensitiveFileNames,
        getNewLine: () => "\n",
        writeFile: () => {
            throw new Error("Unexpected emit");
        }
    };
    return ts.createProgram([ast.fileName], options, host).getTypeChecker();
}
function isReference(node) {
    if (!ts.isIdentifier(node)) return false;
    const parent = node.parent;
    if (parent && (ts.isTypeQueryNode(parent) || ts.isTypeReferenceNode(parent))) return false;
    if (parent?.name === node && (ts.isInterfaceDeclaration(parent) || ts.isTypeAliasDeclaration(parent)))
        return false;
    if (parent && ts.isBindingElement(parent) && parent.propertyName === node) return false;
    if (parent?.tagName === node && /^[a-z]/.test(node.text)) return false;
    return !(
        parent?.name === node &&
        (ts.isJsxAttribute(parent) ||
            ts.isPropertyAssignment(parent) ||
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
// Accept numeric indexing and keys that resolve to a single literal in the reviewed file.
function propertyName(key, getChecker) {
    const field = ts.skipOuterExpressions(key);
    if (ts.isStringLiteralLike(field) || ts.isNumericLiteral(field)) return field.text;
    const type = getChecker().getTypeAtLocation(field);
    if (type.isStringLiteral()) return type.value;
    if (type.flags & ts.TypeFlags.NumberLike) return "#numeric";
    return undefined;
}
const loaders = new Set([
    "require",
    "getBuiltinModule",
    "createRequire",
    "eval",
    "Function",
    "importScripts",
    "Worker",
    "SharedWorker"
]);
const timers = new Set(["setTimeout", "setInterval"]);
const restrictedProperties = new Set([
    ...loaders,
    "constructor",
    "defaultView",
    "contentWindow",
    "parentWindow",
    "ownerDocument",
    "innerHTML",
    "outerHTML",
    "insertAdjacentHTML",
    "setAttribute",
    "setAttributeNS",
    "getOwnPropertyDescriptor",
    "getOwnPropertyDescriptors",
    "Reflect"
]);
const browserObjects = new Set(["globalThis", "window", "self", "document"]);
const globals = new Set([
    ...browserObjects,
    "fetch",
    "global",
    "module",
    "process",
    "exports",
    "top",
    "parent",
    "frames",
    "opener",
    "location",
    "Reflect"
]);
function isLocal(node, checker) {
    // TypeScript resolves globalThis even without a declaration in the example.
    const symbol = checker.resolveName(node.text, node, ts.SymbolFlags.Value, false);
    return (
        symbol?.declarations?.some((declaration) => declaration.getSourceFile() === node.getSourceFile()) ??
        false
    );
}
function isBooleanFlag(type) {
    const parts = type.isUnion() ? type.types : [type];
    const boolean = (part) => Boolean(part.flags & ts.TypeFlags.BooleanLike);
    return (
        parts.some(boolean) &&
        parts.every((part) => boolean(part) || Boolean(part.flags & ts.TypeFlags.Undefined))
    );
}
function staticTag(tag, getChecker) {
    if (!tag) return undefined;
    let value = ts.skipOuterExpressions(tag);
    if (ts.isIdentifier(value)) {
        const declaration = getChecker().getSymbolAtLocation(value)?.valueDeclaration;
        if (
            !declaration ||
            !ts.isVariableDeclaration(declaration) ||
            !(declaration.parent.flags & ts.NodeFlags.Const) ||
            !declaration.initializer
        )
            return undefined;
        value = ts.skipOuterExpressions(declaration.initializer);
    }
    return ts.isStringLiteralLike(value) ? value.text : undefined;
}
// Timers must receive a callable, never a string of code.
function unsafeTimer(node, getChecker) {
    const call = node.parent;
    if (!ts.isCallExpression(call) || call.expression !== node || !call.arguments.length) return true;
    const callback = ts.skipOuterExpressions(call.arguments[0]);
    return (
        !ts.isArrowFunction(callback) &&
        !ts.isFunctionExpression(callback) &&
        getChecker().getTypeAtLocation(callback).getCallSignatures().length === 0
    );
}

// These are the only global browser operations needed by the reviewed TSX examples.
const viewport = new Set(["innerWidth", "innerHeight"]);
const containers = new Set(["div", "span"]);
function unsafeGlobal(node, getChecker) {
    const access = node.parent;
    if (
        ts.isTypeOfExpression(access) ||
        (ts.isIfStatement(access) && access.expression === node) ||
        (ts.isConditionalExpression(access) && access.condition === node)
    )
        return false;
    if (!browserObjects.has(node.text)) return true;
    if (
        ts.isBinaryExpression(access) &&
        access.left === node &&
        access.operatorToken.kind === ts.SyntaxKind.AmpersandAmpersandToken
    )
        return false;
    if (!ts.isPropertyAccessExpression(access) || access.expression !== node) return true;
    const property = access.name.text;
    // Timer callbacks are checked independently by unsafeTimer.
    if (node.text !== "document") return !viewport.has(property) && !timers.has(property);
    const call = access.parent;
    if (!ts.isCallExpression(call)) return true;
    if (property === "body") {
        return !(
            call.arguments[1] === access &&
            ts.isIdentifier(call.expression) &&
            call.expression.text === "createPortal"
        );
    }
    if (call.expression !== access || call.arguments.length !== 1) return true;
    if (property === "getElementById") return false;
    if (property !== "createElement") return true;
    const tag = staticTag(call.arguments[0], getChecker);
    return !tag || !containers.has(tag.toLowerCase());
}

// A boolean require field is used by form examples.
function unsafeProperty(node, name, getChecker) {
    // A statically boolean field cannot be used as a module loader.
    if (name !== "require") return true;
    let value = node;
    while (ts.isOuterExpression(value.parent) && value.parent.expression === value) value = value.parent;
    if (
        (ts.isCallExpression(value.parent) || ts.isNewExpression(value.parent)) &&
        value.parent.expression === value
    )
        return true;
    const type = getChecker().getTypeAtLocation(node);
    return !isBooleanFlag(type);
}

function loaderAccess(node, getChecker) {
    let name;
    if (ts.isBindingElement(node) && ts.isObjectBindingPattern(node.parent)) {
        const key = node.propertyName ?? node.name;
        name = ts.isComputedPropertyName(key) ? propertyName(key.expression, getChecker) : key.text;
        if (name === "require" && ts.isIdentifier(node.name) && !node.dotDotDotToken) {
            return !isBooleanFlag(getChecker().getTypeAtLocation(node.name));
        }
        return name === undefined || restrictedProperties.has(name) || timers.has(name);
    }
    if (ts.isElementAccessExpression(node)) {
        name = propertyName(node.argumentExpression, getChecker);
        if (name === undefined) return true;
    } else if (ts.isPropertyAccessExpression(node)) name = node.name.text;
    if (isReference(node) && node.text !== "require" && (loaders.has(node.text) || timers.has(node.text))) {
        if (isLocal(node, getChecker())) return false;
        name = node.text;
    }
    if (timers.has(name)) return unsafeTimer(node, getChecker);
    if (isReference(node) && globals.has(node.text) && !isLocal(node, getChecker()))
        return unsafeGlobal(node, getChecker);
    if (name && restrictedProperties.has(name)) return unsafeProperty(node, name, getChecker);
    if (!ts.isCallExpression(node)) return false;
    const callee = ts.skipOuterExpressions(node.expression);
    return ts.isIdentifier(callee) && loaders.has(callee.text);
}
// Bound recursion before collecting metrics on generated TSX.
const maxAstDepth = 256;
// The benchmark accepts reviewed, static TSX imports only. This is not a JS sandbox.
export function checkImports(ast, id) {
    if (
        ast.hasNoDefaultLib ||
        ast.referencedFiles.length ||
        ast.typeReferenceDirectives.length ||
        ast.libReferenceDirectives.length
    )
        throw new Error("Unexpected reference dependency " + id);
    let checker;
    const getChecker = () => (checker ??= localChecker(ast));
    function position(node) {
        const { line, character } = ast.getLineAndCharacterOfPosition(node.getStart(ast));
        return id + ":" + (line + 1) + ":" + (character + 1);
    }
    function visit(node, depth) {
        if (node !== ast && !node.parent) throw new Error("Expected TSX with parent links: " + id);
        if (depth > maxAstDepth) throw new Error("Example nesting limit exceeded: " + position(node));
        if (
            (ts.isMetaProperty(node) && node.keywordToken === ts.SyntaxKind.ImportKeyword) ||
            ts.isImportEqualsDeclaration(node) ||
            ts.isImportTypeNode(node) ||
            node.kind === ts.SyntaxKind.ImportKeyword ||
            node.kind === ts.SyntaxKind.DeclareKeyword ||
            ts.isModuleDeclaration(node) ||
            loaderAccess(node, getChecker) ||
            (isReference(node) && node.text === "require" && !isLocal(node, getChecker()))
        )
            throw new Error(
                "Unexpected dynamic dependency " + position(node) + " (" + ts.SyntaxKind[node.kind] + ")"
            );
        if (
            (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
            node.moduleSpecifier &&
            !approved.has(node.moduleSpecifier.text)
        )
            throw new Error(
                "Unexpected dependency " +
                    position(node.moduleSpecifier) +
                    ": " +
                    JSON.stringify(node.moduleSpecifier.text)
            );
        ts.forEachChild(node, (child) => visit(child, depth + 1));
    }
    visit(ast, 0);
}
