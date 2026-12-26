import { FC, useState } from "react";

import Rating from "@bodynarf/react.components/components/rating";
import { ElementSize } from "@bodynarf/react.components";

const RatingExamples: FC = () => {
    const [rating1, setRating1] = useState<number | undefined>(undefined);
    const [rating2, setRating2] = useState<number | undefined>(3);
    const [rating3, setRating3] = useState<number | undefined>(2.5);
    const [ratingMax, setRatingMax] = useState<number | undefined>(7);

    return (
        <section className="section">
            <div className="container">
                <h1 className="title is-3">Rating</h1>

                <p className="block help">
                    The stars are a mouse target only. From the keyboard the focused rating changes by the arrow keys: <kbd>Right</kbd> /{" "}
                    <kbd>Up</kbd> raise the value, <kbd>Left</kbd> / <kbd>Down</kbd> lower it, <kbd>Home</kbd> resets it to zero,{" "}
                    <kbd>End</kbd> sets the maximum — by a half with <code>allowHalf</code>. A <code>readonly</code> rating leaves the Tab
                    order.
                </p>

                {/* Basic */}
                <div className="box">
                    <p className="subtitle is-5">Basic (controlled)</p>
                    <Rating value={rating1} onChange={setRating1} />
                    <p className="help mt-2">Value: {rating1 ?? "none"}</p>
                </div>

                {/* Pre-filled + clearable */}
                <div className="box">
                    <p className="subtitle is-5">Pre-filled (clearable)</p>
                    <p className="help mb-3">Click the current star to clear the value.</p>
                    <Rating value={rating2} clearable onChange={setRating2} />
                    <p className="help mt-2">Value: {rating2 ?? "cleared"}</p>
                </div>

                {/* Half stars */}
                <div className="box">
                    <p className="subtitle is-5">Half stars</p>
                    <Rating value={rating3} allowHalf clearable onChange={setRating3} />
                    <p className="help mt-2">Value: {rating3 ?? "none"}</p>
                </div>

                {/* Readonly */}
                <div className="box">
                    <p className="subtitle is-5">Readonly</p>
                    <Rating value={4} readonly />
                </div>

                {/* Without onChange */}
                <div className="box">
                    <p className="subtitle is-5">Without onChange</p>
                    <p className="help mb-3">
                        A rating that reports nothing behaves as <code>readonly</code>: no pointer cursor, no hover.
                    </p>
                    <Rating value={3} />
                </div>

                {/* Max */}
                <div className="box">
                    <p className="subtitle is-5">Custom max (max=10)</p>
                    <Rating max={10} value={ratingMax} onChange={setRatingMax} />
                    <p className="help mt-2">Value: {ratingMax ?? "none"}</p>
                </div>

                {/* Sizes */}
                <div className="box">
                    <p className="subtitle is-5">Sizes</p>
                    <div className="is-flex" style={{ flexDirection: "column", gap: "0.75rem" }}>
                        {[ElementSize.Small, ElementSize.Normal, ElementSize.Medium, ElementSize.Large].map((s) => (
                            <div key={s} className="is-flex is-align-items-center" style={{ gap: "1rem" }}>
                                <span className="has-text-grey is-size-7" style={{ width: 60 }}>
                                    {s}
                                </span>
                                <Rating size={s} value={3} readonly />
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default RatingExamples;
