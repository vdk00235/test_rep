import fs from "node:fs";
import ts from "typescript";
const file = ts.createSourceFile(
  "docs.js",
  fs.readFileSync("../website-preview/rshq-api-v2-docs.js", "utf8"),
  ts.ScriptTarget.Latest,
  true,
);
function walk(node) {
  if (ts.isVariableDeclaration(node) && node.name.text === "catalogs") {
    const result = {};
    for (const lang of node.initializer.properties)
      result[lang.name.text] = Object.fromEntries(
        lang.initializer.properties.map((p) => [
          p.name.text,
          p.initializer.text,
        ]),
      );
    fs.writeFileSync("public/docs.json", JSON.stringify(result));
  }
  ts.forEachChild(node, walk);
}
walk(file);
