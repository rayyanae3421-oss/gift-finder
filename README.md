# 🎁 Gift Finder

A simple Gift Finder web app built with **Node.js + Express** on the server and
**plain HTML, CSS and JavaScript** on the frontend. Enter a person's age,
gender, budget (in PKR) and interests, and the app shows up to six matching
gift ideas.

There is **no database and no API key** — all gift data lives in `gifts.json`.

## How to run

1. Install [Node.js](https://nodejs.org/) (version 18 or newer).
2. Open a terminal in this project folder.
3. Install the one dependency (Express):
   ```bash
   npm install
   ```
4. Start the server:
   ```bash
   node server.js
   ```
5. Open **http://localhost:3000** in your browser.

> You only need to run `npm install` once. After that, `node server.js` (or
> `npm start`) is enough.

## How to use

1. Enter the person's **age** (1–100).
2. Choose **boy**, **girl** or **any**.
3. Enter your **budget in PKR** (for example `3000`).
4. Pick an **interest**: cricket, gaming, cooking, books, fashion, tech or art.
5. Press **Find Gifts**.

The page shows 5–6 gift cards (name, price, reason and age range), and the cards
fade in one by one. If no gift fits the age, interest, gender and budget, a
friendly “No gifts found — try a higher budget or a different interest.”
message appears.

## Files

| File | Purpose |
| --- | --- |
| `server.js` | Starts Express, serves the frontend and filters gifts on the server. |
| `gifts.json` | All gift data (112 gifts). Each gift has name, price, minAge, maxAge, gender, interest and a short reason. |
| `public/index.html` | The page with the form and results area. |
| `public/style.css` | Responsive design for phones, tablets and laptops. |
| `public/script.js` | Sends the form to the server and builds the gift cards. |
| `package.json` | Project info and the Express dependency. |

## How filtering works

`server.js` reads `gifts.json` once at startup. When the form is submitted, the
browser calls:

```
GET /api/gifts?age=10&gender=boy&budget=3000&interest=gaming
```

The server keeps only gifts where:

- the age is between `minAge` and `maxAge`,
- the price is less than or equal to the budget,
- the interest matches exactly,
- the gift is for `any` gender or the chosen gender.

Matching gifts are sorted by price (highest first) and the top six are
returned as JSON.

## Adding more gifts

Open `gifts.json` and add another object to the array:

```json
{
  "name": "Cricket Gloves",
  "price": 1500,
  "minAge": 8,
  "maxAge": 99,
  "gender": "any",
  "interest": "cricket",
  "reason": "Comfortable gloves for daily practice."
}
```

Use only these values:

- `gender`: `"boy"`, `"girl"` or `"any"`
- `interest`: `"cricket"`, `"gaming"`, `"cooking"`, `"books"`, `"fashion"`,
  `"tech"` or `"art"`
- `maxAge`: use `99` for “no upper limit”

Restart the server after editing the file so the new data is loaded.
