
const fs = require("fs");
const assert = require("assert");
const html = fs.readFileSync(__dirname + "/../site/index.html","utf8");
const app = fs.readFileSync(__dirname + "/../src/app.js","utf8");
const css = fs.readFileSync(__dirname + "/../src/styles.css","utf8");

assert(html.includes('id="sourceDrawer"'));
assert(html.includes('id="reviewDrawer"'));
assert(html.includes("Faculty review"));
assert(html.includes("Verified sources") || html.includes("EVIDENCE LAYER"));
assert(html.includes("Minimum next step"));
assert(app.includes("openDrawer"));
assert(app.includes("closeDrawer"));
assert(app.includes('e.key==="Escape"'));
assert(app.includes("lastFocusedElement"));
assert(css.includes("@media print"));
assert(css.includes(".drawer"));
assert(css.includes("prefers-reduced-motion"));
console.log("All Stage 3 static hardening tests passed.");
