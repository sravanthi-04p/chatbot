const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const OpenAI = require("openai");

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

app.post("/api/summarize", async (req, res) => {
  const text = req.body?.text?.trim();

  if (!text) {
    return res.status(400).json({ error: "Text is required" });
  }

  try {
    const prompt = `


Return ONLY JSON:
{
  "summary": "one sentence",
  "keyPoints": ["point1","point2","point3"],
  "sentiment": "positive | neutral | negative"
}

Text:
${text}
`;

    const response = await client.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
    });

    const output = response.choices[0].message.content;

    const parsed = JSON.parse(output);

    res.json(parsed);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed" });
  }
});

app.listen(5000, () => console.log("Server running"));