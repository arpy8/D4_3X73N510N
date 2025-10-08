const button = document.getElementById("scrape");
const output = document.getElementById("output");
const exportButton = document.getElementById("export");
const exampleButton = document.getElementById("example");

button.addEventListener("click", async () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    const currentTab = tabs[0];
    const url = currentTab.url;

    if (!url.includes("linkedin")) {
      output.textContent = "Irrelevant page.";
      return;
    }
  });
  output.textContent = "Scraping...";

  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  const [result] = await chrome.scripting.executeScript({
    target: { tabId: tab.id },
    func: scrapePage,
  });

  output.textContent = JSON.stringify(result.result, null, 2);
});

exampleButton.addEventListener("click", () => {
  chrome.tabs.create({
    url: "https://www.linkedin.com/company/google/people/",
  });
});

exportButton.addEventListener("click", () => {
  const data = output.textContent;
  if (!data || !data.startsWith("{")) return;

  const blob = new Blob([data], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `scraped_data_${new Date().toISOString()}.json`;
  a.click();
  URL.revokeObjectURL(url);
});

function scrapePage() {
  const companyName =
    document.querySelector(".org-top-card-summary__title").innerText.trim() ||
    "unknown";
  var candidates = Array.from(document.querySelectorAll("h1, h2, div"))
    .map((h) => h.innerText.trim())
    .filter(Boolean)
    .filter((item) => {
      const text = item.trim();
      const lower = text.toLowerCase();
      const exclude = [
        "flipkart",
        "followers",
        "business",
        "service",
        "page",
        "learn",
        "following",
        "support",
        "compose",
        "notifications",
        "open",
        "development",
        "publishing",
        "tech burst",
      ];
      const hasExcluded = exclude.some((word) => lower.includes(word));
      const isValidFormat =
        /^[A-Za-z\s.]+$/.test(text) && text.split(" ").length === 2;

      return isValidFormat && !hasExcluded;
    });

  candidates = [...new Set(candidates)].map((item) => ({
    name: item,
    company: companyName,
    possible_emails: [
      `${item
        .toLowerCase()
        .split(" ")
        .join(".")}@${companyName.toLowerCase()}.com`,
      `${item.toLowerCase().split(" ")[0][0]}.${
        item.toLowerCase().split(" ")[1]
      }@${companyName.toLowerCase()}.com`,
      `${item.toLowerCase().split(" ")[0]}.${
        item.toLowerCase().split(" ")[1][0]
      }@${companyName.toLowerCase()}.com`,
      `${item.toLowerCase().split(" ")[0]}${
        item.toLowerCase().split(" ")[1][0]
      }@${companyName.toLowerCase()}.com`,
    ],
  }));

  return [...new Set(candidates)];
}

// function toTitleCase(str) {
//   return str.replace(
//     /\w\S*/g,
//     (text) => text.charAt(0).toUpperCase() + text.substring(1).toLowerCase()
//   );
// }
