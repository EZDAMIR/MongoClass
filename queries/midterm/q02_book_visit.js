// Q2 (operation 2). Book one visit: Saule Kenzhebekova to
// Dr Aruzhan Sadykova on 21 January 2027 at 11:00 (06:00 UTC).
// A second run prints "already taken", because the unique index
// allows one booked visit per doctor and start time.
try {
  printjson(db.appointments.insertOne({
    patient: { _id: ObjectId("0e093ebd20fd9ce181b30afb"),
               fullName: "Saule Kenzhebekova", phone: "+7 700 000 19 29" },
    doctor: { _id: ObjectId("9ac1aff2a7ff55ee9a6fda6f"),
              fullName: "Aruzhan Sadykova", specialty: "Neurology" },
    department: { _id: ObjectId("5dabfbaedbfc6adb06827cb4"), name: "Neurology" },
    startAt: ISODate("2027-01-21T06:00:00Z"),
    durationMin: 20,
    status: "booked",
    reason: "First visit",
    createdAt: new Date()
  }));
} catch (e) {
  if (e.code !== 11000) throw e;
  print("11000: this time is already taken");
}
