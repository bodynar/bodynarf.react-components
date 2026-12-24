import { FC } from "react";

import styles from "./styles.module.scss";

/** Head of a page: its title and the lead under it */
const PageHead: FC<{ title: string; lead?: string }> = ({ title, lead }) => (
    <div className={styles.head}>
        <h1 className={styles.title}>{title}</h1>
        {lead == null ? null : <p className={styles.lead}>{lead}</p>}
    </div>
);

export default PageHead;
