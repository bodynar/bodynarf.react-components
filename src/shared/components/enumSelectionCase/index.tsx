import { FC, ReactNode } from "react";

import { Dropdown, SelectableItem } from "@bodynarf/react.components";

import { useGenericSelection } from "../..";
import AnchorHeading from "../anchorHeading";
import ExampleBox from "../exampleBox";

import styles from "../useCase/styles.module.scss";

/** Component enum use case props type */
type ComponentEnumCaseProps = {
    /** Caption */
    caption: string;

    /** Is caption must be highlighted as code */
    captionIsCode?: boolean;

    /** Description */
    description: string | ReactNode;

    /** Available items to select */
    lookupValues: Array<SelectableItem>;

    /** Keys of enum */
    enumNames: Array<string>;

    /** Example of component with current enum */
    componentProvider: (color: never) => ReactNode;

    /** Code to represent selected enum */
    codeProvider: (id: string) => ReactNode;

    /** The result takes the whole width of the frame */
    wide?: boolean;
};

/** Component enum variants case */
const ComponentEnumCase: FC<ComponentEnumCaseProps> = ({
    caption, captionIsCode = false,
    description,
    codeProvider, componentProvider,
    lookupValues, enumNames,
    wide = false,
}) => {
    const hookValues = useGenericSelection<never>(lookupValues);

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
                code={codeProvider(enumNames[+hookValues.selectedValue!.id])}
                result={componentProvider(hookValues.value)}
                settings={
                    <Dropdown
                        placeholder=""
                        hideOnOuterClick
                        deselectable={false}
                        items={lookupValues}
                        value={hookValues.selectedValue}
                        onSelect={hookValues.handleOnSelect}
                    />
                }
            />
        </div>
    );
};

export default ComponentEnumCase;
