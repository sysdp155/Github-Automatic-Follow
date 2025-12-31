# GitHub Auto Follower Chrome Extension

A Chrome extension that automatically follows GitHub users with controlled speed and safety features.

## Features

- **Smart Detection**: Automatically detects "Follow" and "Unfollow" buttons on GitHub pages
- **Controlled Speed**: Follows users at 0.5 clicks per second (one follow every 2 seconds)
- **Safety Limits**: Automatically stops after 20 successful follows
- **Duplicate Prevention**: Avoids clicking the same button multiple times
- **Dynamic Content Support**: Handles dynamically loaded GitHub content
- **Clean UI**: Simple and intuitive Chrome extension interface
- **Manifest V3**: Built with the latest Chrome extension standards

## Installation

1. Clone or download this repository
2. Open Chrome and navigate to `chrome://extensions/`
3. Enable "Developer mode" in the top right
4. Click "Load unpacked" and select the extension folder
5. The extension icon will appear in your Chrome toolbar

## Usage

1. Navigate to any GitHub page that contains user profiles with Follow buttons (e.g., followers/following pages, search results, etc.)
2. Click the extension icon in your Chrome toolbar
3. Click the "Start" button to begin auto-following
4. Monitor progress in the extension popup
5. Click "Stop" to halt the process at any time

## Safety Features

- **Rate Limiting**: 2-second delay between each follow action
- **Maximum Limit**: Stops automatically after 20 follows
- **Smart Detection**: Only clicks "Follow" buttons, skips "Unfollow" buttons
- **Duplicate Prevention**: Tracks processed buttons to avoid duplicates
- **Visibility Check**: Only clicks visible and enabled buttons
- **Graceful Stopping**: Can be stopped immediately at any time

## Technical Details

### Files Structure
- `manifest.json` - Extension configuration (Manifest V3)
- `popup.html` - Extension popup interface
- `popup.js` - Popup logic and UI controller
- `content.js` - Main auto-follower logic that runs on GitHub pages
- `background.js` - Background service worker for extension lifecycle

### Permissions
- `activeTab` - Access to the current active tab
- `storage` - Store extension state and settings
- `https://github.com/*` - Access to GitHub pages

### Button Detection
The extension uses multiple strategies to detect Follow buttons:
- Text content matching ("Follow")
- ARIA labels
- Data attributes
- CSS selectors
- Visibility and state validation

## Compliance & Ethics

⚠️ **Important**: Use this extension responsibly and in compliance with:
- GitHub's Terms of Service
- GitHub's API rate limits
- Respectful automation practices
- Community guidelines

## Troubleshooting

### Extension Not Working
1. Make sure you're on a GitHub page
2. Refresh the page and try again
3. Check that the page has visible Follow buttons
4. Ensure the extension has proper permissions

### No Follow Buttons Found
1. Navigate to a page with user profiles (followers, following, search results)
2. Make sure the buttons are visible on screen
3. Try scrolling to load more content

### Extension Stops Unexpectedly
1. Check if you've reached the 20-follow limit
2. Verify you're still on a GitHub page
3. Look for any browser console errors

## Development

To modify or extend the extension:

1. Edit the relevant files
2. Reload the extension in `chrome://extensions/`
3. Test on GitHub pages
4. Check browser console for any errors

### Key Components
- **PopupController**: Manages the extension UI and user interactions
- **GitHubAutoFollower**: Core logic for detecting and clicking Follow buttons
- **BackgroundService**: Handles extension lifecycle and cross-component communication

## Version History

- **v1.0**: Initial release with core auto-follow functionality
  - Manifest V3 compliance
  - Smart button detection
  - Rate limiting and safety features
  - Clean UI with progress tracking

## License

This project is for educational purposes. Please use responsibly and ensure compliance with GitHub's terms of service.