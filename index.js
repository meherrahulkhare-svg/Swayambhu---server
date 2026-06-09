const express = require("express");
const cors = require("cors");
const fetch = require("node-fetch");

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 4000;

app.get("/", (req, res) => {
  res.json({ status: "Swayambhu server running" });
});

app.post("/api/gumroad/verify", async (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey) return res.status(400).json({ success: false, message: "No API key" });
  try {
    const r = await fetch("https://api.gumroad.com/v2/user", {
      headers: { "Authorization": `Bearer ${apiKey}` }
    });
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/gumroad/publish", async (req, res) => {
  const { apiKey, product } = req.body;
  if (!apiKey || !product) return res.status(400).json({ success: false, message: "Missing data" });

  const description = `
${product.tagline}

❌ THE PROBLEM
${product.problem}

✅ THE SOLUTION
${product.solution}

👤 WHO THIS IS FOR
${product.who_its_for}

📦 WHAT IS INCLUDED
${product.deliverables?.map((d, i) => `${i + 1}. ${d.name}\n   ${d.description}`).join("\n")}

⚡ SETUP TIME
${product.implementation_time}

💰 YOUR ROI
${product.roi_statement}

⏰ WHY NOW
${product.why_buys_this_week}
  `.trim();

  try {
    const params = new URLSearchParams({
      name: product.title,
      description: description,
      price: Math.round(product.price * 100),
      tags: product.gumroad_tags?.join(",") || "",
      published: "true",
    });

    const r = await fetch("https://api.gumroad.com/v2/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
        "Authorization": `Bearer ${apiKey}`,
      },
      body: params,
    });

    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/gumroad/products", async (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey) return res.status(400).json({ success: false, message: "No API key" });
  try {
    const r = await fetch("https://api.gumroad.com/v2/products", {
      headers: { "Authorization": `Bearer ${apiKey}` }
    });
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.post("/api/gumroad/sales", async (req, res) => {
  const { apiKey } = req.body;
  if (!apiKey) return res.status(400).json({ success: false, message: "No API key" });
  try {
    const r = await fetch("https://api.gumroad.com/v2/sales", {
      headers: { "Authorization": `Bearer ${apiKey}` }
    });
    const data = await r.json();
    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

app.listen(PORT, () => console.log(`Swayambhu server running on port ${PORT}`));
