# Instagram Message Deleter Scripts

This repository contains two scripts to automate the process of deleting your messages in an Instagram direct message conversation. They use color detection to identify your messages (typically blue) and then systematically unsend them.

-   `instagram_message_deleter.js`: The original stable version.
-   `instagram_message_deleter_optimized.js`: A faster, optimized version that may be less stable.

## How to Use

1.  **Open Instagram in your browser:** Navigate to [www.instagram.com](https://www.instagram.com) and log in to your account.

2.  **Go to the conversation:** Open the direct message conversation from which you want to delete your messages.

3.  **Open the developer console:**
    *   **Chrome/Edge:** Press `Ctrl+Shift+J` (Windows/Linux) or `Cmd+Option+J` (Mac).
    *   **Firefox:** Press `Ctrl+Shift+K` (Windows/Linux) or `Cmd+Option+K` (Mac).
    *   **Safari:** You may need to enable the Develop menu first (Preferences > Advanced > Show Develop menu in menu bar). Then press `Cmd+Option+C`.

4.  **Copy the script:**
    *   For the stable version, open `instagram_message_deleter.js` and copy the entire contents.
    *   For the faster version, open `instagram_message_deleter_optimized.js` and copy the entire contents.

5.  **Paste and run the script:** Paste the copied script into the developer console and press `Enter`.

## How it Works

The script will automatically perform the following actions:

1.  **Identify your messages:** It scans the conversation and identifies messages sent by you based on the blue color of the message bubbles.
2.  **Delete messages:** For each of your messages, it will:
    *   Hover over the message to reveal the "More" (three-dot) menu.
    *   Click the "More" button.
    *   Click the "Unsend" option.
    *   Click the final "Unsend" confirmation button.
3.  **Scroll up:** After deleting the visible messages, it will scroll up to load older messages and repeat the process.
4.  **Stop when finished:** The script will stop automatically when it reaches the beginning of the conversation or when it can no longer find any of your messages to delete.

## Disclaimer

*   These scripts are for educational purposes only.
*   Use these scripts at your own risk. The developers are not responsible for any consequences of using these scripts.
*   Instagram may update its website, which could break these scripts. If you encounter issues, please check for an updated version.
