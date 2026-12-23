/**
 * Keeps the stand screen on the latest deploy without anyone touching it.
 * Once a minute the page reads version.json from the server, skipping the browser cache.
 * If that version is not the one this page loaded with, the page reloads itself at a
 * new address (?v=<version>) so the browser cannot answer from its saved copy.
 */

'use strict';

const SELF_UPDATE_INTERVAL = 60 * 1000;
const LOADED_VERSION = new URL(document.currentScript.src).searchParams.get('v');

async function checkForNewVersion() {
    let latest;
    try {
        const response = await fetch(`version.json?t=${Date.now()}`, { cache: 'no-store' });
        if (!response.ok) throw new Error(`version.json returned ${response.status}`);
        latest = String((await response.json()).v);
    } catch (error) {
        console.warn('Could not check for a new version of the screen', error);
        return;
    }
    if (latest === LOADED_VERSION) return;
    if (window.enquiryOpen && window.enquiryOpen()) return; // never reload under someone typing; the next check will

    const alreadyTried = new URLSearchParams(window.location.search).get('v') === latest;
    if (alreadyTried) return;
    window.location.replace(`${window.location.pathname}?v=${latest}`);
}

checkForNewVersion();
setInterval(checkForNewVersion, SELF_UPDATE_INTERVAL);
