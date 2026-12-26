import { SemiCircleMeter } from "@bodynarf/react.components";

const SemiCircleMeterExample = () => {
    return (
        <SemiCircleMeter
            label="Tasks completed"
            min={0}
            max={20}
            value={14}
            valueTemplate="{value} / 20"
        />
    );
};

export default SemiCircleMeterExample;
