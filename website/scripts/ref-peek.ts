import { getReferenceData } from "../src/lib/content/reference";
const r = getReferenceData();
console.log("statuses", r.statuses.map((s) => s.code).join(","));
console.log("registry", r.registry.length, "headers", r.headers.length, "glossary", r.glossary.length, "methods", r.methods.map((m) => m.method).join(","), "messages", r.messages.length);
console.log("example100", JSON.stringify(r.statuses[0]?.example));
for (const i of r.issues) console.log(i.level, i.docId, i.message);
