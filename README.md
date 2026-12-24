# CHL Living

**CHL Urja** is a web portal for care homes whose residents wear a health wristband. Nurses, staff and administrators see every resident on one screen and know who needs attention first.

> **This is a prototype.** All residents, readings and alerts are made up. The limits behind "Warning" and "Critical" are placeholders, not medical rules. Do not use it for real care.

![Dashboard with resident totals, a critical alert and the latest readings](docs/dashboard.png)

## What it does

| Page | What you see |
|---|---|
| **Dashboard** | Residents, bands and critical alerts at a glance |
| **Live Monitoring** | Every band in one table: heart rate, heart rate variability, blood oxygen, breathing rate and skin temperature. Filter by status or search by name, room or device |
| **Patients** | Each resident's details, latest readings and charts from the last hour to the last 7 days |
| **Medical Records** | Conditions, medicines, prescriptions, lab reports, documents and care notes |
| **Devices** | Which band belongs to whom, and whether it is online |
| **Alerts** | Open and acknowledged alerts, by severity |
| **Reports** | An overview of the care home, with a CSV export |
| **Settings** | Profile, notifications and monitoring setup |

What a person can see and do depends on their role: administrator, nurse or staff.

| Live monitoring | One resident |
|---|---|
| ![Table with the readings of every resident](docs/live-monitoring.png) | ![Current readings and charts of one resident](docs/resident.png) |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22.12 or newer.

```bash
git clone https://github.com/Sarthak195/chl-living.git
cd chl-living
npm install
npm run dev
```

Open http://localhost:5173 and pick a role. There is no password.

The **Connect live band** link needs our server and an access code, so it does not work in a local copy.

## What comes next

- Phone apps for iPhone and Android that pass on the band's readings
- A backend that stores the readings, with real sign-in
- Warning limits approved by medical staff

## For developers

Built with React, Vite, Tailwind CSS and Recharts.

| Folder or file | What is in it |
|---|---|
| `src/pages` | One file per page |
| `src/components` | The parts the pages are built from |
| `src/services` | Where the data comes from: simulated now, a backend later |
| `src/mock` | The made-up residents, readings and alerts |
| `src/utils/constants.js` | Roles, permissions and warning limits |
