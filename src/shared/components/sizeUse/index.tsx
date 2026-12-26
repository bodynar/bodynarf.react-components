import { FC, ReactNode } from "react";

import { ElementSize } from "@bodynarf/react.components";

import { Sizes, useSizeSelection, useStoredState } from "../..";
import AnchorHeading from "../anchorHeading";
import ExampleBox from "../exampleBox";
import SizeSelectorView from "../sizeSelector";

import { LS_KEYS, viewModes, ViewMode } from "../../../pages/customization/constants";

import styles from "../useCase/styles.module.scss";

/** Component size use case props type */
type ComponentSizeCaseProps = {
    /** Caption */
    caption: string;

    /** Is caption must be highlighted as code */
    captionIsCode?: boolean;

    /** Description */
    description: string | React.ReactNode;

    /** Example of component with current size */
    componentProvider: (size: ElementSize) => React.ReactNode;

    /** Code to represent current size */
    codeProvider: (id: string) => ReactNode;

    /** The result takes the whole width of the frame */
    wide?: boolean;
};

/** Component size variants case */
const ComponentSizeCase: FC<ComponentSizeCaseProps> = ({
    caption, captionIsCode = false,
    description,
    codeProvider, componentProvider,
    wide = false,
}) => {
    const sizeHookValues = useSizeSelection();
    const [sizeViewMode] = useStoredState<ViewMode>(LS_KEYS.sizes, "dropdown", viewModes);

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
                code={codeProvider(Sizes.keys[+sizeHookValues.selectedValue.id])}
                result={componentProvider(sizeHookValues.value)}
                settings={
                    <SizeSelectorView
                        viewMode={sizeViewMode}
                        value={sizeHookValues.selectedValue}
                        onSelect={sizeHookValues.handleOnSelect}
                    />
                }
            />
        </div>
    );
};

export default ComponentSizeCase;
