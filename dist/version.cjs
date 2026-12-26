"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.version = void 0;
// A static require lets ncc embed the version even when the Action runs from dist/action/.
exports.version = String(require("../package.json").version);
//# sourceMappingURL=version.cjs.map