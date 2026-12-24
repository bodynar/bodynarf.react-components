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
    { packages: ["react", "react-dom"], version: ">=18.1.0" },
    { packages: ["bulma"], version: ">=0.9.4", note: "Import the styles in the parent container." },
    { packages: ["@bodynarf/utils"], version: "latest" },
];

/** A style package which one component needs */
type StylePackage = {
    /** Name of the component and the page which documents it */
    component: string;
    path: string;

    /** Name of the package */
    name: string;

    /** Page of the package */
    href: string;

    /** Command which installs the package */
    command: string;
};

const stylePackages: ReadonlyArray<StylePackage> = [
    {
        component: "Icon",
        path: "/components/icon",
        name: "Bootstrap Icons",
        href: "https://icons.getbootstrap.com/",
        command: "npm install bootstrap-icons",
    },
    {
        component: "Checkbox",
        path: "/controls/checkbox",
        name: "bulma-checkradio",
        href: "https://www.npmjs.com/package/bulma-checkradio",
        command: "npm install bulma-checkradio",
    },
];

const npmPage = (name: string): string => `https://www.npmjs.com/package/${name}`;

const firstComponent = [
    `import { ButtonStyle } from "@bodynarf/react.components";`,
    `import ButtonComponent from "@bodynarf/react.components/components/button";`,
    "",
    `<ButtonComponent style={ButtonStyle.Primary} caption="Button caption" />`,
].join("\n");

const barrelImport = `import { AutoComplete } from "@bodynarf/react.components";`;
const directImport = `import AutoComplete from "@bodynarf/react.components/components/primitives/autoComplete";`;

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

/** A style package: the component which needs it and the command which installs it */
const StyleCard: FC<StylePackage> = ({ component, path, name, href, command }) => (
    <li className={styles.package}>
        <div className={styles.package__head}>
            <p className={styles.package__for}>
                {"For the "}
                <Link to={path} className={styles.link}>
                    {component}
                </Link>
                {" component"}
            </p>
            <p className={styles.package__name}>
                <a
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    aria-label={`${name} (opens in a new tab)`}
                    className={styles["package__link"]}
                >
                    {name}
                </a>
            </p>
        </div>
        <div className={styles.package__code}>
            <CodeExample code={command} language="sh" />
        </div>
    </li>
);

/** Props of `LabelledCode` */
type LabelledCodeProps = {
    /** One line above the block */
    label: string;

    /** Class of `bootstrap-icons` before the label */
    icon: string;

    /** The form the page recommends */
    good?: boolean;

    code: string;
};

/** A code block with a one-line label above it */
const LabelledCode: FC<LabelledCodeProps> = ({ label, icon, good = false, code }) => {
    const labelClass = good ? `${styles.example__label} ${styles["example__label--good"]}` : styles.example__label;

    return (
        <div className={styles.example}>
            <p className={labelClass}>
                <i className={`bi ${icon} ${styles.example__icon}`} aria-hidden="true" />
                {label}
            </p>
            <div className={styles.frame}>
                <CodeExample code={code} />
            </div>
        </div>
    );
};

/** Installation: requirements, the install command, optional styles, the first component and import advice */
const Installation: FC = () => (
    <div className={styles.page}>
        <PageHead title="Installation" lead={lead} />
        <div className={styles.steps}>
            <Step number={1} title="Requirements">
                <p className={styles.text}>
                    The package needs React, Bulma and <Code>@bodynarf/utils</Code>.
                </p>
                <Requirements />
            </Step>
            <Step number={2} title="Install">
                <p className={styles.text}>Install the package with npm.</p>
                <div className={styles.frame}>
                    <CodeExample code="npm install @bodynarf/react.components" language="sh" />
                </div>
            </Step>
            <Step number={3} title="Optional styles">
                <p className={styles.text}>
                    Two components need styles of their own. To use them, install the package and import its styles
                    in the parent container.
                </p>
                <ul className={styles.packages}>
                    {stylePackages.map(stylePackage => <StyleCard key={stylePackage.path} {...stylePackage} />)}
                </ul>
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
                    Import components from their folder, not from the package barrel file. Direct imports keep the
                    entire library out of the bundle and give bundlers such as Vite and webpack a clear tree-shaking
                    boundary.
                </p>
                <LabelledCode label="Bad — barrel import" icon="bi-x-circle" code={barrelImport} />
                <LabelledCode label="Good — direct import" icon="bi-check-circle" good code={directImport} />
                <p className={styles.note}>
                    <i className="bi bi-info-circle" aria-hidden="true" />
                    <span>
                        For types only, a barrel import is acceptable: types are erased at compile time and have no
                        runtime cost.
                    </span>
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
