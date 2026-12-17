import { FC, forwardRef, MouseEvent, useCallback } from "react";

import { getClassName } from "@bodynarf/utils";

import { useMergeRefs } from "@bbr/hooks";
import { ElementSize } from "@bbr/types";
import Icon from "@bbr/components/icon";
import Chip from "@bbr/components/chip";

import { MultiselectItem, MultiselectResultAsChipDisplayConfig } from "../../../../types";
import MultiselectLabel, { MultiselectLabelProps } from "../../component";

/** Props type of `ChipsLabel` */
type ChipsLabelProps = MultiselectLabelProps & {
    /** Items to display as chips */
    selectedItems: Array<MultiselectItem>;

    /** Chip display configuration */
    chipConfig: MultiselectResultAsChipDisplayConfig;

    /**
     * Handler of removing chip (deselecting item)
     * @param item Item to deselect
     */
    onRemove: (item: MultiselectItem) => void;

    /** Handler of clearing the whole selection: by the (×) button shown when `deselectable` is set */
    onClear: () => void;

    /** Accessible name of the (×) button that clears the selection */
    clearLabel: string;
};

/** Label component with chips rendered based on position config */
const ChipsLabel = forwardRef<HTMLElement, ChipsLabelProps>(function ChipsLabel(props, ref) {
    const {
        chipConfig: { position, containerClassName, ...chipProps },
    } = props;

    if (position === "label") {
        return (
            <ChipsInLabel
                {...props}

                ref={ref}
                chipProps={chipProps}
            />
        );
    }

    return (
        <ChipsBelowLabel
            {...props}

            ref={ref}
            chipProps={chipProps}
            containerClassName={containerClassName}
        />
    );
});

export default ChipsLabel;

/** Shared chip props extracted from config (without position & containerClassName) */
type SharedChipProps = Omit<MultiselectResultAsChipDisplayConfig, "position" | "containerClassName">;

/** Props for chips rendered inside the label */
type ChipsInLabelProps = Omit<ChipsLabelProps, "chipConfig" | "selectionCaption" | "selectedItemsCount"> & {
    /** Chip appearance configuration */
    chipProps: SharedChipProps;
};

/**
 * Chips inside the trigger. The chips carry their own controls, so the trigger is not a button:
 * the arrow is a real button that opens the list, a click on the rest of the trigger does the same
 */
const ChipsInLabel = forwardRef<HTMLElement, ChipsInLabelProps>(function ChipsInLabel(props, ref) {
    const {
        id, listboxId, caption, selectedItems, chipProps,
        isListVisible, disabled, fieldAriaAttributes,
        className, name, required, autoFocus,
        onClick, onKeyDown, onFocus, onBlur, onRemove,
        deselectable, onClear, clearLabel,
    } = props;

    // The chips are not the element the ref belongs to: only the arrow button is
    const mergedRef = useMergeRefs<HTMLElement>([ref]);

    const hasItems = selectedItems.length > 0;

    const elClassName = getClassName([
        "button",
        "dropdown-trigger",
        "bbr-dropdown__label",
        "bbr-multiselect__chips-label",
        className,
        hasItems ? "" : "bbr-dropdown__label--default",
    ]);

    const onToggleClick = useCallback(
        (event: MouseEvent<HTMLButtonElement>) => {
            // The trigger container handles its own click
            event.stopPropagation();

            onClick(event);
        },
        [onClick]
    );

    const onClearClick = useCallback(
        (event: MouseEvent<HTMLButtonElement>) => {
            // The click must not reach the trigger container, which toggles the list
            event.stopPropagation();

            onClear();
        },
        [onClear]
    );

    return (
        // eslint-disable-next-line jsx-a11y/click-events-have-key-events, jsx-a11y/no-static-element-interactions -- the keyboard opens the list on the button inside, the click on the rest serves the mouse only
        <div
            onClick={onClick}
            className={elClassName}
        >
            {deselectable && hasItems
                ? (
                    <button
                        type="button"
                        title={clearLabel}
                        disabled={disabled}
                        onClick={onClearClick}
                        aria-label={clearLabel}
                        className="bbr-multiselect__chips-toggle"
                    >
                        <Icon
                            name="plus-lg"
                            size={ElementSize.Medium}
                        />
                    </button>
                )
                : null}
            {hasItems
                ? (
                    <span className="bbr-multiselect__chips-container">
                        {selectedItems.map(item => (
                            <ChipItem
                                key={item.id}

                                item={item}
                                onRemove={onRemove}
                                chipProps={chipProps}
                            />
                        ))}
                    </span>
                )
                : (
                    <span className="mr-2">
                        {caption}
                    </span>
                )
            }
            <button
                {...fieldAriaAttributes}

                id={id}
                name={name}
                type="button"
                ref={mergedRef}
                onBlur={onBlur}
                onFocus={onFocus}
                disabled={disabled}
                aria-label={caption}
                onKeyDown={onKeyDown}
                autoFocus={autoFocus}
                aria-haspopup="listbox"
                onClick={onToggleClick}
                aria-controls={listboxId}
                aria-expanded={isListVisible}
                aria-required={required || undefined}
                className="bbr-multiselect__chips-toggle"
            >
                <Icon
                    name="arrow-down"
                    size={ElementSize.Medium}
                />
            </button>
        </div>
    );
});

/** Props for chips rendered below the label */
type ChipsBelowLabelProps = Omit<ChipsLabelProps, "chipConfig"> & {
    /** Chip appearance configuration */
    chipProps: SharedChipProps;

    /** Custom class name for the chips container */
    containerClassName?: string;
};

/** Chips rendered below the standard label */
const ChipsBelowLabel = forwardRef<HTMLElement, ChipsBelowLabelProps>(function ChipsBelowLabel(props, ref) {
    const {
        selectedItems, onRemove, containerClassName, chipProps,
        ...labelProps
    } = props;

    const rowClassName = getClassName([
        "bbr-multiselect__chips-row",
        containerClassName,
    ]);

    return (
        <>
            <MultiselectLabel
                {...labelProps}

                ref={ref}
            />
            {selectedItems.length > 0 && (
                <div className={rowClassName}>
                    {selectedItems.map(item => (
                        <ChipItem
                            key={item.id}

                            item={item}
                            onRemove={onRemove}
                            chipProps={chipProps}
                        />
                    ))}
                </div>
            )}
        </>
    );
});

/** Props for a single chip item */
type ChipItemProps = {
    /** Multiselect item to render as chip */
    item: MultiselectItem;

    /** Chip appearance configuration */
    chipProps: SharedChipProps;

    /**
     * Handler of removing chip (deselecting item)
     * @param item Item to deselect
     */
    onRemove: (item: MultiselectItem) => void;
};

const ChipItem: FC<ChipItemProps> = ({
    item, chipProps, onRemove,
}) => {
    const handleRemove = useCallback(
        () => onRemove(item),
        [item, onRemove]
    );

    return (
        <Chip
            {...chipProps}

            onRemove={handleRemove}
            content={item.displayValue}
        />
    );
};
