import { FC, ReactNode } from "react";

import styles from "./styles.module.scss";

/** Heading of a section of a document: a group of examples, for example the props of one component */
const SubHeading: FC<{ children: ReactNode }> = ({ children }) => (
    <h2 className={styles.heading}>
        {children}
    </h2>
);

export default SubHeading;
