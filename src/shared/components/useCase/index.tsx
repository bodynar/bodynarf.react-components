import { FC, ReactNode } from "react";

import { isNotNullish } from "@bodynarf/utils";

import AnchorHeading from "../anchorHeading";
import ExampleBox from "../exampleBox";

import styles from "./styles.module.scss";

/** Component use case props type */
type ComponentUseCaseProps = {
    /** Case caption */
    caption: string;

    /** Description of case */
    description: string | ReactNode;

    /** Example of component with current case; `null` when the case has no result */
    children?: ReactNode;

    /** Code to represent case; `null` when the case has no code */
    code?: ReactNode;

    /** Is caption must be highlighted as code */
    captionIsCode?: boolean;

    /** The result takes the whole width of the frame */
    wide?: boolean;
};

/** Component use case */
const ComponentUseCase: FC<ComponentUseCaseProps> = ({
    caption, captionIsCode = false,
    description,
    code, children,
    wide = false,
}) => {
    const hasResult = isNotNullish(children) && children !== false;
    const hasCode = isNotNullish(code) && code !== false;

    return (
        <div className={styles.example}>
            <AnchorHeading
                caption={caption}
                captionIsCode={captionIsCode}
            />
            {typeof description === "string"
                ? description.length > 0
                    ? (
                        <p className={styles.description}>
                            {description}
                        </p>
                    )
                    : null
                : (
                    <div className={styles.description}>
                        {description}
                    </div>
                )
            }
            {(hasResult || hasCode)
                ? (
                    <ExampleBox
                        result={hasResult ? children : undefined}
                        code={hasCode ? code : undefined}
                        wide={wide}
                    />
                )
                : null
            }
        </div>
    );
};

export default ComponentUseCase;
