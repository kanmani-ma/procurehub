# ProcureHub Backend

Backend stack: Node.js + Express.js + MySQL.

## Setup
1. Install Node.js LTS and MySQL Server.
2. Open MySQL Workbench and execute `schema.sql`.
3. Copy `.env.example` to `.env`.
4. Enter your MySQL password in `.env`.
5. Open a terminal in this folder and run:

```bash
npm install
npm run dev
```

6. Test in browser: `http://localhost:3000/api/health`

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/api/health` | Check server and database |
| GET | `/api/dashboard` | Dashboard summary |
| GET, POST | `/api/vendors` | List / add vendors |
| DELETE | `/api/vendors/:id` | Remove vendor |
| GET, POST | `/api/requests` | List / create requests |
| PATCH | `/api/requests/:id/status` | Approve or reject |
| GET, POST | `/api/quotations` | List / add quotations |
| GET, POST | `/api/orders` | List / create orders |
| PATCH | `/api/orders/:id/status` | Track order |
| GET | `/api/performance` | Vendor report |

## Connect the existing HTML frontend

Your current ProcureHub HTML uses browser `localStorage` as demo storage. To use this API, replace its localStorage data operations with `fetch()` calls. Example:

```js
async function loadVendors() {
  const response = await fetch("/api/vendors");
  if (!response.ok) throw new Error("Unable to load vendors");
  vendors = await response.json();
  render();
}

async function createVendor(vendor) {
  const response = await fetch("/api/vendors", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(vendor)
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.message);
  await loadVendors();
}
```

Request body formats:
- Vendor: `{name, contact, email, phone, category, rating, address}`
- Purchase request: `{item, requester, quantity, budget, purpose}`
- Quotation: `{item, vendorId, price, days, reference}`
- Purchase order: `{item, vendorId, amount, delivery, notes}`
- Approval: `PATCH /api/requests/:id/status` with `{status:"Approved"}` or `{status:"Rejected"}`
- Tracking: `PATCH /api/orders/:id/status` with `{status:"In-progress"}` / `{status:"Delivered"}`

**Important:** This starter backend does not include login, role permissions or a full audit trail. Add authentication and authorization before using it with real company data. Use HTTPS, secure environment secrets, validation, backups and restricted database access for deployment.
