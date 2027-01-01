// Q11 (operation 10). Delete cancelled visits older than 12 months.
// Runs once a month, so a second run deletes nothing.
const border = new Date();
border.setFullYear(border.getFullYear() - 1);
printjson(db.appointments.deleteMany({
  status: "cancelled",
  startAt: { $lt: border }
}));
