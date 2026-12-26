import { FC, ReactNode } from "react";

import { ElementColor } from "@bodynarf/react.components";

import { Colors, useColorSelection, useStoredState } from "../..";
import AnchorHeading from "../anchorHeading";
import ColorSelectorView from "../colorSelector";
import ExampleBox from "../exampleBox";

import { LS_KEYS, viewModes, ViewMode } from "../../../pages/customization/constants";

import styles from "../useCase/styles.module.scss";

/** Component color use case props type */
type ComponentColorCaseProps = {
    /** Caption */
    caption: string;

    /** Is caption must be highlighted as code */
    captionIsCode?: boolean;

    /** Description */
    description: string | React.ReactNode;

    /** Example of component with current color */
    componentProvider: (color: ElementColor) => ReactNode;

    /** Code to represent selected color */
    codeProvider: (id: string) => ReactNode;

    /** The result takes the whole width of the frame */
    wide?: boolean;
};

/** Component color variants case */
const ComponentColorCase: FC<ComponentColorCaseProps> = ({
    caption, captionIsCode = false,
    description,
    codeProvider, componentProvider,
    wide = false,
}) => {
    const colorHookValues = useColorSelection();
    const [colorViewMode] = useStoredState<ViewMode>(LS_KEYS.colors, "dropdown", viewModes);

    return (
        <div className={styles.example}>
            <AnchorHeading caption={caption} captionIsCode={captionIsCode} />
            {typeof description === "string"
                ? (
                    <p className={styles.description}>
                        {description}
                    </p>
                )
                : (
                    <div className={styles.description}>
                        {description}
                    </div>
                )
            }

            <ExampleBox
                wide={wide}
                code={codeProvider(Colors.keys[+colorHookValues.selectedValue.id])}
                result={componentProvider(colorHookValues.value)}
                settings={
                    <ColorSelectorView
                        viewMode={colorViewMode}
                        value={colorHookValues.selectedValue}
                        onSelect={colorHookValues.handleOnSelect}
                    />
                }
            />
        </div>
    );
};

export default ComponentColorCase;
