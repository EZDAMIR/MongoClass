// Takes a real appointment, breaks one rule and tries to save it.
// Expected: error 121, and the details name "status" and "enum".
const doc = db.appointments.findOne({ status: "booked" });
delete doc._id;
doc.status = "waiting";
try {
  db.appointments.insertOne(doc);
  print("PROBLEM: the validator let it through");
} catch (e) {
  print(e.code, e.message);
  printjson(e.errInfo.details);
}
