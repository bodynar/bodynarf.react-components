import { FC } from "react";

import { getClassName } from "@bodynarf/utils";

import { useIsomorphicLayoutEffect } from "@bbr/hooks";
import { mapDataAttributes } from "@bbr/utils";

import { SidePanelTitleProps } from "../..";
import { useSidePanelContext } from "../../component/context";

/** SidePanel header with optional close button */
const SidePanelTitle: FC<SidePanelTitleProps> = ({
    children,
    showCloseButton = true,
    closeLabel,
    className, title, data,
}) => {
    const { closeLabel: panelCloseLabel, onClose, registerTitle, titleId } = useSidePanelContext();

    // The panel names itself by the title while the title is rendered
    useIsomorphicLayoutEffect(() => {
        registerTitle(true);

        return () => registerTitle(false);
    }, [registerTitle]);

    const elClassName = getClassName([
        "bbr-side-panel__title",
        className,
    ]);

    const dataAttributes = mapDataAttributes(data);

    return (
        <div
            {...dataAttributes}

            title={title}
            className={elClassName}
        >
            <span
                id={titleId}
                className="bbr-side-panel__title-text"
            >
                {children}
            </span>
            {!!showCloseButton && (
                <button
                    type="button"
                    onClick={onClose}
                    className="bbr-side-panel__close delete"
                    aria-label={closeLabel ?? panelCloseLabel}
                />
            )}
        </div>
    );
};

export default SidePanelTitle;
