// Q3 (operation 2). Book a course of three weekly follow-up visits for the
// same patient: Mondays 1, 8 and 15 February 2027 at 09:00 (04:00 UTC).
const times = ["2027-02-01T04:00:00Z", "2027-02-08T04:00:00Z", "2027-02-15T04:00:00Z"];
try {
  printjson(db.appointments.insertMany(times.map((time) => ({
    patient: { _id: ObjectId("0e093ebd20fd9ce181b30afb"),
               fullName: "Saule Kenzhebekova", phone: "+7 700 000 19 29" },
    doctor: { _id: ObjectId("9ac1aff2a7ff55ee9a6fda6f"),
              fullName: "Aruzhan Sadykova", specialty: "Neurology" },
    department: { _id: ObjectId("5dabfbaedbfc6adb06827cb4"), name: "Neurology" },
    startAt: new Date(time),
    durationMin: 20,
    status: "booked",
    reason: "Follow-up",
    createdAt: new Date()
  }))));
} catch (e) {
  if (e.code !== 11000) throw e;
  print("11000: one of these times is already taken");
}
