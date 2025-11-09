// Instagram Message Deleter - v21 FINAL (Color Detection + v18 Logic)
// Uses COLOR detection for skipping + All proven v18 functionality

(async function() {
console.log("🚀 Starting AUTO deletion (v21 FINAL - Color Detection)...");
console.log("💡 Detecting YOUR messages by BLUE color!\n");

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let totalDeleted = 0;
let totalSkipped = 0;
let round = 0;

// Helper function to click any element
function clickElement(element) {
if (element.click && typeof element.click === 'function') {
element.click();
} else {
element.dispatchEvent(new MouseEvent('click', {
bubbles: true,
cancelable: true,
view: window
}));
}
}

// Helper to find confirmation "Unsend" button in modal
function findModalUnsendButton() {
const possibleButtons = document.querySelectorAll(
'button, [role="button"], div[tabindex="0"], div[tabindex="-1"]'
);

for (let btn of possibleButtons) {
const text = btn.textContent.trim();
if ((text === 'Unsend' || text === 'আনসেন্ড') &&
!text.toLowerCase().includes('cancel') &&
btn.offsetParent !== null &&
btn.offsetWidth > 0 &&
btn.offsetHeight > 0) {
return btn;
}
}

const allElements = document.querySelectorAll('div, span');
for (let el of allElements) {
const text = el.textContent.trim();
if ((text === 'Unsend' || text === 'আনসেন্ড') &&
el.offsetParent !== null &&
el.offsetWidth > 0 &&
!text.toLowerCase().includes('cancel')) {
let clickable = el.closest('button, [role="button"], div[tabindex="0"]');
if (clickable) return clickable;
if (el.onclick || el.getAttribute('tabindex')) return el;
}
}

return null;
}

// ===== COLOR-BASED DETECTION (From Approach 1) =====
function isMyMessage(row) {
// Find the message bubble inside the row
const bubbles = row.querySelectorAll('div');

for (let bubble of bubbles) {
const bgColor = window.getComputedStyle(bubble).backgroundColor;

// Parse RGB values
const rgbMatch = bgColor.match(/rgb\((\d+),\s*(\d+),\s*(\d+)\)/);
if (rgbMatch) {
const r = parseInt(rgbMatch[1]);
const g = parseInt(rgbMatch[2]);
const b = parseInt(rgbMatch[3]);

// Instagram blue is typically rgb(0, 149, 246) or similar
// Check if blue component is dominant
if (b > 200 && b > r && b > g) {
console.log(`🔵 BLUE detected: rgb(${r}, ${g}, ${b}) - YOUR message`);
return true;
}

// Alternative: Check for any blue-ish color
if (b > 150 && b > r + 50 && b > g + 50) {
console.log(`🔵 BLUE-ISH detected: rgb(${r}, ${g}, ${b}) - YOUR message`);
return true;
}
}
}

console.log(`⚪ No blue found - OTHER person's message`);
return false;
}
// ===== END COLOR CHECK =====

// Get visible messages (from v18)
function getVisibleMessages() {
const allRows = document.querySelectorAll('[role="row"]');
const visibleRows = Array.from(allRows).filter(row => {
const rect = row.getBoundingClientRect();
return rect.top < window.innerHeight && rect.bottom > 0;
});
return visibleRows.reverse();
}

// Scroll up to load older messages (EXACT v18 logic)
async function scrollUp() {
console.log("📜 Auto-scrolling UP to load older messages...");

let scrollContainer = null;

// Find the main chat scroll container
const containers = document.querySelectorAll('div');
for (let container of containers) {
if (container.scrollHeight > container.clientHeight &&
container.clientHeight > 300 && // Avoid small scrollable elements
(container.getAttribute('role') === 'log' || container.querySelector('[role="row"]'))) {
scrollContainer = container;
break;
}
}

// Fallback if not found
if (!scrollContainer) {
scrollContainer = document.querySelector('[role="grid"]')?.parentElement;
}
if (!scrollContainer) {
scrollContainer = document.getElementById('scrollview');
}

if (scrollContainer) {
const currentScroll = scrollContainer.scrollTop;
if (currentScroll === 0) {
console.log("...already at the top, no more messages.");
return false; // We are at the very top
}

const scrollAmount = 600; // Scroll up 600px

scrollContainer.scrollBy({
top: -scrollAmount,
behavior: 'smooth'
});

console.log(`Scrolled from ${currentScroll} up by ${scrollAmount}px`);
await delay(2000); // Wait for messages to load

return true;
} else {
console.log("⚠️ Could not find scroll container");
return false;
}
}

// Delete one batch (from v18)
async function deleteVisibleBatch() {
let deleted = 0;
let skipped = 0;

const visibleMessages = getVisibleMessages();
console.log(`📊 Found ${visibleMessages.length} visible messages`);

if (visibleMessages.length === 0) {
return { deleted: 0, skipped: 0 };
}

for (let row of visibleMessages) {
try {
// Check if it's your message FIRST
if (!isMyMessage(row)) {
skipped++;
console.log(`⏭️ Skipped (not yours) - Total skipped: ${totalSkipped + skipped}`);
continue;
}

console.log(`\n📝 Processing your message...`);

row.scrollIntoView({ block: 'center', behavior: 'smooth' });
await delay(200);

row.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, cancelable: true, view: window }));
row.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, cancelable: true, view: window }));
await delay(400);

// Find three-dot
let moreButton = null;
moreButton = row.querySelector('[aria-label*="More"]') || row.querySelector('[aria-label*="more"]');
if (!moreButton) {
const parent = row.parentElement;
moreButton = parent?.querySelector('[aria-label*="More"]');
}
if (!moreButton) {
const svgs = row.querySelectorAll('svg');
for (let svg of svgs) {
if (svg.querySelectorAll('circle').length === 3) {
moreButton = svg.closest('[role="button"], button, div[tabindex="0"], div');
break;
}
}
}

if (moreButton) {
console.log("✓ Three-dot found, clicking...");
clickElement(moreButton);
await delay(500);

const allElements = document.querySelectorAll('[role="menuitem"], [role="button"], div, span, button');
const unsendOption = Array.from(allElements).find(el => {
const text = el.textContent.trim();
return text === 'Unsend' || text.includes('Unsend') || text === 'আনসেন্ড' || text.includes('আনসেন্ড');
});

if (unsendOption) {
console.log("✓ Unsend found, clicking...");
clickElement(unsendOption);
await delay(800);

let confirmButton = null;
let retries = 0;

while (!confirmButton && retries < 5) {
confirmButton = findModalUnsendButton();
if (confirmButton) break;
await delay(300);
retries++;
}

if (confirmButton && confirmButton.offsetParent !== null) {
console.log("✓ Confirming deletion...");
clickElement(confirmButton);
deleted++;
totalDeleted++;
console.log(`✅ DELETED! (Total: ${totalDeleted})`);
await delay(1200);
}
}
}

document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
await delay(200);
row.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true, cancelable: true }));

} catch (error) {
console.error(`Error:`, error);
document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
}
}

return { deleted, skipped };
}

// Main loop (from v18)
let noProgressCount = 0;
while (noProgressCount < 3) {
round++;
console.log(`\n========== ROUND ${round} ==========`);

const result = await deleteVisibleBatch();
totalSkipped += result.skipped;

console.log(`\n📊 Round ${round} complete:`);
console.log(` Deleted: ${result.deleted} | Skipped: ${result.skipped}`);
console.log(` Total Deleted: ${totalDeleted} | Total Skipped: ${totalSkipped}\n`);

if (result.deleted === 0 && result.skipped === 0) {
console.log("No messages found in this batch. Trying to scroll.");
noProgressCount++;
} else if (result.deleted === 0 && result.skipped > 0) {
// We successfully skipped messages, so reset the counter
// and scroll to find messages that ARE ours.
console.log("Skipped a batch of messages. Scrolling for more...");
noProgressCount = 0; // Reset counter, we are making progress
} else if (result.deleted > 0) {
// We successfully deleted, reset counter
noProgressCount = 0; // Reset counter
}

if (noProgressCount > 0) {
console.log(`⚠️ No messages deleted. Attempt ${noProgressCount}/3`);
}

if (noProgressCount >= 3) {
console.log("\n🎉 FINISHED! No more messages to delete.");
break;
}

// Scroll up to find more messages
const scrolled = await scrollUp();
if (!scrolled) {
console.log("⚠️ Cannot scroll anymore. Stopping.");
break;
}

await delay(1000);
}

console.log(`\n🎉 COMPLETE!`);
console.log(`📊 Total Deleted: ${totalDeleted}`);
console.log(`📊 Total Skipped: ${totalSkipped}`);
alert(`🎉 Deletion Complete!\n\n✅ Deleted: ${totalDeleted} messages\n⏭️ Skipped: ${totalSkipped} messages (other person)`);

})();
