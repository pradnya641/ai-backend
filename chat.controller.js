const Finance = require("../models/finance.model");
const axios = require("axios");

exports.chat = async (req, res) => {
  try {
    const { question } = req.body;

    if (!question) {
      return res.json({ answer: "Question required" });
    }

    const lowerQ = question.toLowerCase();

    // STEP 1: extract year
    const yearMatch = lowerQ.match(/\d{4}/);
    const year = yearMatch ? parseInt(yearMatch[0]) : null;

    // STEP 2: fetch ALL companies first (dynamic)
    const allCompanies = await Finance.find().distinct("company");

    // STEP 3: match companies dynamically
    const matchedCompanies = allCompanies.filter(company =>
      lowerQ.includes(company.toLowerCase())
    );

    // STEP 4: build query
    let query = {};

    if (matchedCompanies.length > 0) {
      query.company = { $in: matchedCompanies };
    }

    if (year) {
      query.year = year;
    }

    let data = await Finance.find(query);

    // fallback: if nothing found → return all relevant companies
    if (!data.length && matchedCompanies.length > 0) {
      data = await Finance.find({
        company: { $in: matchedCompanies }
      });
    }

    if (!data.length) {
      return res.json({ answer: "No relevant data found" });
    }

    // STEP 5: structured fallback (no AI dependency)
    if (!process.env.OPENROUTER_API_KEY) {
      return res.json({
        answer: data.map(d =>
          `${d.company} (${d.year}) → Revenue: ${d.revenue}, Profit: ${d.profit}`
        ).join("\n")
      });
    }

    // STEP 6: AI call
    const context = JSON.stringify(data);

    try {
      const response = await axios.post(
        "https://openrouter.ai/api/v1/chat/completions",
        {
          model: "openrouter/auto",
          messages: [
            {
              role: "user",
              content: `Answer ONLY using this data:\n${context}\n\nQuestion: ${question}`
            }
          ],
          max_tokens: 150
        },
        {
          headers: {
            Authorization: `Bearer ${process.env.OPENROUTER_API_KEY}`,
            "Content-Type": "application/json"
          }
        }
      );

      return res.json({
        answer: response.data.choices[0].message.content
      });

    } catch (aiError) {
      // fallback if AI fails
      return res.json({
        answer: data.map(d =>
          `${d.company} (${d.year}) → Revenue: ${d.revenue}, Profit: ${d.profit}`
        ).join("\n")
      });
    }

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
