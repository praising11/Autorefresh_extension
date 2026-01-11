# Auto Hard Refresh Chrome Extension

A Chrome extension that automatically detects website changes/releases and prompts users to hard refresh with a confirmation dialog.

## Features

- **Automatic Detection**: Monitors websites for changes every 30 seconds (configurable)
- **User Confirmation**: Shows a beautiful confirmation dialog when changes are detected
- **Hard Refresh**: Performs cache-bypassing refresh when user confirms
- **Whitelist Support**: Option to monitor only specific websites
- **Statistics**: Tracks monitored websites and detected changes
- **Customizable Settings**: Configure check intervals and enable/disable monitoring

## Installation

1. Download or clone this repository
2. Open Chrome and go to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension should now appear in your extensions list

## Usage

### Basic Usage
1. Navigate to any website
2. The extension will automatically monitor for changes
3. When a change is detected, a confirmation dialog will appear
4. Choose to refresh, keep current, or be reminded later

### Settings
Click the extension icon to access settings:
- **Enable/Disable**: Turn monitoring on or off
- **Check Interval**: Set how often to check for changes (5-300 seconds)
- **Whitelist**: Add specific websites to monitor (leave empty to monitor all)

### Confirmation Dialog Options
- **Yes, Refresh Now**: Immediately hard refresh the page
- **No, Keep Current**: Dismiss dialog and stay on current page
- **Remind Me Later**: Dismiss and show notification to remind later

## Files Structure

```
├── manifest.json       # Extension configuration
├── background.js       # Background script for monitoring
├── content.js         # Content script for confirmation dialog
├── popup.html         # Settings popup HTML
├── popup.css          # Settings popup styling
├── popup.js           # Settings popup functionality
├── icon16.png         # 16x16 icon
├── icon48.png         # 48x48 icon
├── icon128.png        # 128x128 icon
└── README.md          # This file
```

## How It Works

1. **Background Script**: Continuously monitors active tabs for content changes
2. **Content Hashing**: Creates a hash of page content to detect changes
3. **Change Detection**: Compares current hash with previous hash
4. **User Notification**: Shows confirmation dialog when changes are detected
5. **Hard Refresh**: Performs cache-bypassing refresh if user confirms

## Permissions

The extension requires:
- `activeTab`: Access current tab content
- `storage`: Save settings and statistics
- `scripting`: Inject scripts into pages
- `notifications`: Show browser notifications
- `<all_urls>`: Monitor all websites

## Privacy

This extension:
- Only monitors content of active tabs
- Stores minimal data locally (settings, statistics)
- Does not send data to external servers
- Respects user privacy and choice

## Troubleshooting

### Extension not working
1. Ensure developer mode is enabled
2. Check for any errors in Chrome extensions page
3. Try reloading the extension

### Dialog not appearing
1. Check if extension is enabled in settings
2. Verify website is not blocked
3. Try refreshing the page manually

### Too many notifications
1. Increase check interval in settings
2. Add specific websites to whitelist
3. Disable extension if not needed

## Development

To modify or extend the extension:
1. Edit the relevant JavaScript files
2. Update `manifest.json` if adding new permissions
3. Reload the extension in Chrome
4. Test changes on different websites

## License

MIT License - feel free to modify and distribute.

## Support

For issues or suggestions, please create an issue in the repository.
