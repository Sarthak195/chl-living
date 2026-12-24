// Simulated residents for DEMO mode. Clearly fictional sample data.
// Baseline vitals seed the biometric simulator; `scenario` biases a resident
// toward normal / warning / critical / offline so the demo is lively.

export const NURSES = [
  'Priya Nair',
  'Anita Rao',
  'Meera Joseph',
  'Sunita Desai',
]

export const RESIDENTS = [
  {
    id: 'r1', name: 'Kamala Iyer', gender: 'Female', dob: '1941-04-12',
    room: 'A-101', bed: '1', deviceId: 'SB-1042', assignedNurse: 'Priya Nair',
    admittedOn: '2024-11-02', scenario: 'normal', photo: null,
    conditions: ['Hypertension', 'Type 2 Diabetes'],
    allergies: ['Penicillin'],
    meds: ['Amlodipine 5mg', 'Metformin 500mg'],
    baseline: { hr: 74, hrv: 46, spo2: 97, rr: 16, temp: 33.4 },
  },
  {
    id: 'r2', name: 'Ramesh Gupta', gender: 'Male', dob: '1938-09-30',
    room: 'A-101', bed: '2', deviceId: 'SB-1043', assignedNurse: 'Priya Nair',
    admittedOn: '2024-09-18', scenario: 'warning', photo: null,
    conditions: ['Atrial Fibrillation', 'COPD'],
    allergies: [],
    meds: ['Warfarin 3mg', 'Salbutamol inhaler'],
    baseline: { hr: 92, hrv: 28, spo2: 93, rr: 21, temp: 33.8 },
  },
  {
    id: 'r3', name: 'Lakshmi Menon', gender: 'Female', dob: '1945-01-22',
    room: 'A-102', bed: '1', deviceId: 'SB-1051', assignedNurse: 'Anita Rao',
    admittedOn: '2025-02-10', scenario: 'critical', photo: null,
    conditions: ['Congestive Heart Failure'],
    allergies: ['Sulfa drugs'],
    meds: ['Furosemide 40mg', 'Carvedilol 6.25mg'],
    baseline: { hr: 118, hrv: 16, spo2: 88, rr: 26, temp: 34.1 },
  },
  {
    id: 'r4', name: 'Abdul Karim', gender: 'Male', dob: '1943-06-05',
    room: 'A-102', bed: '2', deviceId: 'SB-1052', assignedNurse: 'Anita Rao',
    admittedOn: '2024-12-01', scenario: 'normal', photo: null,
    conditions: ['Osteoarthritis'],
    allergies: [],
    meds: ['Paracetamol 500mg PRN'],
    baseline: { hr: 70, hrv: 52, spo2: 98, rr: 15, temp: 33.2 },
  },
  {
    id: 'r5', name: 'Sarojini Pillai', gender: 'Female', dob: '1936-11-14',
    room: 'A-103', bed: '1', deviceId: 'SB-1060', assignedNurse: 'Meera Joseph',
    admittedOn: '2024-07-22', scenario: 'offline', photo: null,
    conditions: ['Dementia', 'Hypothyroidism'],
    allergies: ['Latex'],
    meds: ['Levothyroxine 50mcg', 'Donepezil 5mg'],
    baseline: { hr: 76, hrv: 40, spo2: 96, rr: 17, temp: 33.5 },
  },
  {
    id: 'r6', name: 'Joseph Thomas', gender: 'Male', dob: '1940-03-19',
    room: 'A-103', bed: '2', deviceId: 'SB-1061', assignedNurse: 'Meera Joseph',
    admittedOn: '2025-01-05', scenario: 'normal', photo: null,
    conditions: ['Post-stroke rehabilitation'],
    allergies: [],
    meds: ['Aspirin 75mg', 'Atorvastatin 20mg'],
    baseline: { hr: 78, hrv: 44, spo2: 97, rr: 16, temp: 33.6 },
  },
  {
    id: 'r7', name: 'Fatima Sheikh', gender: 'Female', dob: '1947-08-27',
    room: 'B-201', bed: '1', deviceId: 'SB-1070', assignedNurse: 'Sunita Desai',
    admittedOn: '2025-03-14', scenario: 'warning', photo: null,
    conditions: ['Chronic Kidney Disease'],
    allergies: ['Contrast dye'],
    meds: ['Erythropoietin', 'Calcium carbonate'],
    baseline: { hr: 88, hrv: 30, spo2: 94, rr: 20, temp: 33.7 },
  },
  {
    id: 'r8', name: 'Vijay Malhotra', gender: 'Male', dob: '1942-12-08',
    room: 'B-201', bed: '2', deviceId: 'SB-1071', assignedNurse: 'Sunita Desai',
    admittedOn: '2024-10-30', scenario: 'normal', photo: null,
    conditions: ['Benign Prostatic Hyperplasia'],
    allergies: [],
    meds: ['Tamsulosin 0.4mg'],
    baseline: { hr: 72, hrv: 48, spo2: 98, rr: 15, temp: 33.3 },
  },
  {
    id: 'r9', name: 'Gita Bhattacharya', gender: 'Female', dob: '1939-05-16',
    room: 'B-202', bed: '1', deviceId: 'SB-1080', assignedNurse: 'Priya Nair',
    admittedOn: '2025-01-28', scenario: 'normal', photo: null,
    conditions: ['Parkinson disease'],
    allergies: ['Codeine'],
    meds: ['Levodopa-Carbidopa'],
    baseline: { hr: 75, hrv: 42, spo2: 97, rr: 16, temp: 33.5 },
  },
  {
    id: 'r10', name: 'Harbans Singh', gender: 'Male', dob: '1937-02-02',
    room: 'B-202', bed: '2', deviceId: 'SB-1081', assignedNurse: 'Anita Rao',
    admittedOn: '2024-08-09', scenario: 'warning', photo: null,
    conditions: ['Type 2 Diabetes', 'Diabetic neuropathy'],
    allergies: [],
    meds: ['Insulin glargine', 'Gabapentin 300mg'],
    baseline: { hr: 96, hrv: 26, spo2: 95, rr: 19, temp: 33.9 },
  },
  {
    id: 'r11', name: 'Rosamma Varghese', gender: 'Female', dob: '1944-10-11',
    room: 'B-203', bed: '1', deviceId: 'SB-1090', assignedNurse: 'Meera Joseph',
    admittedOn: '2025-02-25', scenario: 'normal', photo: null,
    conditions: ['Osteoporosis'],
    allergies: [],
    meds: ['Alendronate', 'Vitamin D3'],
    baseline: { hr: 73, hrv: 47, spo2: 98, rr: 15, temp: 33.4 },
  },
  {
    id: 'r12', name: 'Mohan Reddy', gender: 'Male', dob: '1941-07-21',
    room: 'B-203', bed: '2', deviceId: 'SB-1091', assignedNurse: 'Sunita Desai',
    admittedOn: '2024-12-19', scenario: 'normal', photo: null,
    conditions: ['Hyperlipidemia'],
    allergies: ['Aspirin'],
    meds: ['Rosuvastatin 10mg'],
    baseline: { hr: 77, hrv: 45, spo2: 97, rr: 16, temp: 33.5 },
  },
]

export function getResidentById(id) {
  return RESIDENTS.find((r) => r.id === id) || null
}

// Builds a sample medical record for a resident. Derives conditions / allergies
// / medications from the resident, plus canned sample entries. DEMO only.
export function buildMedicalRecord(resident) {
  if (!resident) return null
  const since = resident.admittedOn
  return {
    residentId: resident.id,
    medicalHistory: [
      { date: '2021-06-14', event: 'Diagnosed: ' + (resident.conditions[0] || 'General review'), note: 'Initial diagnosis at district hospital.' },
      { date: '2023-03-02', event: 'Hospitalization', note: 'Admitted for observation, discharged stable.' },
      { date: since, event: 'Admitted to CHL Urja care facility', note: 'Baseline assessment completed.' },
    ],
    conditions: resident.conditions.map((name) => ({ name, since: '2021', status: 'Active' })),
    allergies: resident.allergies.map((substance) => ({
      substance, reaction: 'Documented hypersensitivity', severity: 'Moderate',
    })),
    surgeries: resident.id.endsWith('3') || resident.id.endsWith('6')
      ? [{ procedure: 'Cataract extraction', date: '2019-11-20', hospital: 'City Eye Care' }]
      : [],
    medications: resident.meds.map((m) => ({
      name: m, dose: m.split(' ').slice(1).join(' ') || 'As directed',
      frequency: 'Once daily', route: 'Oral', since: '2023',
    })),
    medicationSchedule: [
      { time: '08:00', medication: resident.meds[0] || 'Multivitamin', status: 'given' },
      { time: '14:00', medication: resident.meds[1] || 'Paracetamol PRN', status: 'due' },
      { time: '20:00', medication: resident.meds[0] || 'Multivitamin', status: 'scheduled' },
    ],
    prescriptions: [
      { date: '2025-03-01', prescriber: 'Dr. R. Menon', items: resident.meds },
    ],
    consultations: [
      { date: '2025-03-01', doctor: 'Dr. R. Menon', specialty: 'Geriatrics', summary: 'Routine review, medications continued.' },
      { date: '2025-01-15', doctor: 'Dr. S. Kapoor', specialty: 'Cardiology', summary: 'ECG within expected range for age.' },
    ],
    labReports: [
      { date: '2025-03-05', panel: 'Complete Blood Count', result: 'Within range', flagged: false },
      { date: '2025-03-05', panel: 'HbA1c', result: resident.conditions.includes('Type 2 Diabetes') ? '7.8%' : '5.4%', flagged: resident.conditions.includes('Type 2 Diabetes') },
    ],
    documents: [
      { name: 'Discharge summary 2023.pdf', type: 'pdf', date: '2023-03-10', sizeKB: 420 },
      { name: 'Chest X-ray report.pdf', type: 'pdf', date: '2024-12-02', sizeKB: 310 },
    ],
    careNotes: [
      { date: '2025-03-20', author: resident.assignedNurse, note: 'Resident ambulating well, good appetite.' },
      { date: '2025-03-18', author: resident.assignedNurse, note: 'Reported mild dizziness in the morning, resolved.' },
    ],
    emergencyHistory: resident.scenario === 'critical'
      ? [{ date: '2025-03-22', type: 'Rapid response: low SpO2', outcome: 'Stabilized with supplemental oxygen.' }]
      : [],
  }
}
