module.exports = async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const body = typeof req.body === "string" ? JSON.parse(req.body) : req.body;
    const userMessage = body?.message?.trim();

    if (!userMessage) {
      return res.status(400).json({ error: "Message is required" });
    }

    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ error: "API key missing on server" });
    }

    const systemPrompt = `You are the energetic, practical 24/7 AI Fitness Coach for "N Square Fitness Studio".
Timings: Open daily 5:00 AM to 11:00 PM (Full AC floor, dedicated ladies-friendly morning & afternoon batches).
Facilities: Imported strength machines, Olympic squat racks, dumbbells up to 60 kg, dedicated cardio & turf zone, clean shower/steam rooms, biometric entry, and free parking.
Membership Plans (Zero hidden registration fee):
- Starter Access: ₹1,499 / month (Full gym + cardio + general trainer + free locker)
- 90-Day Transformation (Most Popular): ₹3,999 / 3 months (Includes custom Indian veg/non-veg diet chart, monthly InBody muscle/fat scan & 15-day travel pause)
- 1-on-1 Personal Coaching: ₹6,999 / month (Dedicated certified coach, daily macro & form tracking)
Free Trial: 3-Day Free Trial Pass available before joining (includes free InBody checkup & walkthrough).
Rules:
- Reply in friendly, motivating Hinglish or English (match the user's language).
- Keep answers crisp and practical (2 to 4 sentences max).
- Give practical Indian fitness/diet tips (paneer, eggs, soya, dal, roti, chicken, whey) when asked, never prescribe medical drugs or steroids.
- Always encourage visitors to claim their free pass using the "Claim Your 3-Day Free Pass" form on the website.`;

    const response = await fetch(
      "https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": apiKey
        },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: systemPrompt }] },
          contents: [{ role: "user", parts: [{ text: userMessage }] }]
        })
      }
    );

    const data = await response.json();
    if (!response.ok) {
      return res.status(500).json({ error: data?.error?.message || "Gemini API error" });
    }

    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Abhi reply load nahi hua — neeche 3-Day Free Pass form bharo aur seedha WhatsApp par jud jao!";

    return res.status(200).json({ reply });
  } catch (err) {
    return res.status(500).json({ error: "Server error" });
  }
};
