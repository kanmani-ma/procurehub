
require("dotenv").config();

const express = require("express");
const cors = require("cors");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const app = express();
const PORT = process.env.PORT || 3000;

// Supabase connection
const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY
);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// Check server
app.get("/api/health", (req, res) => {
  res.json({ status: "success", message: "ProcureHub server is running" });
});

// Dashboard statistics
app.get("/api/dashboard", async (req, res) => {
  try {
    const tables = [
      "vendors",
      "purchase_requests",
      "quotations",
      "purchase_orders"
    ];

    const result = {};

    for (const table of tables) {
      const { count, error } = await supabase
        .from(table)
        .select("*", { count: "exact", head: true });

      if (error) throw error;
      result[table] = count || 0;
    }

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generic CRUD API
const resources = {
  vendors: {
    table: "vendors",
    fields: ["name", "contact", "email", "phone", "category", "rating", "address"],
    required: ["name"]
  },
  requests: {
    table: "purchase_requests",
    fields: ["item", "requester", "quantity", "budget", "purpose", "status"],
    required: ["item"]
  },
  quotations: {
    table: "quotations",
    fields: ["item", "vendor_id", "price", "days", "reference"],
    required: ["item", "price"]
  },
  orders: {
    table: "purchase_orders",
    fields: ["item", "vendor_id", "amount", "delivery", "notes", "status"],
    required: ["item", "amount"]
  }
};

function pickFields(body, fields) {
  return Object.fromEntries(
    fields
      .filter(field => body[field] !== undefined)
      .map(field => [field, body[field]])
  );
}

for (const [route, config] of Object.entries(resources)) {

  // GET all records
  app.get(`/api/${route}`, async (req, res) => {
    const { data, error } = await supabase
      .from(config.table)
      .select("*")
      .order("created_at", { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  });

  // ADD record
  app.post(`/api/${route}`, async (req, res) => {
    const missing = config.required.filter(
      field => req.body[field] === undefined || req.body[field] === ""
    );

    if (missing.length) {
      return res.status(400).json({
        error: `Required fields: ${missing.join(", ")}`
      });
    }

    const record = pickFields(req.body, config.fields);

    const { data, error } = await supabase
      .from(config.table)
      .insert(record)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    res.status(201).json(data);
  });

  // UPDATE record
  app.patch(`/api/${route}/:id`, async (req, res) => {
    const record = pickFields(req.body, config.fields);

    const { data, error } = await supabase
      .from(config.table)
      .update(record)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    res.json(data);
  });

  // DELETE record
  app.delete(`/api/${route}/:id`, async (req, res) => {
    const { error } = await supabase
      .from(config.table)
      .delete()
      .eq("id", req.params.id);

    if (error) return res.status(500).json({ error: error.message });

    res.json({ message: "Record deleted successfully" });
  });
}

// Update purchase request status
app.patch("/api/requests/:id/status", async (req, res) => {
  const { status } = req.body;

  const { data, error } = await supabase
    .from("purchase_requests")
    .update({ status })
    .eq("id", req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  res.json(data);
});

// Update purchase order status
app.patch("/api/orders/:id/status", async (req, res) => {
  const { status } = req.body;

  const { data, error } = await supabase
    .from("purchase_orders")
    .update({ status })
    .eq("id", req.params.id)
    .select()
    .single();

  if (error) return res.status(500).json({ error: error.message });

  res.json(data);
});

// Start server
app.listen(PORT, () => {
  console.log(`ProcureHub running at http://localhost:${PORT}`);
});
