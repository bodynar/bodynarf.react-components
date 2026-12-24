import { FC, ReactNode, useId } from "react";
import { Link } from "react-router";

import PageHead from "@app/sharedComponents/pageHead";
import { findRouteItem } from "@app/pages/routing";
import { useStoredState } from "../../../shared/hooks";

import { LS_KEYS, viewModes, ViewMode } from "../constants";
import SizeOptionSelector from "../components/sizeOptionSelector";
import ColorOptionSelector from "../components/colorOptionSelector";

import styles from "../styles.module.scss";

const lead = findRouteItem("/customization")?.description;

/** One setting of the page: its title and what stands under it */
const Part: FC<{ titleId: string; title: string; children: ReactNode }> = ({ titleId, title, children }) => (
    <section className={styles.part} aria-labelledby={titleId}>
        <h2 id={titleId} className={styles["part__title"]}>
            {title}
        </h2>
        {children}
    </section>
);

/** Display settings page */
const Customization: FC = () => {
    const sizeTitleId = useId();
    const colorTitleId = useId();
    const [sizeViewMode, setSizeViewMode] = useStoredState<ViewMode>(LS_KEYS.sizes, "dropdown", viewModes);
    const [colorViewMode, setColorViewMode] = useStoredState<ViewMode>(LS_KEYS.colors, "dropdown", viewModes);

    return (
        <div>
            <PageHead title="Display Settings" lead={lead} />
            <Part titleId={sizeTitleId} title="Size Variations Display">
                <p className={styles["part__text"]}>
                    Controls how the <code className={styles["part__code"]}>size</code> prop variations are displayed
                    {" "}— either a dropdown or small labeled buttons. Example component:{" "}
                    <Link to="/components/segmentedControl" className={styles["part__link"]}>
                        Segmented Control
                    </Link>
                    .
                </p>
                <SizeOptionSelector
                    value={sizeViewMode}
                    onChange={setSizeViewMode}
                />
            </Part>
            <Part titleId={colorTitleId} title="Color Variations Display">
                <p className={styles["part__text"]}>
                    Controls how the <code className={styles["part__code"]}>color</code> prop variations are displayed
                    {" "}— either a dropdown or small colored buttons. Example component:{" "}
                    <Link to="/components/segmentedControl" className={styles["part__link"]}>
                        Segmented Control
                    </Link>
                    .
                </p>
                <ColorOptionSelector
                    value={colorViewMode}
                    onChange={setColorViewMode}
                />
            </Part>
        </div>
    );
};

export default Customization;
