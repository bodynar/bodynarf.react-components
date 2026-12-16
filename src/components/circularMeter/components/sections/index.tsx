import { FC, useMemo } from "react";

import { getClassName, isNullish } from "@bodynarf/utils";

import { getElementColorClassName } from "@bbr/utils";
import { CENTER, CIRCUMFERENCE, RADIUS, getMeterRatio, getRingSectionArcs } from "../../arc";
import { CircularMeterProps } from "../..";

/** CircularMeterSections sub-component props */
type CircularMeterSectionsProps = Required<Pick<
    CircularMeterProps,
    "sections" | "min" | "max" | "sectionGap" | "startAngle" | "strokeWidth"
>>;

/** Arcs the read-only ring is divided into */
const CircularMeterSections: FC<CircularMeterSectionsProps> = ({
    sections,
    min,
    max,
    sectionGap,
    startAngle,
    strokeWidth,
}) => {
    const arcs = useMemo(
        () => getRingSectionArcs(sections.map(section => getMeterRatio(section.value, min, max)), sectionGap),
        [sections, min, max, sectionGap],
    );

    return (
        <>
            {sections.map((section, index) => {
                const arc = arcs[index];

                if (isNullish(arc)) {
                    return null;
                }

                const dashLength = CIRCUMFERENCE * arc.angle / 360;

                return (
                    <circle
                        // eslint-disable-next-line react/no-array-index-key
                        key={index}

                        r={RADIUS}
                        cx={CENTER}
                        cy={CENTER}
                        fill="none"
                        strokeWidth={strokeWidth}
                        transform={`rotate(${startAngle} ${CENTER} ${CENTER})`}
                        strokeDashoffset={-CIRCUMFERENCE * arc.startAngle / 360}
                        strokeDasharray={`${dashLength} ${CIRCUMFERENCE - dashLength}`}
                        className={getClassName(["bbr-circular-meter__section", getElementColorClassName(section.color)])}
                    >
                        {section.title
                            ? (
                                <title>
                                    {section.title}
                                </title>
                            )
                            : null}
                    </circle>
                );
            })}
        </>
    );
};

export default CircularMeterSections;
