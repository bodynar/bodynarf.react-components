import { FC, ReactNode } from "react";
import { Link } from "react-router";

import PageHead from "@app/sharedComponents/pageHead";
import CodeExample from "@app/sharedComponents/codeExample";

import { ignoreRepeatClick } from "../../shared/utils";

import styles from "./styles.module.scss";

// The lead repeats the description of the route in the registry: an import from there would close a cycle
const lead = "Requirements, the install command, styles, the first component and import advice";

/** What the package asks for, as its package.json lists it under peerDependencies */
type Requirement = {
    /** Packages to install */
    packages: ReadonlyArray<string>;

    /** Version range the package asks for */
    version: string;

    /** What else is needed */
    note?: string;
};

const requirements: ReadonlyArray<Requirement> = [
    { packages: ["react", "react-dom"], version: ">=18.1.0", note: "Use matching versions of React and React DOM." },
    { packages: ["bulma"], version: ">=0.9.4" },
    { packages: ["bootstrap-icons"], version: ">=1.11.3", note: "Also supplies the icons inside controls." },
    { packages: ["@bodynarf/utils"], version: "latest" },
    { packages: ["sass"], version: ">=1.23.0", note: "The application compiles the component styles." },
];

const npmPage = (name: string): string => `https://www.npmjs.com/package/${name}`;

const firstComponent = [
    'import { Button, ButtonStyle } from "@bodynarf/react.components";',
    "",
    'export const Save = () => <Button style={ButtonStyle.Primary} caption="Save" />;',
].join("\n");

const install = [
    "npm install @bodynarf/react.components@2.0.0 @bodynarf/utils bulma bootstrap-icons",
    "npm install -D sass",
].join("\n");

const entryPoint = [
    'import "bulma/css/bulma.min.css";',
    'import "bootstrap-icons/font/bootstrap-icons.css";',
    'import App from "./App";',
].join("\n");

/** Pages to go to from here, with the descriptions of the registry */
const nextPages: ReadonlyArray<{ path: string; caption: string; description: string }> = [
    {
        path: "/components",
        caption: "Components",
        description: "Ready-made React components styled with Bulma, from a button to a table",
    },
    {
        path: "/changelog",
        caption: "Changelog",
        description: "Additions, updates and removals per version of the library",
    },
];

const Code: FC<{ children: string }> = ({ children }) => (
    <code className={styles.code}>{children}</code>
);

/** A part of the page: its number, its title and its body */
const Step: FC<{ number: number; title: string; children: ReactNode }> = ({ number, title, children }) => (
    <section className={styles.step}>
        <h2 className={styles.step__title}>
            <span className={styles.step__number} aria-hidden="true">
                {number}
            </span>
            {title}
        </h2>
        <div className={styles.step__body}>{children}</div>
    </section>
);

/** What the package asks for: a row per peer dependency, its packages as links to npm */
const Requirements: FC = () => (
    <dl className={styles.requirements}>
        {requirements.map(({ packages, version, note }) => (
            <div key={packages.join(" ")} className={styles.requirement}>
                <dt className={styles.requirement__packages}>
                    {packages.map(name => (
                        <a
                            key={name}
                            href={npmPage(name)}
                            target="_blank"
                            rel="noreferrer"
                            aria-label={`${name} on npm (opens in a new tab)`}
                            className={styles.requirement__package}
                        >
                            <Code>{name}</Code>
                        </a>
                    ))}
                </dt>
                <dd className={styles.requirement__detail}>
                    <span className={styles.requirement__version}>{version}</span>
                    {note == null ? null : <span className={styles.requirement__note}>{note}</span>}
                </dd>
            </div>
        ))}
    </dl>
);

const Installation: FC = () => (
    <div className={styles.page}>
        <PageHead title="Installation" lead={lead} />
        <div className={styles.steps}>
            <Step number={1} title="Requirements">
                <p className={styles.text}>
                    BBR.Components 2.0.0 supports React 18.1+ and React 19. The styles use <Code>color-mix()</Code>
                    {" "}and <Code>:has()</Code>. Target Chrome 111+, Firefox 121+ or Safari 16.2+.
                </p>
                <Requirements />
            </Step>
            <Step number={2} title="Install">
                <p className={styles.text}>Run these commands in your React project.</p>
                <div className={styles.frame}>
                    <CodeExample code={install} language="sh" />
                </div>
            </Step>
            <Step number={3} title="Load styles">
                <p className={styles.text}>
                    Import both stylesheets before the application. Each component imports its own SCSS.
                    Enable compilation of styles from dependencies in your bundler. Vite does this by default.
                </p>
                <div className={styles.frame}>
                    <CodeExample code={entryPoint} />
                </div>
                <p className={styles.text}>
                    Load <Code>@bodynarf/react.components/animations.scss</Code> separately for the{" "}
                    <Link to="/components/animations" className={styles.link}>animation classes</Link>.
                </p>
            </Step>
            <Step number={4} title="First component">
                <p className={styles.text}>Once installed, use the components in your project. For example:</p>
                <div className={styles.frame}>
                    <CodeExample code={firstComponent} />
                </div>
                <p className={styles.text}>
                    A detailed description of each component can be found on its{" "}
                    <Link to="/components" className={styles.link}>
                        documentation page
                    </Link>
                    .
                </p>
            </Step>
            <Step number={5} title="Import recommendations">
                <p className={styles.text}>
                    Named imports from the package root and documented component entries both work.
                    For a direct import, use the default export of the component folder.
                </p>
                <div className={styles.frame}>
                    <CodeExample code='import Button from "@bodynarf/react.components/components/button";' />
                </div>
                <p className={styles.text}>
                    For Vite SSR, add <Code>{'ssr: { noExternal: ["@bodynarf/react.components"] }'}</Code>
                    {" "}to the Vite config so the server build processes SCSS too.
                </p>
            </Step>
            <Step number={6} title="Upgrade from 1.16.2">
                <p className={styles.text}>
                    Remove imports of compiled component CSS and the old checkbox stylesheet.
                    Use <Link to="/components/group" className={styles.link}>Group</Link> for rows and{" "}
                    <Link to="/components/stack" className={styles.link}>Stack</Link> for columns.
                    To keep an eight-pixel gap, use <Code>gap=&quot;8px&quot;</Code>. Numeric gaps now use rem.
                </p>
                <p className={styles.text}>
                    Check submitted field names, controlled values and async callbacks in the{" "}
                    <a className={styles.link} href="https://github.com/bodynar/bodynarf.react-components/blob/aaa0ed6/MIGRATION.md">
                        migration guide
                    </a>. Review all 53 breaking changes in the{" "}
                    <Link to="/changelog" className={styles.link}>changelog</Link>.
                </p>
            </Step>
        </div>
        <nav className={styles.next} aria-label="Next pages">
            {nextPages.map(({ path, caption, description }) => (
                <Link key={path} to={path} className={styles["next__link"]} onClick={ignoreRepeatClick}>
                    <span className={styles["next__caption"]}>{caption}</span>
                    <span className={styles["next__description"]}>{description}</span>
                    <i className={`bi bi-arrow-up-right ${styles["next__arrow"]}`} aria-hidden="true" />
                </Link>
            ))}
        </nav>
    </div>
);

export default Installation;
