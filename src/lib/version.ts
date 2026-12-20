import pkg from "../../package.json";

/** App version, sourced from package.json so the About page cannot drift. */
export const APP_VERSION: string = pkg.version;
