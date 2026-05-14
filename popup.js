const status = document.getElementById("status");

// =========================
// HELPERS
// =========================

async function getCurrentTab() {

    const tabs = await chrome.tabs.query({
        active: true,
        currentWindow: true
    });

    return tabs[0];
}

async function sendAction(action) {

    const tab = await getCurrentTab();

    return chrome.tabs.sendMessage(tab.id, {
        action
    });
}

// =========================
// SCRAPE EVENTS
// =========================

document
.getElementById("scrape-events")
.addEventListener("click", async () => {

    status.innerText = "Scraping events...";

    const result = await sendAction(
        "scrape_events"
    );

    status.innerText =
        `Saved ${result.count} events`;
});

// =========================
// SCRAPE CHATS
// =========================

document
.getElementById("scrape-chats")
.addEventListener("click", async () => {

    status.innerText = "Scraping chats...";

    const result = await sendAction(
        "scrape_chats"
    );

    status.innerText =
        `Saved ${result.count} chats`;
});

// =========================
// EXPORT
// =========================

document
.getElementById("export-campaign")
.addEventListener("click", async () => {

    status.innerText = "Exporting...";

    const result = await sendAction(
        "export_campaign"
    );

    status.innerText =
        `Exported campaign`;
});