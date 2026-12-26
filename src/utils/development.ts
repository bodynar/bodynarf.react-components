declare const process: { env: { NODE_ENV?: string } };

const isDevelopment = ((): boolean => {
    try {
        return process.env.NODE_ENV !== "production";
    } catch {
        // `process` is not defined when the library runs in a browser without a bundler
        return true;
    }
})();

/**
 * Write a warning to the console, but only in development.
 * In production builds an invalid component configuration is handled silently
 */
export const warnInDevelopment = (message: string): void => {
    if (isDevelopment) {
        console.warn(message);
    }
};
