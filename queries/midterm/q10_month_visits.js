// Q10 (operation 9). Which visits of January 2027 took place or are still
// planned? Cancelled visits and no-shows are left out.
// Prints the number of visits and the first five.
const filter = {
  startAt: { $gte: ISODate("2026-12-31T19:00:00Z"),
             $lte: ISODate("2027-01-31T18:59:59Z") },
  $nor: [{ status: "cancelled" }, { status: "no_show" }]
};
print("Visits in January 2027:", db.appointments.countDocuments(filter));
printjson(db.appointments.find(
  filter,
  { _id: 0, startAt: 1, status: 1, "department.name": 1 }
).sort({ startAt: 1 }).limit(5).toArray());
