import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";

import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import ts from "typescript";

// ESLint does not resolve the `@bbr/*` aliases, so the cycles that go through them are looked for here
const sourcesRoot = fileURLToPath(new URL(".", import.meta.url));
const projectRoot = path.resolve(sourcesRoot, "..");

const config = ts.readConfigFile(path.join(projectRoot, "tsconfig.json"), ts.sys.readFile);
const { options } = ts.parseJsonConfigFileContent(config.config, ts.sys, projectRoot);

const toPosix = (value: string): string => value.split(path.sep).join("/");

const sourceFiles: string[] = [];
const collect = (directory: string): void => {
    for (const entry of readdirSync(directory, { withFileTypes: true })) {
        const entryPath = path.join(directory, entry.name);

        if (entry.isDirectory()) {
            collect(entryPath);
        } else if (/\.tsx?$/.test(entry.name) && !/\.d\.ts$|\.test\.tsx?$/.test(entry.name)) {
            sourceFiles.push(entryPath);
        }
    }
};
collect(sourcesRoot);

type ModuleDeclaration = ts.ImportDeclaration | ts.ExportDeclaration;

// The compiled code keeps an import when it brings at least one value: an erased type is not an edge of the graph
const keepsInCode = (declaration: ModuleDeclaration): boolean => {
    if (ts.isImportDeclaration(declaration)) {
        const clause = declaration.importClause;

        if (clause === undefined) {
            return true;
        }

        const named = clause.namedBindings;

        return (
            !clause.isTypeOnly &&
            (clause.name !== undefined ||
                named === undefined ||
                !ts.isNamedImports(named) ||
                named.elements.some((element) => !element.isTypeOnly))
        );
    }

    const clause = declaration.exportClause;

    return (
        !declaration.isTypeOnly &&
        (clause === undefined || !ts.isNamedExports(clause) || clause.elements.some((element) => !element.isTypeOnly))
    );
};

const imports = new Map<string, Set<string>>();
for (const file of sourceFiles) {
    const sourceFile = ts.createSourceFile(file, readFileSync(file, "utf8"), ts.ScriptTarget.Latest, true);
    const from = toPosix(path.relative(sourcesRoot, file));

    for (const statement of sourceFile.statements) {
        const moduleStatement = statement as ModuleDeclaration;
        const specifier = moduleStatement.moduleSpecifier;

        // An export without a module (`export { value };`) loads nothing
        if (specifier === undefined || !ts.isStringLiteralLike(specifier)) {
            continue;
        }

        const resolved = ts.resolveModuleName(specifier.text, file, options, ts.sys).resolvedModule?.resolvedFileName;

        // The compiler names a resolved file with forward slashes
        const to = resolved === undefined ? "" : toPosix(path.relative(sourcesRoot, path.resolve(resolved)));

        if (to !== "" && to !== from && !to.startsWith("..") && keepsInCode(moduleStatement)) {
            (imports.get(from) ?? imports.set(from, new Set()).get(from)!).add(to);
        }
    }
}

const findCycles = (): string[][] => {
    const order = new Map<string, number>();
    const lowest = new Map<string, number>();
    const stack: string[] = [];
    const cycles: string[][] = [];
    let next = 0;

    const visit = (file: string): void => {
        order.set(file, next);
        lowest.set(file, next);
        next++;

        stack.push(file);

        for (const imported of imports.get(file) ?? []) {
            if (!order.has(imported)) {
                visit(imported);
                lowest.set(file, Math.min(lowest.get(file)!, lowest.get(imported)!));
            } else if (stack.includes(imported)) {
                lowest.set(file, Math.min(lowest.get(file)!, order.get(imported)!));
            }
        }

        if (lowest.get(file) === order.get(file)) {
            const cycle: string[] = [];
            let member = stack.pop()!;

            while (member !== file) {
                cycle.push(member);
                member = stack.pop()!;
            }

            if (cycle.length > 0) {
                cycles.push([file, ...cycle.reverse()]);
            }
        }
    };

    for (const file of imports.keys()) {
        if (!order.has(file)) {
            visit(file);
        }
    }

    return cycles;
};

describe("imports of the sources", () => {
    it("have no cycles", () => {
        const cycles = findCycles();

        expect(cycles.map((cycle) => cycle.join(" -> "))).toEqual([]);
    });
});
