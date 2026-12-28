import ts from "typescript";

// The benchmark accepts reviewed, static TSX imports only. This is not a JS sandbox.
export function checkImports(ast, id) {
    function visit(node) {
        if (
            ts.isImportEqualsDeclaration(node) ||
            ts.isImportTypeNode(node) ||
            node.kind === ts.SyntaxKind.ImportKeyword ||
            (ts.isIdentifier(node) && node.text === "require")
        )
            throw Error("Unexpected dynamic dependency " + id);
        if (
            (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
            node.moduleSpecifier &&
            !/^(?:react|react-dom|@bodynarf\/react\.components(?:\/[a-zA-Z/]+)?)$/.test(
                node.moduleSpecifier.text
            )
        )
            throw Error("Unexpected dependency " + id);
        ts.forEachChild(node, visit);
    }
    visit(ast);
}
