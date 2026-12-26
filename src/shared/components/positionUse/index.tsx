import { FC, ReactNode } from "react";

import { Dropdown, ElementPosition } from "@bodynarf/react.components";

import { Positions, usePositionSelection } from "../..";
import AnchorHeading from "../anchorHeading";
import ExampleBox from "../exampleBox";

import styles from "../useCase/styles.module.scss";

/** Component position use case props type */
type ComponentPositionCaseProps = {
    /** Caption */
    caption: string;

    /** Is caption must be highlighted as code */
    captionIsCode?: boolean;

    /** Description */
    description: string | ReactNode;

    /** Example of component with current position */
    componentProvider: (position: ElementPosition) => ReactNode;

    /** Code to represent current position */
    codeProvider: (id: string) => ReactNode;

    /** The result takes the whole width of the frame */
    wide?: boolean;
};

/** Component position variants case */
const ComponentPositionCase: FC<ComponentPositionCaseProps> = ({
    caption, captionIsCode = false,
    description,
    codeProvider, componentProvider,
    wide = false,
}) => {
    const hookValues = usePositionSelection();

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
                code={codeProvider(Positions.keys[+hookValues.selectedValue!.id])}
                result={componentProvider(hookValues.value)}
                settings={
                    <Dropdown
                        hideOnOuterClick
                        items={Positions.selectableItems}
                        onSelect={hookValues.handleOnSelect}
                        value={hookValues.selectedValue}
                        placeholder="Position"
                        deselectable={false}
                    />
                }
            />
        </div>
    );
};

export default ComponentPositionCase;
