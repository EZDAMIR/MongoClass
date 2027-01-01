// Q4 (operation 3). Who does Dr Aruzhan Sadykova see on 21 January 2027?
// Cancelled visits are left out. Earliest first, at most 30.
printjson(db.appointments.find(
  {
    "doctor._id": ObjectId("9ac1aff2a7ff55ee9a6fda6f"),
    startAt: { $gte: ISODate("2027-01-20T19:00:00Z"),
               $lt: ISODate("2027-01-21T19:00:00Z") },
    status: { $ne: "cancelled" }
  },
  { _id: 0, startAt: 1, status: 1, "patient.fullName": 1, "patient.phone": 1 }
).sort({ startAt: 1 }).limit(30).toArray());
