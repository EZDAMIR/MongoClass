// Q9 (operation 8). Which prescriptions does Askar Ospanov still take,
// and which doctor wrote them?
// $not with $lt keeps long-term prescriptions, which have no end date.
printjson(db.prescriptions.aggregate([
  { $match: {
      "patient._id": ObjectId("fad009fceb89b5cbdeae7e8c"),
      status: "active",
      endsAt: { $not: { $lt: new Date() } }
  } },
  { $lookup: { from: "appointments", localField: "appointmentId",
               foreignField: "_id", as: "visit" } },
  { $project: { _id: 0, items: 1, endsAt: 1,
                doctor: { $first: "$visit.doctor.fullName" } } }
]).toArray());
