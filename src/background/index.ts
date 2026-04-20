// This file serves as the background script for the Chrome extension. It handles events and manages the extension's lifecycle.

chrome.runtime.onInstalled.addListener(() => {
    console.log("Pixel Measure Extension installed.");
});

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === "getRectangleData") {
        // Handle the request to get rectangle data
        sendResponse({ data: "Rectangle data here" });
    }
});