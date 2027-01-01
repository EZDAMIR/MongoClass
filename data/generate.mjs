// Generates synthetic clinic data and saves it as Extended JSON.
// Run it from the project folder: node data/generate.mjs
// The seed is fixed, so every run gives the same documents.
import { writeFileSync } from "node:fs";
import { faker } from "@faker-js/faker";
import { ObjectId, BSON } from "mongodb";

faker.seed(2532);
const NOW = new Date("2027-01-01T00:00:00Z");
faker.setDefaultRefDate(NOW);

const MINUTE = 60 * 1000;
const DAY = 24 * 60 * MINUTE;
const ALMATY = 5 * 60 * MINUTE; // Almaty is UTC+5

const pick = (list) => faker.helpers.arrayElement(list);
const weighted = (list) => faker.helpers.weightedArrayElement(list);
const chance = (p) => faker.datatype.boolean({ probability: p });
const int = (min, max) => faker.number.int({ min, max });
const id = () => new ObjectId(faker.database.mongodbObjectId());
// Always 000 in the middle, so the numbers look invented.
const phone = () =>
  `+7 700 000 ${faker.string.numeric(2)} ${faker.string.numeric(2)}`;
const save = (name, docs) => {
  writeFileSync(`data/${name}.json`, BSON.EJSON.stringify(docs, null, 2));
  console.log(name, docs.length);
};

// ---------- names ----------
const MALE = ["Arman", "Yerlan", "Timur", "Daniyar", "Nurlan", "Askar",
  "Ruslan", "Sanzhar", "Bekzat", "Alikhan", "Marat", "Olzhas"];
const FEMALE = ["Aigerim", "Dana", "Madina", "Aliya", "Zarina", "Kamila",
  "Saule", "Assel", "Gulnara", "Dinara", "Togzhan", "Aruzhan"];
const SURNAMES = ["Omarov", "Sadykov", "Akhmetov", "Nurpeisov", "Iskakov",
  "Serikov", "Kaliyev", "Zhumabayev", "Tulegenov", "Abdrakhmanov",
  "Bekturov", "Seitkali", "Mukhamedov", "Kenzhebekov", "Ospanov"];
const fullName = () => {
  const female = chance(0.5);
  const surname = pick(SURNAMES);
  return female
    ? `${pick(FEMALE)} ${surname.endsWith("v") ? surname + "a" : surname}`
    : `${pick(MALE)} ${surname}`;
};

// ---------- departments and doctors ----------
const DIAGNOSES = {
  Cardiology: ["Arterial hypertension", "Stable angina", "Arrhythmia"],
  Therapy: ["Acute bronchitis", "Seasonal flu", "Gastritis"],
  Neurology: ["Migraine", "Tension headache", "Sciatica"],
  Dermatology: ["Eczema", "Contact dermatitis", "Acne"],
  Pediatrics: ["Tonsillitis", "Otitis media", "Routine check, healthy"],
  Orthopedics: ["Ankle sprain", "Osteoarthritis", "Lower back pain"]
};
const SPECIALTIES = Object.keys(DIAGNOSES);

const departments = SPECIALTIES.map((name, i) => ({
  _id: id(), name, floor: 1 + Math.floor(i / 2), phone: phone()
}));

const doctors = [];
for (let i = 0; i < 24; i++) {
  const department = departments[i % departments.length];
  const shortFriday = chance(0.5);
  doctors.push({
    _id: id(),
    fullName: fullName(),
    specialty: department.name,
    department: { _id: department._id, name: department.name },
    experienceYears: int(1, 35),
    workingHours: [1, 2, 3, 4, 5].map((day) => ({
      day, from: "09:00", to: day === 5 && shortFriday ? "16:00" : "18:00"
    }))
  });
}

// ---------- patients ----------
const ALLERGIES = ["Penicillin", "Pollen", "Ibuprofen", "Nuts", "Latex"];
const patients = [];
for (let i = 0; i < 300; i++) {
  const patient = {
    _id: id(),
    fullName: fullName(),
    phone: phone(),
    birthDate: faker.date.birthdate({ mode: "age", min: 1, max: 85 }),
    allergies: chance(0.3) ? faker.helpers.arrayElements(ALLERGIES, int(1, 2)) : []
  };
  if (chance(0.7)) {
    patient.emergencyContact = {
      fullName: fullName(), phone: phone(),
      relation: pick(["spouse", "parent", "child", "sibling", "other"])
    };
  }
  patient.recentVisits = []; // filled from the appointments below
  patient.visitCount = 0;
  patients.push(patient);
}

// ---------- appointments ----------
// The first 4 doctors and the first 60 patients are far more active.
const pickDoctor = () => weighted(
  doctors.map((value, i) => ({ value, weight: i < 4 ? 10 : 1 })));
const pickPatient = () => weighted(
  patients.map((value, i) => ({ value, weight: i < 60 ? 6 : 1 })));
const minutes = (time) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

// Returns a random 20-minute slot inside the doctor's working hours,
// or null when the doctor does not work on that day.
function pickSlot(doctor, dayOffset) {
  const midnight = new Date(NOW.getTime() + dayOffset * DAY);
  const weekday = midnight.getUTCDay() || 7; // 1 is Monday, 7 is Sunday
  const hours = doctor.workingHours.find((row) => row.day === weekday);
  if (!hours) return null;
  const slots = (minutes(hours.to) - minutes(hours.from)) / 20;
  const start = minutes(hours.from) + int(0, slots - 1) * 20;
  return new Date(midnight.getTime() + start * MINUTE - ALMATY);
}

const REASONS = ["First visit", "Follow-up", "Test results", "Pain", "Annual check"];
const appointments = [];
const taken = new Set();
while (appointments.length < 1000) {
  // 100 visits are 13 to 18 months old, so operation 10 has something to
  // delete. The rest go from six months ago to three weeks ahead.
  const dayOffset = appointments.length < 100 ? int(-540, -395) : int(-180, 21);
  const doctor = pickDoctor();
  const patient = pickPatient();
  const startAt = pickSlot(doctor, dayOffset);
  if (!startAt) continue;
  const key = `${doctor._id} ${startAt.toISOString()}`;
  if (taken.has(key)) continue; // never the same doctor and time twice
  taken.add(key);

  const status = startAt > NOW ? "booked" : weighted([
    { value: "completed", weight: 80 },
    { value: "cancelled", weight: 12 },
    { value: "no_show", weight: 8 }
  ]);
  const visit = {
    _id: id(),
    patient: { _id: patient._id, fullName: patient.fullName, phone: patient.phone },
    doctor: { _id: doctor._id, fullName: doctor.fullName, specialty: doctor.specialty },
    department: doctor.department,
    startAt,
    durationMin: 20,
    status
  };
  if (chance(0.7)) visit.reason = pick(REASONS);
  if (status === "completed") visit.diagnosis = pick(DIAGNOSES[doctor.specialty]);
  visit.createdAt = new Date(
    Math.min(startAt.getTime(), NOW.getTime()) - int(1, 14) * DAY);
  appointments.push(visit);
}

// ---------- copies in the patient card ----------
for (const patient of patients) {
  const done = appointments
    .filter((a) => a.status === "completed" && a.patient._id === patient._id)
    .sort((a, b) => b.startAt - a.startAt);
  patient.visitCount = done.length;
  patient.recentVisits = done.slice(0, 5).map((a) => ({
    appointmentId: a._id, startAt: a.startAt,
    doctorName: a.doctor.fullName, diagnosis: a.diagnosis
  }));
}

// ---------- prescriptions, for about 60% of completed visits ----------
const MEDICINES = [
  { name: "Amlodipine", dose: "5 mg" }, { name: "Indapamide", dose: "1.5 mg" },
  { name: "Ibuprofen", dose: "200 mg" }, { name: "Cetirizine", dose: "10 mg" },
  { name: "Omeprazole", dose: "20 mg" }, { name: "Paracetamol", dose: "500 mg" }
];
const prescriptions = [];
for (const visit of appointments) {
  if (visit.status !== "completed" || !chance(0.6)) continue;
  const longTerm = chance(0.15); // no days and no end date
  const items = faker.helpers.arrayElements(MEDICINES, int(1, 3)).map((m) => {
    const item = { ...m, timesPerDay: int(1, 3) };
    if (!longTerm) item.days = pick([7, 10, 14, 30, 90]);
    return item;
  });
  const issuedAt = new Date(visit.startAt.getTime() + 15 * MINUTE);
  const prescription = {
    _id: id(),
    appointmentId: visit._id,
    patient: { _id: visit.patient._id, fullName: visit.patient.fullName },
    status: "active",
    issuedAt
  };
  if (!longTerm) {
    const days = Math.max(...items.map((item) => item.days));
    prescription.endsAt = new Date(issuedAt.getTime() + days * DAY);
    if (prescription.endsAt < NOW) prescription.status = "finished";
  }
  if (chance(0.04)) prescription.status = "cancelled";
  prescription.items = items;
  prescriptions.push(prescription);
}

save("departments", departments);
save("doctors", doctors);
save("patients", patients);
save("appointments", appointments);
save("prescriptions", prescriptions);
