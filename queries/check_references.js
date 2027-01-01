// Looks for references to documents that do not exist.
// An empty list [] means that the reference has no orphans.
function orphans(from, field, to) {
  const found = db[from].aggregate([
    { $match: { [field]: { $exists: true, $ne: [] } } },
    { $lookup: { from: to, localField: field, foreignField: "_id", as: "found" } },
    { $match: { found: { $size: 0 } } },
    { $project: { [field]: 1 } }
  ]).toArray();
  print(`${from}.${field} -> ${to}:`, JSON.stringify(found));
}
orphans("doctors", "department._id", "departments");
orphans("appointments", "patient._id", "patients");
orphans("appointments", "doctor._id", "doctors");
orphans("appointments", "department._id", "departments");
orphans("prescriptions", "appointmentId", "appointments");
orphans("prescriptions", "patient._id", "patients");

// recentVisits is an array, so each element is checked on its own.
print("patients.recentVisits.appointmentId -> appointments:", JSON.stringify(
  db.patients.aggregate([
    { $unwind: "$recentVisits" },
    { $lookup: { from: "appointments", localField: "recentVisits.appointmentId",
                 foreignField: "_id", as: "found" } },
    { $match: { found: { $size: 0 } } },
    { $project: { "recentVisits.appointmentId": 1 } }
  ]).toArray()));
