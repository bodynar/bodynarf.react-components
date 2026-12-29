import { isEntryPoint } from "./entry-point.mjs";
import { versionPattern } from "./load-catalog.mjs";
import ts from "typescript";
import { existsSync, readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const pkg = "@bodynarf/react.components";
const dir = resolve(import.meta.dirname, "../node_modules", pkg);
const read = (file) => readFileSync(file, "utf8");
if (!existsSync(dir + "/package.json")) throw Error("Install " + pkg + " before generating API metadata.");
const manifest = JSON.parse(read(dir + "/package.json"));
const { version, types = manifest.typings } = manifest;
if (typeof types !== "string" || !versionPattern.test(version))
    throw Error("Invalid package version or missing type declarations for " + pkg);
const entry = resolve(dir, types);
const program = ts.createProgram([entry], {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    strict: true,
    skipLibCheck: true,
    types: ["react"]
});
const checker = program.getTypeChecker();
const moduleExports = (file) => {
    const source = program.getSourceFile(file);
    const symbol = source && checker.getSymbolAtLocation(source);
    if (!symbol) throw Error("Cannot resolve declarations for " + file);
    return checker.getExportsOfModule(symbol);
};
const symbols = new Map(
    moduleExports(entry).map((s) => [s.name, s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s])
);
const describe = (symbol) => ts.displayPartsToString(symbol.getDocumentationComment(checker));
const typeName = (type) => checker.typeToString(type, undefined, ts.TypeFormatFlags.NoTruncation);
const alternatives = (type) => (type.isUnion() ? type.types : [type]);
const report = { unresolved: [], missing: [] };

function registry(group) {
    const file = "src/pages/" + group + "/index.tsx";
    const tree = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true);
    const pages = [];
    function visit(node) {
        if (ts.isObjectLiteralExpression(node)) {
            const values = Object.fromEntries(
                node.properties
                    .filter(ts.isPropertyAssignment)
                    .flatMap((p) =>
                        ts.isStringLiteralLike(p.initializer)
                            ? [[p.name.getText(tree), p.initializer.text]]
                            : []
                    )
            );
            if (values.path?.startsWith("/" + group + "/")) {
                const id = values.path.split("/").pop();
                if (!/^[a-zA-Z][\w-]*$/.test(id)) throw Error("Invalid documentation route " + values.path);
                // The route ID differs from the package export for these pages.
                const name =
                    { notification: "NotificationContainer", number: "NumberInput", color: "Color" }[id] ??
                    id[0].toUpperCase() + id.slice(1);
                pages.push({ id, name, path: values.path, description: values.description });
            }
        }
        ts.forEachChild(node, visit);
    }
    visit(tree);
    if (!pages.length) throw Error("Empty registry: " + file);
    return pages;
}

function source(symbol) {
    let node = symbol.declarations?.[0];
    while (node && !ts.isSourceFile(node)) {
        if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return node.name.text;
        node = node.parent;
    }
    return "Props";
}

function property(symbol, owner, path) {
    const type = checker.getTypeOfPropertyOfType(owner, symbol.name) ?? checker.getTypeOfSymbol(symbol);
    const bare = checker.getNonNullableType(type);
    const tags = Object.fromEntries(
        symbol.getJsDocTags(checker).map((t) => [t.name, ts.displayPartsToString(t.text)])
    );
    const description = [describe(symbol), tags.description].filter(Boolean).join(" ");
    if (!description) report.missing.push(path + "." + symbol.name);
    const values = alternatives(bare).flatMap((t) => (t.isLiteral() ? [t.value] : []));
    const signature = bare.getCallSignatures()[0];
    const fields =
        bare.flags & ts.TypeFlags.Object
            ? bare
                  .getProperties()
                  .filter((p) => p.declarations?.some((d) => d.getSourceFile().fileName.includes("@bodynarf/")))
            : [];
    return {
        name: symbol.name,
        type: typeName(type).replace(/ \| undefined$/, ""),
        source: source(symbol),
        description,
        required: !(symbol.flags & ts.SymbolFlags.Optional),
        default: tags.default ?? tags.defaultValue,
        deprecated: tags.deprecated,
        values: values.length ? values : undefined,
        event: signature && /^on[A-Z]/.test(symbol.name) ? checker.signatureToString(signature) : undefined,
        fields: fields.length
            ? fields.map(
                  (p) =>
                      p.name +
                      (p.flags & ts.SymbolFlags.Optional ? "?" : "") +
                      ": " +
                      typeName(checker.getTypeOfSymbol(p))
              )
            : undefined,
        conditions: description
            .split(/\n|(?<=\.)\s+/)
            .filter((s) => /only|requires?|must|when|without|either|ignored/i.test(s))
    };
}

function inspect(type, path, seen = new Set()) {
    if (seen.has(type)) return;
    const parameter = type.getCallSignatures()[0]?.parameters[0];
    if (!parameter) return;
    let props = checker.getTypeOfSymbol(parameter);
    // Generic inline content requirements wrap the real prop constraint.
    if (props.isIntersection() && props.types[0].isTypeParameter()) {
        props = checker.getBaseConstraintOfType(props.types[0]) ?? props;
    }
    const variants = alternatives(props);
    const keys = new Set(variants.flatMap((v) => v.getProperties().map((p) => p.name)));
    const properties = [...keys]
        .filter((k) => k !== "key")
        .map((name) => {
            const owners = variants.filter((v) => v.getProperty(name));
            const first =
                owners.find((v) => typeName(checker.getTypeOfPropertyOfType(v, name)) !== "undefined") ??
                owners[0];
            const symbol = first.getProperty(name);
            // Some forwarded components inline the public alias without its JSDoc.
            const alias = symbols.get(path + "Props");
            const original = alias && checker.getDeclaredTypeOfSymbol(alias).getProperty(name);
            const prop = property(!describe(symbol) && original ? original : symbol, first, path);
            if (variants.length > 1) {
                prop.required = variants.every(
                    (v) => v.getProperty(name) && !(v.getProperty(name).flags & ts.SymbolFlags.Optional)
                );
                prop.variants = variants.map((v) => {
                    const s = v.getProperty(name);
                    if (!s) return null;
                    const t = checker.getTypeOfPropertyOfType(v, name);
                    const literals = alternatives(checker.getNonNullableType(t)).flatMap((option) => {
                        if (option.flags & ts.TypeFlags.BooleanLiteral)
                            return [option.intrinsicName === "true"];
                        return option.isLiteral() ? [option.value] : [];
                    });
                    return { type: typeName(t), literals, required: !(s.flags & ts.SymbolFlags.Optional) };
                });
                const values = [
                    ...new Set(
                        prop.variants
                            .flatMap((v) => v?.literals ?? [])
                            .filter((value) => typeof value !== "boolean")
                    )
                ];
                if (values.length) prop.values = values;
                prop.type =
                    [
                        ...new Set(
                            prop.variants.flatMap((v) =>
                                v && v.type !== "undefined" ? [v.type.replace(/ \| undefined$/, "")] : []
                            )
                        )
                    ].join(" | ") || prop.type;
            }
            return prop;
        });
    const parts = {};
    for (const child of type.getProperties().filter((p) => /^[A-Z]/.test(p.name))) {
        const part = inspect(checker.getTypeOfSymbol(child), path + "." + child.name, new Set([...seen, type]));
        if (part) parts[child.name] = { ...part, description: describe(child) };
    }
    return {
        properties,
        parts,
        constraints: type.getCallSignatures().map((s) => checker.signatureToString(s))
    };
}

function exampleAnchors(page) {
    const path = "src/pages" + page.path.replace("/controls/color", "/controls/colorPicker") + "/index.tsx";
    if (!existsSync(path)) return {};
    const file = ts.createSourceFile(path, read(path), ts.ScriptTarget.Latest, true);
    const anchors = {};
    function visit(node) {
        if (ts.isJsxOpeningElement(node) && node.tagName.getText(file) === "ComponentUseCase") {
            const caption = node.attributes.properties.find(
                (p) => ts.isJsxAttribute(p) && p.name.getText(file) === "caption"
            )?.initializer;
            if (caption && ts.isStringLiteral(caption) && /^\w+$/.test(caption.text)) {
                anchors[caption.text] = caption.text.toLowerCase();
            }
        }
        ts.forEachChild(node, visit);
    }
    visit(file);
    return anchors;
}
const components = [];
for (const page of [...registry("components"), ...registry("controls")]) {
    if (page.id === "animations") {
        const classes = [...read(dir + "/animations.scss").matchAll(/^\.(bbr-[\w-]+)/gm)].map((m) => m[1]);
        if (!classes.length) throw Error("No animation classes in animations.scss");
        components.push({
            ...page,
            kind: "stylesheet",
            importPath: pkg + "/animations.scss",
            classes: [...new Set(classes)]
        });
        continue;
    }
    const symbol = symbols.get(page.name);
    const result = symbol && inspect(checker.getTypeOfSymbol(symbol), page.name);
    if (!result) {
        report.unresolved.push(page);
        continue;
    }
    components.push({
        ...page,
        kind: "component",
        anchors: exampleAnchors(page),
        importPath: pkg,
        jsDoc: describe(symbol),
        ...result
    });
}
export function writeReport() {
    console.log(
        pkg,
        version,
        components.length,
        "pages,",
        report.missing.length,
        "missing descriptions. See api-report.json"
    );
    writeFileSync("api-report.json", JSON.stringify(report, null, 2));
    if (report.unresolved.length) throw Error("Unresolved exports: " + JSON.stringify(report.unresolved));
}
export function publishMetadata() {
    mkdirSync("public", { recursive: true });
    mkdirSync("src/generated", { recursive: true });
    const payload = JSON.stringify({ version, components });
    writeFileSync("src/generated/api-metadata.json", payload);
    writeFileSync("public/api-metadata.json", payload);
}
if (isEntryPoint(import.meta)) {
    writeReport();
    publishMetadata();
}

export { components, version, symbols, checker, describe, inspect, dir, pkg };
