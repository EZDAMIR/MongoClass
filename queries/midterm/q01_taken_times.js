// Q1 (operation 1). Which times are already taken for Dr Aruzhan Sadykova
// on 21 January 2027?
// The day starts at 19:00 UTC, which is midnight in Almaty.
printjson(db.appointments.find(
  {
    "doctor._id": ObjectId("9ac1aff2a7ff55ee9a6fda6f"),
    startAt: { $gte: ISODate("2027-01-20T19:00:00Z"),
               $lt: ISODate("2027-01-21T19:00:00Z") },
    status: "booked"
  },
  { _id: 0, startAt: 1, durationMin: 1 }
).sort({ startAt: 1 }).toArray());
