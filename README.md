# Clinic appointment system

Midterm project for Advanced Databases (NoSQL), group SE-2532.
Team: Damir Shuitinov, Kashtayeva Yasmina.

The database books visits to a clinic. All data is synthetic: every name, phone number and diagnosis is generated.

## Tools

| Tool | Version the code was tested with |
| --- | --- |
| MongoDB Community Server | 8.3 (8.0 or newer is needed) |
| mongosh | 2.14.4 |
| MongoDB Database Tools (mongoimport) | 100.11.0 |
| Node.js | 22.24 (this version or newer is needed) |

## Rebuild the database

Run the commands from the project folder, in Terminal on Mac or Linux, or in Git Bash on Windows.

```bash
# 1. Packages and address
npm install
export MONGODB_URI="mongodb://localhost:27017/clinic"

# 2. Start from an empty database (this deletes the clinic database)
mongosh "$MONGODB_URI" --quiet --eval "db.dropDatabase()"

# 3. Collections, validators and indexes
mongosh "$MONGODB_URI" --quiet --file schema/create_collections.js

# 4. Data: generate it, then load it with insertMany and mongoimport
node data/generate.mjs
mongosh "$MONGODB_URI" --quiet --file data/load_small.js
mongoimport --uri "$MONGODB_URI" --collection patients --file data/patients.json --jsonArray
mongoimport --uri "$MONGODB_URI" --collection appointments --file data/appointments.json --jsonArray
mongoimport --uri "$MONGODB_URI" --collection prescriptions --file data/prescriptions.json --jsonArray

# 5. Checks: no broken references, and one insert that the validator rejects
mongosh "$MONGODB_URI" --quiet --file queries/check_references.js
mongosh "$MONGODB_URI" --quiet --file schema/rejected_insert.js

# 6. Queries, in order
for f in queries/midterm/*.js; do echo "== $f"; mongosh "$MONGODB_URI" --quiet --file "$f"; done

# 7. Driver script
node app/clinic.js
```

After step 4 the database holds 6 departments, 24 doctors, 300 patients, 1,000 appointments and 417 prescriptions.
Q2, Q3, Q6, Q7, Q11, Q12 and the driver script change the data, so start again from step 2 to get the first results back.

The app reads the connection string from `MONGODB_URI`. `.env.example` shows its format; never commit the real one.

## Folders

| Folder | Content |
| --- | --- |
| `schema/` | `create_collections.js` with validators and indexes, `rejected_insert.js` |
| `data/` | `generate.mjs`, `load_small.js`, generated JSON files, `samples/` from Assignment 3 |
| `queries/midterm/` | Twelve queries, `q01` to `q12`; each names its question and workload operation |
| `queries/check_references.js` | Looks for orphaned references |
| `app/` | `clinic.js`, the Node.js driver script |
| `docs/a3/` | Assignment 3: report, ERD and CRD |
| `docs/midterm/` | UML diagrams and the final CRD |
