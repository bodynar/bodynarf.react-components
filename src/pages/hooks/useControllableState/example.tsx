import { useControllableState } from "@bodynarf/react.components/hooks";

const Counter = () => {
    const [count, setCount] = useControllableState({ defaultValue: 0 });

    return (
        <button type="button" className="button" onClick={() => setCount((count ?? 0) + 1)}>
            Count: {count}
        </button>
    );
};

export default Counter;
