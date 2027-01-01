// Q12 (operation 11). Change a patient's phone in the patient card and in
// the copies inside the booked visits. Past visits keep the old number.
const patientId = ObjectId("4d5cd42d1e0baf38fc5a47e3");
const newPhone = "+7 700 000 09 99";
const card = db.patients.updateOne(
  { _id: patientId },
  { $set: { phone: newPhone } }
);
const visits = db.appointments.updateMany(
  { "patient._id": patientId, status: "booked" },
  { $set: { "patient.phone": newPhone } }
);
print("Patient card updated:", card.modifiedCount);
print("Booked visits updated:", visits.modifiedCount);
printjson(db.appointments.find(
  { "patient._id": patientId, status: "booked" },
  { _id: 0, startAt: 1, "patient.fullName": 1, "patient.phone": 1 }
).sort({ startAt: 1 }).toArray());
