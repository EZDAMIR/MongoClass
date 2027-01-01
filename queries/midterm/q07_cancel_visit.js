// Q7 (operation 6). Cancel a visit. Only a booked visit can be cancelled,
// and its time becomes free again at once.
const visitId = ObjectId("dbca038ebbf69de1b9ab48a5");
printjson(db.appointments.updateOne(
  { _id: visitId, status: "booked" },
  { $set: { status: "cancelled" } }
));
printjson(db.appointments.findOne({ _id: visitId }, { startAt: 1, status: 1 }));
