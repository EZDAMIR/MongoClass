// Q8 (operation 7). Which cardiologists and therapists have more than
// ten years of experience? The most experienced first.
printjson(db.doctors.find(
  { $and: [
    { specialty: { $in: ["Cardiology", "Therapy"] } },
    { experienceYears: { $gt: 10 } }
  ] },
  { _id: 0, fullName: 1, specialty: 1, experienceYears: 1 }
).sort({ experienceYears: -1 }).toArray());
