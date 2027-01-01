// Creates the five collections with their validators and indexes.
// Run it on an empty database:
//   mongosh "$MONGODB_URI" --file schema/create_collections.js

const phonePattern = "^\\+7 \\d{3} \\d{3} \\d{2} \\d{2}$";
const timePattern = "^([01]\\d|2[0-3]):[0-5]\\d$";

db.createCollection("departments", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["name", "floor", "phone"],
    properties: {
      name: { bsonType: "string", minLength: 2, maxLength: 60 },
      floor: { bsonType: "number", minimum: 1, maximum: 9 },
      phone: { bsonType: "string", pattern: phonePattern }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("doctors", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["fullName", "specialty", "department",
               "experienceYears", "workingHours"],
    properties: {
      fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
      specialty: { enum: ["Cardiology", "Therapy", "Neurology",
                          "Dermatology", "Pediatrics", "Orthopedics"] },
      department: {
        bsonType: "object",
        required: ["_id", "name"],
        properties: {
          _id: { bsonType: "objectId" },
          name: { bsonType: "string", minLength: 2, maxLength: 60 }
        }
      },
      experienceYears: { bsonType: "number", minimum: 0, maximum: 60 },
      workingHours: {
        bsonType: "array",
        minItems: 1,
        maxItems: 7,
        items: {
          bsonType: "object",
          required: ["day", "from", "to"],
          properties: {
            day: { bsonType: "number", minimum: 1, maximum: 7 },
            from: { bsonType: "string", pattern: timePattern },
            to: { bsonType: "string", pattern: timePattern }
          }
        }
      }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("patients", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["fullName", "phone", "birthDate", "allergies",
               "recentVisits", "visitCount"],
    properties: {
      fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
      phone: { bsonType: "string", pattern: phonePattern },
      birthDate: { bsonType: "date" },
      allergies: {
        bsonType: "array",
        maxItems: 20,
        items: { bsonType: "string" }
      },
      emergencyContact: {
        bsonType: "object",
        required: ["fullName", "phone", "relation"],
        properties: {
          fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
          phone: { bsonType: "string", pattern: phonePattern },
          relation: { enum: ["spouse", "parent", "child", "sibling", "other"] }
        }
      },
      recentVisits: {
        bsonType: "array",
        maxItems: 5,
        items: {
          bsonType: "object",
          required: ["appointmentId", "startAt", "doctorName", "diagnosis"],
          properties: {
            appointmentId: { bsonType: "objectId" },
            startAt: { bsonType: "date" },
            doctorName: { bsonType: "string", minLength: 2, maxLength: 100 },
            diagnosis: { bsonType: "string", minLength: 1, maxLength: 200 }
          }
        }
      },
      visitCount: { bsonType: "number", minimum: 0 }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("appointments", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["patient", "doctor", "department", "startAt",
               "durationMin", "status", "createdAt"],
    properties: {
      patient: {
        bsonType: "object",
        required: ["_id", "fullName", "phone"],
        properties: {
          _id: { bsonType: "objectId" },
          fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
          phone: { bsonType: "string", pattern: phonePattern }
        }
      },
      doctor: {
        bsonType: "object",
        required: ["_id", "fullName", "specialty"],
        properties: {
          _id: { bsonType: "objectId" },
          fullName: { bsonType: "string", minLength: 2, maxLength: 100 },
          specialty: { bsonType: "string" }
        }
      },
      department: {
        bsonType: "object",
        required: ["_id", "name"],
        properties: {
          _id: { bsonType: "objectId" },
          name: { bsonType: "string", minLength: 2, maxLength: 60 }
        }
      },
      startAt: { bsonType: "date" },
      durationMin: { bsonType: "number", minimum: 10, maximum: 60 },
      status: { enum: ["booked", "completed", "cancelled", "no_show"] },
      reason: { bsonType: "string", maxLength: 200 },
      diagnosis: { bsonType: "string", maxLength: 200 },
      createdAt: { bsonType: "date" }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

db.createCollection("prescriptions", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["appointmentId", "patient", "status", "issuedAt", "items"],
    properties: {
      appointmentId: { bsonType: "objectId" },
      patient: {
        bsonType: "object",
        required: ["_id", "fullName"],
        properties: {
          _id: { bsonType: "objectId" },
          fullName: { bsonType: "string", minLength: 2, maxLength: 100 }
        }
      },
      status: { enum: ["active", "finished", "cancelled"] },
      issuedAt: { bsonType: "date" },
      endsAt: { bsonType: "date" },
      items: {
        bsonType: "array",
        minItems: 1,
        maxItems: 6,
        items: {
          bsonType: "object",
          required: ["name", "dose", "timesPerDay"],
          properties: {
            name: { bsonType: "string", minLength: 1 },
            dose: { bsonType: "string", minLength: 1 },
            timesPerDay: { bsonType: "number", minimum: 1, maximum: 6 },
            days: { bsonType: "number", minimum: 1, maximum: 365 }
          }
        }
      }
    }
  }},
  validationLevel: "strict",
  validationAction: "error"
});

// Operations 2 and 6: one booked visit per doctor and start time.
// A cancelled visit leaves the index, so its time is free again.
db.appointments.createIndex(
  { "doctor._id": 1, startAt: 1 },
  { unique: true, partialFilterExpression: { status: "booked" } }
);
// Operations 1 and 3: one doctor's day in time order.
db.appointments.createIndex({ "doctor._id": 1, startAt: 1, status: 1 });
// Operation 11 and the full history of a patient.
db.appointments.createIndex({ "patient._id": 1, startAt: -1 });
// Operation 7.
db.doctors.createIndex({ specialty: 1 });
// Operation 8.
db.prescriptions.createIndex({ "patient._id": 1, status: 1 });

print("Collections:", db.getCollectionNames().sort().join(", "));
