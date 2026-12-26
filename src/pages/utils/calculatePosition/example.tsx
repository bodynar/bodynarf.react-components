import { calculatePosition } from "@bodynarf/react.components/utils";

const Placement = () => {
    const { placement, top, left } = calculatePosition({
        anchor: { top: 260, left: 140, width: 80, height: 30 },
        floating: { width: 160, height: 90 },
        viewport: { top: 0, left: 0, width: 360, height: 300 },
        placement: "bottom",
    });

    return <output>{placement} · top {top}px · left {left}px</output>;
};

export default Placement;
