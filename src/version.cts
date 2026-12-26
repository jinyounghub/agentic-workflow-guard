// A static require lets ncc embed the version even when the Action runs from dist/action/.
export const version = String(require("../package.json").version);
