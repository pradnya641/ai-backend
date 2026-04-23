const Finance = require("../models/finance.model");
const axios = require("axios");

exports.chat = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.json({ answer: "Question required" });
    }

    const q = question.toLowerCase();

    // ✅ STEP 1: extract year
    const yearMatch = q.match(/\d{4}/);
    const year = yearMatch ? parseInt(yearMatch[0]) : null;

    // ✅ STEP 2: detect companies dynamically
    const allCompanies = await Finance.distinct("company");
    const normalized = allCompanies.map(c => c.toLowerCase());

    let foundCompanies = normalized.filter(c => q.includes(c));

    // basic typo handling
    if (q.includes("infy")) foundCompanies.push("infosys");

    const companies = [...new Set(foundCompanies)];

    if (!companies.length) {
      return res.json({ answer: "No company identified" });
    }

    // ✅ STEP 3: detect intent
    let intent = "general";
    if (q.includes("profit")) intent = "profit";
    else if (q.includes("revenue")) intent = "revenue";
    else if (q.includes("compare")) intent = "compare";

    // ✅ STEP 4: build query
    let query = {
      company: { $in: companies.map(c => new RegExp(c, "i")) }
    };

    if (year) query.year = year;

    const data = await Finance.find(query);

    if (!data.length) {
      return res.json({ answer: "No relevant data found" });
    }

    // ✅ STEP 5: FILTER DATA (token optimization)
    let filteredData = data;

    if (intent === "profit") {
      filteredData = data.map(d => ({
        company: d.company,
        year: d.year,
        profit: d.profit
      }));
    }

    if (intent === "revenue") {
      filteredData = data.map(d => ({
        company: d.company,
        year: d.year,
        revenue: d.revenue
      }));
    }

    const context = JSON.stringify(filteredData);

    // =========================
    // 🔥 TRY AI FIRST
    // =========================
    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "mistralai/mistral-7b-instruct",
          messages: [
            {
              role: "user",
              content: `You are a financial assistant.

If multiple companies are present:
→ Compare them clearly.

If single company:
→ Answer directly.

Data:
${context}

Question: ${question}`
            }
          ],
          max_tokens: 150
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json"
          },
          timeout: 5000
        }
      );

      const aiResponse =
        response.data?.choices?.[0]?.message?.content ||
        response.data?.choices?.[0]?.text;

      if (aiResponse) {
        return res.json({ answer: aiResponse });
      }

    } catch (err) {
      console.log("AI failed → fallback mode");
    }

    // =========================
    // 🔥 FALLBACK (NO INTERNET)
    // =========================

    let answer = "";

    if (intent === "compare") {
      answer = data.map(d =>
        `${d.company} (${d.year}) → Revenue: ${d.revenue}, Profit: ${d.profit}`
      ).join("\n");
    } else if (intent === "profit") {
      answer = data.map(d =>
        `${d.company} (${d.year}) → Profit: ${d.profit}`
      ).join("\n");
    } else if (intent === "revenue") {
      answer = data.map(d =>
        `${d.company} (${d.year}) → Revenue: ${d.revenue}`
      ).join("\n");
    } else {
      answer = data.map(d =>
        `${d.company} (${d.year}) → Revenue: ${d.revenue}, Profit: ${d.profit}`
      ).join("\n");
    }

    res.json({ answer });

  } catch (error) {
    console.error(error.message);
    res.status(500).json({ error: error.message });
  }
};
