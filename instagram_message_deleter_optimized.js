// Instagram Message Deleter - OPTIMIZED & FIXED
// Perfect RGB detection + Proper deletion + Maximum speed

(async function() {
console.log("🚀 Starting FAST AUTO deletion...");
console.log("💡 Blue=YOURS rgb(55,151,240) | Gray=THEIRS rgb(38,38,38)\n");

// ===== SPEED CONFIGURATION =====
const SPEED = {
    hover: 80,
    menuOpen: 250,
    menuClick: 350,
    confirmWait: 500,
    afterDelete: 400,
    scroll: 80,
    scrollLoad: 700,
    unsendableWait: 1200,
    betweenMessages: 30
};

const delay = ms => new Promise(resolve => setTimeout(resolve, ms));
let totalDeleted = 0;
let totalSkipped = 0;
let totalUnsendable = 0;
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

// Check if "Unsend" option is available in menu
function checkUnsendAvailable() {
    const allElements = document.querySelectorAll('[role="menuitem"], [role="button"], div, span, button');

    for (let el of allElements) {
        const text = el.textContent.trim();

        // Check if Unsend option exists
        if (text === 'Unsend' || text === 'আনসেন্ড' || text.includes('Unsend') || text.includes('আনসেন্ড')) {
            return { available: true, element: el };
        }

        // Check for messages like "You can no longer unsend this message"
        if (text.toLowerCase().includes('no longer unsend') ||
            text.toLowerCase().includes('cannot unsend') ||
            text.includes('unsend করতে পারবেন না')) {
            return { available: false, element: null };
        }
    }

    return { available: false, element: null };
}

// PERFECT RGB COLOR DETECTION - Based on your logs
function isMyMessage(row) {
    const allDivs = row.querySelectorAll('div');

    for (let div of allDivs) {
        const style = window.getComputedStyle(div);
        const bgColor = style.backgroundColor;

        const rgbMatch = bgColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);

        if (rgbMatch) {
            const r = parseInt(rgbMatch[1]);
            const g = parseInt(rgbMatch[2]);
            const b = parseInt(rgbMatch[3]);

            // YOUR messages: rgb(55, 151, 240) - BLUE
            // OTHER messages: rgb(38, 38, 38) - GRAY

            // Detect Instagram blue (main method)
            if (b > 200 && b > r + 100 && b > g + 50) {
                console.log(`🔵 YOURS: rgb(${r}, ${g}, ${b})`);
                return true;
            }

            // Backup: Blue-ish detection
            if (b > 150 && b > r + 50 && b > g + 30) {
                console.log(`🔵 YOURS: rgb(${r}, ${g}, ${b})`);
                return true;
            }
        }
    }

    return false;
}

// Get visible messages
function getVisibleMessages() {
    const allRows = document.querySelectorAll('[role="row"]');
    const visibleRows = Array.from(allRows).filter(row => {
        const rect = row.getBoundingClientRect();
        return rect.top < window.innerHeight && rect.bottom > 0;
    });
    return visibleRows.reverse();
}

// Fast scroll up
async function scrollUp() {
    let scrollContainer = null;

    const containers = document.querySelectorAll('div');
    for (let container of containers) {
        if (container.scrollHeight > container.clientHeight &&
            container.clientHeight > 300 &&
            (container.getAttribute('role') === 'log' || container.querySelector('[role="row"]'))) {
            scrollContainer = container;
            break;
        }
    }

    if (!scrollContainer) {
        scrollContainer = document.querySelector('[role="grid"]')?.parentElement;
    }
    if (!scrollContainer) {
        scrollContainer = document.getElementById('scrollview');
    }

    if (scrollContainer) {
        const currentScroll = scrollContainer.scrollTop;
        if (currentScroll === 0) {
            return false;
        }

        scrollContainer.scrollBy({
            top: -800,
            behavior: 'instant'
        });

        await delay(SPEED.scrollLoad);
        return true;
    }
    return false;
}

// Delete one batch - FIXED LOGIC
async function deleteVisibleBatch() {
    let deleted = 0;
    let skipped = 0;
    let unsendable = 0;

    const visibleMessages = getVisibleMessages();
    console.log(`📊 Found ${visibleMessages.length} visible messages`);

    if (visibleMessages.length === 0) {
        return { deleted: 0, skipped: 0, unsendable: 0 };
    }

    for (let row of visibleMessages) {
        try {
            // Check if it's your message FIRST
            if (!isMyMessage(row)) {
                skipped++;
                console.log(`⏭️ Skip ${totalSkipped + skipped}`);
                await delay(SPEED.betweenMessages);
                continue;
            }

            console.log(`\n📝 YOUR message - Processing...`);

            // Scroll into view
            row.scrollIntoView({ block: 'center', behavior: 'instant' });
            await delay(SPEED.scroll);

            // Hover to show menu
            row.dispatchEvent(new MouseEvent('mouseenter', { bubbles: true, cancelable: true, view: window }));
            row.dispatchEvent(new MouseEvent('mouseover', { bubbles: true, cancelable: true, view: window }));
            await delay(SPEED.hover);

            // Find three-dot menu button
            let moreButton = null;

            // Method 1: By aria-label
            moreButton = row.querySelector('[aria-label*="More"]') ||
                        row.querySelector('[aria-label*="more"]') ||
                        row.querySelector('[aria-label*="আরও"]');

            // Method 2: Check parent
            if (!moreButton) {
                const parent = row.parentElement;
                moreButton = parent?.querySelector('[aria-label*="More"]') ||
                           parent?.querySelector('[aria-label*="আরও"]');
            }

            // Method 3: Find by SVG with 3 circles
            if (!moreButton) {
                const svgs = row.querySelectorAll('svg');
                for (let svg of svgs) {
                    const circles = svg.querySelectorAll('circle');
                    if (circles.length === 3) {
                        moreButton = svg.closest('[role="button"], button, div[tabindex="0"], div');
                        if (moreButton) break;
                    }
                }
            }

            // Method 4: Look in nearby elements
            if (!moreButton) {
                const buttons = row.querySelectorAll('[role="button"], button, div[tabindex="0"]');
                for (let btn of buttons) {
                    if (btn.querySelector('svg circle')) {
                        moreButton = btn;
                        break;
                    }
                }
            }

            if (!moreButton) {
                console.log("❌ Three-dot menu NOT FOUND - skipping");
                await delay(SPEED.betweenMessages);
                continue;
            }

            console.log("✓ Three-dot found, clicking...");
            clickElement(moreButton);
            await delay(SPEED.menuOpen);

            // Check if Unsend is available
            const unsendCheck = checkUnsendAvailable();

            if (!unsendCheck.available) {
                console.log("⚠️ MESSAGE CANNOT BE UNSENT (too old/restricted)");
                unsendable++;
                totalUnsendable++;

                // Close menu
                document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));

                console.log(`⏳ Waiting ${SPEED.unsendableWait}ms before continuing...`);
                await delay(SPEED.unsendableWait);
                continue;
            }

            if (!unsendCheck.element) {
                console.log("❌ Unsend option NOT FOUND in menu");
                document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
                await delay(SPEED.betweenMessages);
                continue;
            }

            console.log("✓ Unsend found, clicking...");
            clickElement(unsendCheck.element);
            await delay(SPEED.menuClick);

            // Find and click confirmation button
            let confirmButton = null;
            let retries = 0;

            while (!confirmButton && retries < 4) {
                confirmButton = findModalUnsendButton();
                if (confirmButton) break;
                await delay(150);
                retries++;
            }

            if (confirmButton && confirmButton.offsetParent !== null) {
                console.log("✓ Confirming deletion...");
                clickElement(confirmButton);
                deleted++;
                totalDeleted++;
                console.log(`✅ DELETED! Total: ${totalDeleted}`);
                await delay(SPEED.confirmWait);
            } else {
                console.log("❌ Confirm button NOT FOUND");
            }

            // Cleanup
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
            row.dispatchEvent(new MouseEvent('mouseleave', { bubbles: true }));
            await delay(SPEED.afterDelete);

        } catch (error) {
            console.error(`❌ Error:`, error);
            document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', keyCode: 27, bubbles: true }));
            await delay(200);
        }
    }

    return { deleted, skipped, unsendable };
}

// Main loop
let noProgressCount = 0;
while (noProgressCount < 3) {
    round++;
    console.log(`\n========== ROUND ${round} ==========`);

    const result = await deleteVisibleBatch();
    totalSkipped += result.skipped;

    console.log(`\n📊 Round ${round}:`);
    console.log(` Del: ${result.deleted} | Skip: ${result.skipped} | Can't Unsend: ${result.unsendable}`);
    console.log(` TOTAL - Del: ${totalDeleted} | Skip: ${totalSkipped} | Unsendable: ${totalUnsendable}\n`);

    if (result.deleted === 0 && result.skipped === 0 && result.unsendable === 0) {
        console.log("Empty batch. Scrolling...");
        noProgressCount++;
    } else if (result.deleted === 0 && (result.skipped > 0 || result.unsendable > 0)) {
        console.log("Skipped/Unsendable messages. Scrolling...");
        noProgressCount = 0;
    } else if (result.deleted > 0) {
        noProgressCount = 0;
    }

    if (noProgressCount > 0) {
        console.log(`⚠️ No deletions. Attempt ${noProgressCount}/3`);
    }

    if (noProgressCount >= 3) {
        console.log("\n🎉 FINISHED!");
        break;
    }

    const scrolled = await scrollUp();
    if (!scrolled) {
        console.log("⚠️ Can't scroll. Stopping.");
        break;
    }

    await delay(400);
}

console.log(`\n🎉 COMPLETE!`);
console.log(`📊 Total Deleted: ${totalDeleted}`);
console.log(`📊 Total Skipped: ${totalSkipped} (other person)`);
console.log(`📊 Total Unsendable: ${totalUnsendable} (too old/restricted)`);

alert(`🎉 Deletion Complete!\n\n✅ Deleted: ${totalDeleted}\n⏭️ Skipped: ${totalSkipped}\n⚠️ Unsendable: ${totalUnsendable}`);

})();
