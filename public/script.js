// Gift Finder - frontend logic
// This file sends the form values to the server and shows the results.

// Grab the page elements we need.
const form = document.getElementById("gift-form");
const findBtn = document.getElementById("find-btn");
const formError = document.getElementById("form-error");
const resultsSection = document.getElementById("results");
const resultsTitle = document.getElementById("results-title");
const resultsCount = document.getElementById("results-count");
const message = document.getElementById("message");
const giftGrid = document.getElementById("gift-grid");
const startHint = document.getElementById("start-hint");

// Small icon and label for each interest.
const INTEREST_ICONS = {
  cricket: "🏏",
  football: "⚽",
  "gym and fitness": "🏋️",
  badminton: "🏸",
  gaming: "🎮",
  gadgets: "📱",
  coding: "💻",
  art: "🎨",
  music: "🎵",
  photography: "📷",
  writing: "✍️",
  fashion: "👗",
  cooking: "🍳",
  travel: "✈️",
  books: "📚",
};

const INTEREST_LABELS = {
  cricket: "Cricket",
  football: "Football",
  "gym and fitness": "Gym & Fitness",
  badminton: "Badminton",
  gaming: "Gaming",
  gadgets: "Gadgets",
  coding: "Coding",
  art: "Art",
  music: "Music",
  photography: "Photography",
  writing: "Writing",
  fashion: "Fashion",
  cooking: "Cooking",
  travel: "Travel",
  books: "Books",
};

// Format 3200 as "3,200".
function formatPrice(value) {
  return "Rs " + new Intl.NumberFormat("en-US").format(value);
}

// Turn 4 and 99 into "4+" and 8 and 14 into "8-14".
function formatAges(minAge, maxAge) {
  if (maxAge >= 99) {
    return minAge + "+";
  }
  return minAge + "-" + maxAge;
}

// Build the small line under a gift card.
function genderLabel(gender) {
  if (gender === "boy") return "For boys";
  if (gender === "girl") return "For girls";
  return "For everyone";
}

// Our first search: ask the server for matching gifts.
form.addEventListener("submit", async (event) => {
  event.preventDefault();

  // Hide any old error message.
  formError.hidden = true;

  const age = document.getElementById("age").value;
  const gender = document.getElementById("gender").value;
  const budget = document.getElementById("budget").value;
  const interest = document.getElementById("interest").value;

  // Show a loading state while the request is running.
  findBtn.disabled = true;
  findBtn.textContent = "Finding gifts...";

  try {
    const params = new URLSearchParams({ age, gender, budget, interest });
    const response = await fetch("/api/gifts?" + params.toString());
    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Something went wrong. Please try again.");
    }

    showGifts(data.gifts, data.totalMatches, { age, gender, budget, interest });
  } catch (error) {
    formError.textContent =
      error.message || "Could not reach the server. Please try again.";
    formError.hidden = false;
  } finally {
    // Always turn the button back to normal.
    findBtn.disabled = false;
    findBtn.textContent = "Find Gifts";
  }
});

// Show the gift cards, or a friendly message if nothing matched.
function showGifts(gifts, totalMatches, search) {
  resultsSection.hidden = false;
  startHint.hidden = true;
  giftGrid.innerHTML = "";

  const summary =
    formatPrice(Number(search.budget)) +
    " · age " +
    search.age +
    " · " +
    (search.gender === "any" ? "any gender" : search.gender) +
    " · " +
    INTEREST_LABELS[search.interest].toLowerCase();

  // No matches: show the friendly empty message.
  if (gifts.length === 0) {
    resultsTitle.textContent = "No gifts found";
    resultsCount.textContent = summary;
    message.hidden = false;
    giftGrid.hidden = true;
    scrollToResults();
    return;
  }

  // We have matches: hide the message and show the cards.
  message.hidden = true;
  giftGrid.hidden = false;

  resultsTitle.textContent = gifts.length + " gift ideas for you";
  resultsCount.textContent =
    summary + (totalMatches > gifts.length ? " · showing " + gifts.length + " of " + totalMatches + " matches" : "");

  // Create one card for each gift.
  gifts.forEach((gift, index) => {
    const card = document.createElement("article");
    card.className = "gift-card";
    // A small delay makes the cards fade in one after another.
    card.style.animationDelay = index * 80 + "ms";

    const top = document.createElement("div");
    top.className = "card-top";

    const icon = document.createElement("span");
    icon.className = "card-icon";
    icon.textContent = INTEREST_ICONS[gift.interest] || "🎁";
    icon.setAttribute("aria-hidden", "true");

    const badge = document.createElement("span");
    badge.className = "badge";
    badge.textContent = INTEREST_LABELS[gift.interest] || gift.interest;

    const name = document.createElement("h3");
    name.textContent = gift.name;

    const price = document.createElement("p");
    price.className = "price";
    price.textContent = formatPrice(gift.price);

    const reason = document.createElement("p");
    reason.className = "reason";
    reason.textContent = gift.reason;

    const meta = document.createElement("p");
    meta.className = "card-meta";
    meta.textContent =
      "Ages " +
      formatAges(gift.minAge, gift.maxAge) +
      " · " +
      genderLabel(gift.gender);

    top.appendChild(icon);
    top.appendChild(badge);
    card.appendChild(top);
    card.appendChild(name);
    card.appendChild(price);
    card.appendChild(reason);
    card.appendChild(meta);
    giftGrid.appendChild(card);
  });

  scrollToResults();
}

// On phones, bring the results into view after a search.
function scrollToResults() {
  if (window.matchMedia("(max-width: 700px)").matches) {
    resultsSection.scrollIntoView({ behavior: "smooth", block: "start" });
  }
}
