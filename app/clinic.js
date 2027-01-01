// Driver script: one read (Q1) and one write (Q7) of the clinic database.
// The connection string comes from the environment variable MONGODB_URI.
const { MongoClient, ObjectId } = require("mongodb");

// Q1 (operation 1): booked times of one doctor in a period.
async function takenTimes(db, doctorId, from, to) {
  return db.collection("appointments")
    .find(
      { "doctor._id": doctorId, startAt: { $gte: from, $lt: to }, status: "booked" },
      { projection: { startAt: 1, durationMin: 1 } }
    )
    .sort({ startAt: 1 })
    .toArray();
}

// Q7 (operation 6): cancel a visit, only if it is still booked.
async function cancelAppointment(db, appointmentId) {
  const result = await db.collection("appointments").updateOne(
    { _id: appointmentId, status: "booked" },
    { $set: { status: "cancelled" } }
  );
  return result.modifiedCount === 1;
}

function show(title, visits) {
  console.log(title);
  for (const visit of visits) {
    const time = visit.startAt.toLocaleTimeString("en-GB",
      { timeZone: "Asia/Almaty", hour: "2-digit", minute: "2-digit" });
    console.log(`  ${time}, ${visit.durationMin} min`);
  }
}

async function main() {
  if (!process.env.MONGODB_URI) throw new Error("Set MONGODB_URI first");
  const client = new MongoClient(process.env.MONGODB_URI);
  try {
    const db = client.db();
    // Dr Aruzhan Sadykova, 21 January 2027, Almaty time
    const doctorId = new ObjectId("9ac1aff2a7ff55ee9a6fda6f");
    const from = new Date("2027-01-21T00:00:00+05:00");
    const to = new Date("2027-01-22T00:00:00+05:00");

    const before = await takenTimes(db, doctorId, from, to);
    show("Taken times before:", before);
    if (before.length === 0) return;

    const last = before[before.length - 1];
    console.log("Last visit cancelled:", await cancelAppointment(db, last._id));
    show("Taken times after:", await takenTimes(db, doctorId, from, to));
  } finally {
    await client.close();
  }
}

main().catch((err) => {
  console.error(err.message);
  process.exitCode = 1;
});
