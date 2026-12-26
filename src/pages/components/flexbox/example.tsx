import { Flexbox } from "@bodynarf/react.components";

const FlexboxExample = () => {
    return (
        <Flexbox wrap="wrap" rowGap={0.5} columnGap="12px">
            {["Engineering", "Design", "Product", "Research"].map(team => (
                <span className="tag" key={team}>{team}</span>
            ))}
        </Flexbox>
    );
};

export default FlexboxExample;
