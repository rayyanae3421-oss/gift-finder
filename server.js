// Gift Finder - a small Express server that filters gifts on the server.
const express = require("express");
const fs = require("fs");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

// Read the gift data once when the server starts.
// The whole app uses this JSON file instead of a database.
const gifts = JSON.parse(
  fs.readFileSync(path.join(__dirname, "gifts.json"), "utf8")
);

// Serve the HTML, CSS and JavaScript from the "public" folder.
app.use(express.static(path.join(__dirname, "public")));

// These match the options in the form, grouped by category.
const INTERESTS = [
  // Sports
  "cricket",
  "football",
  "gym and fitness",
  "badminton",
  // Tech
  "gaming",
  "gadgets",
  "coding",
  // Creative
  "art",
  "music",
  "photography",
  "writing",
  // Lifestyle
  "fashion",
  "cooking",
  "travel",
  "books",
];
const GENDERS = ["boy", "girl", "any"];

// GET /api/gifts?age=10&gender=boy&budget=3000&interest=gaming
app.get("/api/gifts", (req, res) => {
  const age = Number(req.query.age);
  const budget = Number(req.query.budget);
  const gender = String(req.query.gender || "").toLowerCase();
  let interest = String(req.query.interest || "").toLowerCase();

  // Older links may still use "tech". Show gadget gifts for those.
  if (interest === "tech") {
    interest = "gadgets";
  }

  // Check the inputs so the user gets a clear error message.
  if (!Number.isInteger(age) || age < 1 || age > 100) {
    return res.status(400).json({
      message: "Please enter a valid age between 1 and 100.",
    });
  }

  if (!Number.isFinite(budget) || budget < 1) {
    return res.status(400).json({
      message: "Please enter a valid budget in PKR.",
    });
  }

  if (!GENDERS.includes(gender)) {
    return res.status(400).json({
      message: "Gender must be boy, girl or any.",
    });
  }

  if (!INTERESTS.includes(interest)) {
    return res.status(400).json({
      message: "Please choose a valid interest.",
    });
  }

  // Keep only gifts that fit the age, budget, gender and interest.
  const matches = gifts.filter((gift) => {
    const ageMatches = age >= gift.minAge && age <= gift.maxAge;
    const budgetMatches = gift.price <= budget;
    const interestMatches = gift.interest === interest;
    const genderMatches =
      gender === "any" || gift.gender === "any" || gift.gender === gender;

    return ageMatches && budgetMatches && interestMatches && genderMatches;
  });

  // Show the best six gifts (the ones closest to the budget first).
  matches.sort((a, b) => b.price - a.price);
  const results = matches.slice(0, 6);

  res.json({
    count: results.length,
    totalMatches: matches.length,
    gifts: results,
  });
});

// Any other /api address returns a JSON 404 instead of an HTML page.
app.use("/api", (req, res) => {
  res.status(404).json({ message: "API route not found." });
});

// Start the server only when this file is run directly (node server.js).
// Vercel imports the app above instead of starting a server.
// 0.0.0.0 lets hosting services like Render reach the app.
if (require.main === module) {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Gift Finder is running at http://localhost:${PORT}`);
  });
}

// Vercel uses this exported app to handle requests.
module.exports = app;
