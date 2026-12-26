/**
 * The position the track takes without an animation when its move has ended: the real slide that
 * shows the same as the clone the track has arrived at. The position itself on a real slide
 *
 * @param trackIndex - Position of the track in the extended list: `0` and `count + 1` are the clones
 * @param count - Number of real slides
 */
export const getSettledTrackIndex = (trackIndex: number, count: number): number =>
    trackIndex === 0 ? count : trackIndex === count + 1 ? 1 : trackIndex;

/**
 * Whether the event is the end of the move of the track itself. The transitions of the elements
 * inside the slides end here too: a color of an icon changes faster than the track moves
 */
export const isTrackTransitionEnd = (event: { target: unknown; currentTarget: unknown; propertyName: string }): boolean =>
    event.target === event.currentTarget && event.propertyName === "transform";
