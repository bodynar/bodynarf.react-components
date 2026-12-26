import { FC, ReactNode } from "react";
import { Link, useLocation } from "react-router";

import { Icon } from "@bodynarf/react.components";

import { findRouteItem, neighbours } from "@app/pages/routing";

import styles from "./styles.module.scss";

/**
 * Wrapper of a document page: the link back to its section stands above the page,
 * «previous / next» by the order of the registry stand below it.
 * The list of a group is a ring: after its last page comes its first one.
 */
const DocPage: FC<{ children: ReactNode }> = ({ children }) => {
    const { pathname } = useLocation();
    const page = findRouteItem(pathname);
    const { previous, next } = page != null ? neighbours(pathname) : {};

    return (
        <div className={styles.doc}>
            {page?.group != null &&
                <Link
                    to={page.group.path}
                    className={styles.back}
                >
                    <Icon name="chevron-left" className={styles.back__icon} />
                    {page.group.caption}
                </Link>
            }
            {children}
            {(previous != null || next != null) &&
                <nav
                    className={styles.pager}
                    aria-label="Neighbouring pages"
                >
                    {previous != null &&
                        <Link
                            to={previous.path}
                            className={styles.pager__link}
                        >
                            <Icon name="chevron-left" className={styles.pager__icon} />
                            <span>{previous.caption}</span>
                        </Link>
                    }
                    {next != null &&
                        <Link
                            to={next.path}
                            className={styles.pager__link}
                        >
                            <span>{next.caption}</span>
                            <Icon name="chevron-right" className={styles.pager__icon} />
                        </Link>
                    }
                </nav>
            }
        </div>
    );
};

export default DocPage;
