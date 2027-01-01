// Q6 (operation 5). Complete a visit: save the diagnosis, add the visit to
// the patient's card and write a prescription.
// The last two writes run only if the visit was still booked, so a second
// run does not count the visit twice.
const visitId = ObjectId("582eddb4262e40c39a8abae4");
const visit = db.appointments.findOne({ _id: visitId });

const result = db.appointments.updateOne(
  { _id: visitId, status: "booked" },
  { $set: { status: "completed", diagnosis: "Tonsillitis" } }
);
print("Visit completed:", result.modifiedCount);

if (result.modifiedCount === 1) {
  db.patients.updateOne(
    { _id: visit.patient._id },
    {
      $inc: { visitCount: 1 },
      $push: { recentVisits: {
        $each: [{ appointmentId: visitId, startAt: visit.startAt,
                  doctorName: visit.doctor.fullName, diagnosis: "Tonsillitis" }],
        $sort: { startAt: -1 },
        $slice: 5
      } }
    }
  );
  const issuedAt = new Date();
  db.prescriptions.insertOne({
    appointmentId: visitId,
    patient: { _id: visit.patient._id, fullName: visit.patient.fullName },
    status: "active",
    issuedAt,
    endsAt: new Date(issuedAt.getTime() + 7 * 24 * 60 * 60 * 1000),
    items: [{ name: "Paracetamol", dose: "500 mg", timesPerDay: 3, days: 7 }]
  });
}
printjson(db.patients.findOne(
  { _id: visit.patient._id },
  { fullName: 1, visitCount: 1, recentVisits: { $slice: 1 } }
));
printjson(db.prescriptions.findOne(
  { appointmentId: visitId },
  { _id: 0, status: 1, endsAt: 1, items: 1 }
));
