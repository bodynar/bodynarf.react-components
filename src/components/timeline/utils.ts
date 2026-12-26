/** Seconds between the starts of two neighbouring items that appear together */
export const ANIMATION_DELAY_STEP = 0.15;

/**
 * Delay of every item of an animated timeline, in seconds.
 * The items that were on the screen before have no delay: their animation is over. The items that
 * appeared since then follow one another, each one {@link ANIMATION_DELAY_STEP} after the previous —
 * the delay counts from the start of the group of the new items, not from the first item of the list
 *
 * @param previousIds - Ids of the items of the previous render, an empty list on the mount
 * @param ids - Ids of the current items
 * @returns The delay of each current item, in the same order
 */
export const getAnimationDelays = (previousIds: ReadonlyArray<string>, ids: ReadonlyArray<string>): ReadonlyArray<number> => {
    const delays: number[] = [];

    let appearedCount = 0;

    for (const id of ids) {
        if (previousIds.includes(id)) {
            delays.push(0);
        } else {
            delays.push(appearedCount * ANIMATION_DELAY_STEP);

            appearedCount += 1;
        }
    }

    return delays;
};
