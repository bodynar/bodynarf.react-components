import { useDelayedVisibility, useElementRef, useHoverFocus } from "@bodynarf/react.components/hooks";

const Hint = () => {
    const ref = useElementRef<HTMLDivElement>();
    const { visible, show, scheduleHide } = useDelayedVisibility({ openDelay: 200, closeDelay: 150 });
    const handlers = useHoverFocus({
        isInside: target => target instanceof Node && !!ref.current?.contains(target),
        isHovered: () => !!ref.current?.matches(":hover"),
        onEnter: show,
        onLeave: scheduleHide,
    });

    return (
        <div ref={ref} {...handlers}>
            <button className="button" type="button">Delivery</button>
            {visible ? <p>Usually arrives within three days.</p> : null}
        </div>
    );
};

export default Hint;
