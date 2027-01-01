// Loads departments and doctors with insertMany.
// Run it from the project folder, after data/generate.mjs.
const fs = require("fs");
for (const name of ["departments", "doctors"]) {
  const docs = EJSON.parse(fs.readFileSync(`data/${name}.json`, "utf8"));
  const result = db[name].insertMany(docs);
  print(name, Object.keys(result.insertedIds).length, "inserted");
}
