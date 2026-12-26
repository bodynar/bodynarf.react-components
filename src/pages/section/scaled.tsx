import { FC, ReactNode } from "react";

type ScaledProps = {
    /** Share of the normal size: `0.8` draws the content four fifths as large in both directions */
    factor: number;

    children: ReactNode;
};

/** Content drawn smaller as a whole; its box shrinks with it, so it stays in the middle of the tile */
const Scaled: FC<ScaledProps> = ({ factor, children }) => (
    <div style={{ zoom: factor }}>{children}</div>
);

export default Scaled;
