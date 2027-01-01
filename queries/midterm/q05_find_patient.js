// Q5 (operation 4). Find a patient by phone or by name and open the card
// with the last five visits.
printjson(db.patients.find(
  { $or: [{ phone: "+7 700 000 44 63" }, { fullName: "Bekzat Nurpeisov" }] },
  { fullName: 1, phone: 1, allergies: 1, recentVisits: 1, visitCount: 1 }
).toArray());
