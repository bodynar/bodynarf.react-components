import { FC } from "react";
import { Link } from "react-router";

import { isNullOrEmpty, isUndefined } from "@bodynarf/utils";

import styles from "./styles.module.scss";

/** Title demo component props type */
type DemoComponentTitleInfoMessageProps = {
    /** Component name */
    name: string;

    /** Description of component purpose */
    description?: string | React.ReactNode;

    /** Name of base type to show props display warning */
    baseTypeName?: string;

    /** Version of the library when this component was added */
    version?: string;
};

/**
 * Heading of a document: the name of the component with the version it appeared in,
 * the description, and the note about the props inherited from the base type
 */
const DemoComponentTitleInfoMessage: FC<DemoComponentTitleInfoMessageProps> = ({
    name, description,
    baseTypeName, version
}) => {
    return (
        <header className={styles.title}>
            <div className={styles.head}>
                <h1 className={styles.name}>
                    {name}
                </h1>
                {!isNullOrEmpty(version) &&
                    <span className={`tag is-info is-light ${styles.version}`}>
                        Added in v{version}
                    </span>
                }
            </div>
            {!isUndefined(description) &&
                <p className={styles.description}>
                    {description}
                </p>
            }
            {!isNullOrEmpty(baseTypeName) &&
                <p className={styles.footnote}>
                    This page shows the props of a specific component.
                    Some props inherited from the base type{" "}
                    <code>{baseTypeName}</code>{" "}
                    are described on the page{" "}
                    <Link
                        to="/props/base"
                        className={styles.footnote__link}
                    >
                        Base Element Props
                    </Link>.
                </p>
            }
        </header>
    );
};

export default DemoComponentTitleInfoMessage;
