import base from "../vitest.config";

export default {
    ...base,
    test: { ...base.test, include: ["audit/*.test.tsx"], environment: "jsdom" }
};
