#!/usr/bin/env node
/**
 * Seed one server-backed flagship demo session.
 *
 * Requires DATABASE_URL (the Supabase PostgreSQL connection string) and the
 * migrations in supabase/migrations to be applied first. This script is for the
 * server-backed version of the demos. The static preview build seeds the same
 * records in components/demos/{pharmacy,university}/data.ts and keeps them in
 * the browser session.
 *
 * Usage:
 *   node scripts/seed-flagship-demo.mjs --scope pharmacy
 *   node scripts/seed-flagship-demo.mjs --scope university
 *   node scripts/seed-flagship-demo.mjs --scope all --hours 8
 *
 * It prints a session token once. Store it in your secret manager; only a hash
 * is written to the database. Do not commit the token.
 */
import crypto from 'node:crypto';
import pg from 'pg';

const args = process.argv.slice(2);
const scopeArg = args.includes('--scope') ? args[args.indexOf('--scope') + 1] : 'all';
const hours = args.includes('--hours') ? Number(args[args.indexOf('--hours') + 1]) : 8;
const scopes = scopeArg === 'all' ? ['pharmacy', 'university'] : [scopeArg];

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is not set. Apply the migrations first, then export DATABASE_URL.');
  process.exit(1);
}
if (!scopes.every((scope) => ['pharmacy', 'university'].includes(scope))) {
  console.error('Use --scope pharmacy, --scope university or --scope all.');
  process.exit(1);
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: /localhost|127\.0\.0\.1/.test(process.env.DATABASE_URL) ? undefined : { rejectUnauthorized: false }
});

const token = crypto.randomBytes(32).toString('base64url');
const tokenHash = crypto.createHash('sha256').update(token).digest('hex');
const expiresAt = new Date(Date.now() + hours * 60 * 60 * 1000);

async function seedPharmacy(client, sessionId) {
  const categories = [
    ['Pain relief', 'pain-relief'],
    ['Cold & flu', 'cold-flu'],
    ['Gut health', 'gut-health'],
    ['Vitamins', 'vitamins'],
    ['Diabetes care', 'diabetes-care'],
    ['Skin care', 'skin-care'],
    ['First aid', 'first-aid']
  ];
  const categoryIds = {};
  for (const [name, slug] of categories) {
    const { rows } = await client.query(
      'INSERT INTO medicine_categories (session_id, name, slug) VALUES ($1,$2,$3) RETURNING id',
      [sessionId, name, slug]
    );
    categoryIds[slug] = rows[0].id;
  }

  const suppliers = [
    ['Northline Distributors', 'orders@northline.example', 2, 'Net 21'],
    ['Mediline Wholesale', 'desk@mediline.example', 1, 'Net 15'],
    ['Apex Pharma Supply', 'supply@apexpharma.example', 3, 'Net 30']
  ];
  const supplierIds = [];
  for (const [name, email, lead, terms] of suppliers) {
    const { rows } = await client.query(
      `INSERT INTO suppliers (session_id, name, contact_email, lead_time_days, payment_terms)
       VALUES ($1,$2,$3,$4,$5) RETURNING id`,
      [sessionId, name, email, lead, terms]
    );
    supplierIds.push(rows[0].id);
  }

  const medicines = [
    ['Paracetamol 650', 'Paracetamol 650 mg', 'Cipla', 'MED-PAR-650', '8901234500011', 'Tablet', '10 tablets', 4200, 12, false, 40, 'pain-relief', 0],
    ['Amoxicillin 500', 'Amoxicillin 500 mg', 'Sun Pharma', 'MED-AMX-500', '8901234500028', 'Capsule', '10 capsules', 11800, 12, true, 30, 'cold-flu', 0],
    ['Cetirizine 10', 'Cetirizine hydrochloride 10 mg', 'Dr. Reddy’s', 'MED-CET-010', '8901234500035', 'Tablet', '10 tablets', 3600, 12, false, 50, 'cold-flu', 1],
    ['Pantoprazole 40', 'Pantoprazole sodium 40 mg', 'Alkem', 'MED-PAN-040', '8901234500042', 'Tablet', '15 tablets', 13200, 12, true, 25, 'gut-health', 1],
    ['Metformin 500', 'Metformin hydrochloride 500 mg', 'USV', 'MED-MET-500', '8901234500059', 'Tablet', '20 tablets', 7800, 5, true, 40, 'diabetes-care', 2],
    ['Vitamin D3 60K', 'Cholecalciferol 60,000 IU', 'Mankind', 'MED-VD3-60K', '8901234500066', 'Sachet', '4 sachets', 9600, 12, false, 30, 'vitamins', 2],
    ['ORS electrolyte', 'Oral rehydration salts', 'FDC', 'MED-ORS-200', '8901234500073', 'Powder', '200 ml sachet', 2200, 5, false, 60, 'gut-health', 0],
    ['Salbutamol inhaler', 'Salbutamol 100 mcg/dose', 'Cipla', 'MED-SAL-100', '8901234500080', 'Inhaler', '200 doses', 24800, 12, true, 15, 'cold-flu', 1]
  ];
  const medicineIds = [];
  for (const [name, generic, maker, sku, barcode, form, pack, price, tax, rx, reorder, category, supplierIndex] of medicines) {
    const { rows } = await client.query(
      `INSERT INTO medicines (session_id, category_id, supplier_id, name, generic_name, manufacturer,
         sku, barcode, form, pack_size, selling_price_paise, tax_rate, prescription_required, reorder_threshold)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
      [sessionId, categoryIds[category], supplierIds[supplierIndex], name, generic, maker, sku, barcode,
        form, pack, price, tax, rx, reorder]
    );
    medicineIds.push(rows[0].id);
  }

  const batches = [
    [0, 'P24A', '2027-04-30', 86, 2800],
    [1, 'A23F', '2027-01-31', 18, 8200],
    [2, 'C25B', '2027-09-30', 210, 2200],
    [3, 'D24X', '2026-12-31', 12, 9600],
    [4, 'M24T', '2027-06-30', 34, 5400],
    [5, 'V24Q', '2027-03-31', 58, 6800],
    [6, 'O25A', '2027-07-31', 148, 1400],
    [7, 'S24L', '2027-02-28', 22, 19200]
  ];
  for (const [index, batch, expiry, qty, purchase] of batches) {
    await client.query(
      `INSERT INTO medicine_batches (session_id, medicine_id, batch_number, expires_on, quantity_available, purchase_price_paise)
       VALUES ($1,$2,$3,$4,$5,$6)`,
      [sessionId, medicineIds[index], batch, expiry, qty, purchase]
    );
  }

  const { rows: customerRows } = await client.query(
    `INSERT INTO customers (session_id, name, phone, address) VALUES ($1,$2,$3,$4) RETURNING id`,
    [sessionId, 'Demo customer', '+91 90000 00000', '14 Carter Road, Bandra West']
  );
  await client.query(
    `INSERT INTO prescription_reviews (session_id, reference, customer_id, summary)
     VALUES ($1,$2,$3,$4)`,
    [sessionId, 'RX-2041', customerRows[0].id, 'Fictional prescription review request for the MediNova demo.']
  );

  console.log(`Pharmacy seeded: ${medicines.length} medicines, ${batches.length} batches.`);
}

async function seedUniversity(client, sessionId) {
  const { rows: universityRows } = await client.query(
    `INSERT INTO universities (session_id, name, short_name, city, founded_year)
     VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [sessionId, 'Aurevia University', 'Aurevia', 'Pune', 1968]
  );
  const universityId = universityRows[0].id;

  const departments = [
    ['Computer Science & Engineering', 'CSE'],
    ['Design & Media', 'DM'],
    ['Business & Economics', 'BE'],
    ['Life Sciences', 'LS'],
    ['Architecture', 'ARCH'],
    ['Humanities', 'HUM']
  ];
  const departmentIds = {};
  for (const [name, code] of departments) {
    const { rows } = await client.query(
      'INSERT INTO departments (session_id, university_id, name, code) VALUES ($1,$2,$3,$4) RETURNING id',
      [sessionId, universityId, name, code]
    );
    departmentIds[code] = rows[0].id;
  }

  const programs = [
    ['B.Tech Computer Science', 'CSE', 'Undergraduate', 4, 24000000, 120],
    ['B.Des Interaction Design', 'DM', 'Undergraduate', 4, 21000000, 60],
    ['BBA Business Analytics', 'BE', 'Undergraduate', 3, 18500000, 90],
    ['M.Sc Data Science', 'CSE', 'Postgraduate', 2, 26000000, 45],
    ['M.Arch Sustainable Cities', 'ARCH', 'Postgraduate', 2, 22500000, 30],
    ['Ph.D Research', 'LS', 'Doctoral', 4, 12000000, 20]
  ];
  const programIds = [];
  for (const [name, dept, level, years, fee, seats] of programs) {
    const { rows } = await client.query(
      `INSERT INTO programs (session_id, department_id, name, level, duration_years, annual_fee_paise, seats, description)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
      [sessionId, departmentIds[dept], name, level, years, fee, seats, 'Demonstration programme record.']
    );
    programIds.push(rows[0].id);
  }

  const { rows: sessionRows } = await client.query(
    `INSERT INTO academic_sessions (session_id, label, starts_on, ends_on, is_current)
     VALUES ($1,$2,CURRENT_DATE,CURRENT_DATE + 300,true) RETURNING id`,
    [sessionId, '2026–27']
  );
  const { rows: semesterRows } = await client.query(
    `INSERT INTO semesters (session_id, academic_session_id, number, starts_on, ends_on)
     VALUES ($1,$2,1,CURRENT_DATE,CURRENT_DATE + 140) RETURNING id`,
    [sessionId, sessionRows[0].id]
  );

  const { rows: facultyRows } = await client.query(
    `INSERT INTO faculty (session_id, department_id, full_name, email, title)
     VALUES ($1,$2,$3,$4,$5) RETURNING id`,
    [sessionId, departmentIds.CSE, 'Dr. Aparna Menon', 'aparna.menon@demo.aurevia.example', 'Professor & Dean, Research']
  );
  const { rows: subjectRows } = await client.query(
    `INSERT INTO subjects (session_id, program_id, faculty_id, name, code, credits, semester_number)
     VALUES ($1,$2,$3,$4,$5,4,5) RETURNING id`,
    [sessionId, programIds[0], facultyRows[0].id, 'Data Structures', 'CSE-301']
  );

  const { rows: studentRows } = await client.query(
    `INSERT INTO students (session_id, program_id, student_number, full_name, email, semester_number)
     VALUES ($1,$2,$3,$4,$5,5) RETURNING id`,
    [sessionId, programIds[0], 'AVS-2041', 'Ishita Rao', 'ishita.rao@demo.aurevia.example']
  );
  await client.query(
    `INSERT INTO enrollments (session_id, student_id, subject_id, semester_id)
     VALUES ($1,$2,$3,$4)`,
    [sessionId, studentRows[0].id, subjectRows[0].id, semesterRows[0].id]
  );
  await client.query(
    `INSERT INTO fee_records (session_id, student_id, label, amount_paise, due_on)
     VALUES ($1,$2,$3,$4,CURRENT_DATE + 20)`,
    [sessionId, studentRows[0].id, 'Semester 5 tuition', 12000000]
  );

  const applications = [
    ['AV-2027-1042', 'Sara Khan', 'sara.khan@demo.example', 0, 'under_review'],
    ['AV-2027-1043', 'Dev Patel', 'dev.patel@demo.example', 1, 'submitted']
  ];
  for (const [number, name, email, programIndex, status] of applications) {
    await client.query(
      `INSERT INTO admissions (session_id, application_number, applicant_name, email, board, result_summary, program_id, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [sessionId, number, name, email, 'CBSE', '92.4%', programIds[programIndex], status]
    );
  }

  console.log(`University seeded: ${departments.length} departments, ${programs.length} programmes, 2 applications.`);
}

try {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    for (const scope of scopes) {
      // Each scope needs its own session row and therefore its own token hash.
      const scopeHash = crypto.createHash('sha256').update(`${scope}:${token}`).digest('hex');
      const { rows } = await client.query(
        `INSERT INTO demo_sessions (token_hash, scope, status, expires_at)
         VALUES ($1,$2,'active',$3) RETURNING id`,
        [scopeHash, scope, expiresAt]
      );
      const sessionId = rows[0].id;
      if (scope === 'pharmacy') await seedPharmacy(client, sessionId);
      else await seedUniversity(client, sessionId);
      await client.query(
        `INSERT INTO demo_seed_runs (session_id, seed_version, row_counts)
         VALUES ($1,$2,$3)`,
        [sessionId, '2026.12.26', JSON.stringify({ scope })]
      );
    }
    await client.query('COMMIT');
    console.log(`\nSession expires: ${expiresAt.toISOString()}`);
    console.log('Demo session token (store securely, shown once):');
    for (const scope of scopes) console.log(`${scope}: ${token}`);
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
} finally {
  await pool.end();
}
