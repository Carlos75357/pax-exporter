// =========================
// STORAGE HELPERS
// =========================

async function saveData(key, data) {

    return chrome.storage.local.set({
        [key]: data
    });
}

async function loadData(key) {

    const data =
        await chrome.storage.local.get(key);

    return data[key];
}

// =========================
// EVENTS
// =========================

async function scrapeEvents() {

    const allEvents = [];

    const eventButtons = [
        ...document.querySelectorAll("button")
    ].filter(btn => {

        return (
            !btn.dataset.round &&
            btn.className.includes("h-7") &&
            btn.className.includes("w-7")
        );

    });

    for (let i = 0; i < eventButtons.length; i++) {

        eventButtons[i].click();

        await new Promise(r =>
            setTimeout(r, 1000)
        );

        const cards = [
            ...document.querySelectorAll(
                ".shadow-medium"
            )
        ];

        const events = cards.map(card => {

            const date =
                card.querySelector(".bg-gray-100")
                    ?.innerText
                    ?.trim();

            const tags = [
                ...card.querySelectorAll(
                    ".rounded-full.border"
                )
            ]
            .map(tag => tag.innerText.trim())
            .filter(Boolean);


            const title =
                card.querySelector(
                    ".font-bold.uppercase"
                )
                ?.innerText
                ?.trim();

            const body =
                card.querySelector(
                    ".markdown-content p"
                )
                ?.innerText
                ?.trim();

            const quote =
                card.querySelector("blockquote")
                    ?.innerText
                    ?.trim();

            if (!title) return null;

            return {
                date,
                tags,
                title,
                body,
                quote
            };

        }).filter(Boolean);

        allEvents.push(...events);
    }

    await saveData(
        "events",
        allEvents
    );

    return allEvents;
}

// =========================
// CONVERSATIONS
// =========================

async function scrapeChats() {

    const allConversations = [];

    const conversationCards = [
        ...document.querySelectorAll(
            ".shadow-medium.rounded-2xl.border"
        )
    ].filter(card => {

        return (
            card.querySelector("h4") &&
            card.querySelector("button")
        );

    });

    for (let i = 0; i < conversationCards.length; i++) {

        const cards = [
            ...document.querySelectorAll(
                ".shadow-medium.rounded-2xl.border"
            )
        ].filter(card => {

            return (
                card.querySelector("h4") &&
                card.querySelector("button")
            );

        });

        const card = cards[i];

        if (!card) continue;

        const date =
            card.parentElement
                ?.parentElement
                ?.querySelector(".text-xs")
                ?.innerText
                ?.trim();

        const title =
            card.querySelector("h4")
                ?.innerText
                ?.trim();

        const preview =
            card.querySelector("p")
                ?.innerText
                ?.trim();

        card.querySelector("button").click();

        await new Promise(r =>
            setTimeout(r, 1200)
        );

        const messageCards = [
            ...document.querySelectorAll(
                ".group.relative"
            )
        ];

        const messages = messageCards.map(msg => {

            const sender =
                msg.querySelector(
                    "p.font-semibold span"
                )
                ?.innerText
                ?.trim();

            const spans = [
                ...msg.querySelectorAll(
                    "div > span"
                )
            ];

            let body = "";

            spans.forEach(span => {

                const text =
                    span.innerText?.trim();

                if (
                    text &&
                    text !== sender &&
                    text.length > body.length
                ) {
                    body = text;
                }

            });

            return {
                sender,
                body
            };

        }).filter(m =>
            m.sender &&
            m.body
        );

        allConversations.push({
            date,
            title,
            preview,
            messages
        });

        const closeButton = [
            ...document.querySelectorAll(
                "button"
            )
        ].find(btn => {

            return (
                btn.innerText.trim() === "←"
            );

        });

        if (closeButton) {

            closeButton.click();

            await new Promise(r =>
                setTimeout(r, 1000)
            );
        }
    }

    await saveData(
        "conversations",
        allConversations
    );

    return allConversations;
}

// =========================
// EXPORT
// =========================

async function exportCampaign() {

    const events =
        await loadData("events") || [];

    const conversations =
        await loadData("conversations") || [];

    const campaign = {
        exportedAt:
            new Date().toISOString(),

        events,
        conversations
    };

    const blob = new Blob(
        [
            JSON.stringify(
                campaign,
                null,
                2
            )
        ],
        {
            type: "application/json"
        }
    );

    const url =
        URL.createObjectURL(blob);

    const a =
        document.createElement("a");

    a.href = url;

    a.download = "campaign.json";

    a.click();
}

// =========================
// MESSAGE LISTENER
// =========================

chrome.runtime.onMessage
.addListener(async (
    request,
    sender,
    sendResponse
) => {

    if (
        request.action ===
        "scrape_events"
    ) {

        const events =
            await scrapeEvents();

        sendResponse({
            count: events.length
        });
    }

    if (
        request.action ===
        "scrape_chats"
    ) {

        const chats =
            await scrapeChats();

        sendResponse({
            count: chats.length
        });
    }

    if (
        request.action ===
        "export_campaign"
    ) {

        await exportCampaign();

        sendResponse({
            success: true
        });
    }

    return true;
});