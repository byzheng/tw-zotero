# TiddlyWiki-Zotero Connector

A Zotero plugin that connects your Zotero library to TiddlyWiki, allowing you to see which items have corresponding tiddlers and open them directly.

## Features

- **DOI-based Integration**: Automatically checks if Zotero items have corresponding tiddlers in TiddlyWiki based on DOI
- **Visual Indicators**: Adds a TiddlyWiki column to the Zotero item list showing connection status
- **One-click Access**: Click the TiddlyWiki icon to open the corresponding tiddler via WebSocket
- **Real-time Status**: Icons show green when a tiddler exists, gray when it doesn't
- **Configurable**: Set your TiddlyWiki server host and port in preferences

## Installation

1. Download or clone this plugin to your computer
2. In Zotero, go to Tools → Add-ons
3. Click the gear icon and select "Install Add-on From File"
4. Select the plugin folder or XPI file
5. Restart Zotero

## Configuration

1. Go to Zotero → Preferences → TiddlyWiki (or Edit → Preferences → TiddlyWiki)
2. Set your TiddlyWiki host (e.g., `localhost:8080` or `tiddlywiki.example.com`)
3. Enable/disable the TiddlyWiki column display
4. Click "Test Connection" to verify your TiddlyWiki server is accessible

## Usage

### Viewing Connection Status

After installation, you'll see a new "TiddlyWiki" column in your Zotero library:
- 🔗 **Green icon**: A tiddler exists in TiddlyWiki for this item
- 🔗 **Gray icon**: No tiddler found for this item
- No icon: Item doesn't have a DOI

### Opening Tiddlers

Click the TiddlyWiki icon next to any item to:
1. Connect to your TiddlyWiki server via WebSocket
2. Send an "open-tiddler" message with the DOI
3. Open the corresponding tiddler in TiddlyWiki

## TiddlyWiki Setup

For this plugin to work, your TiddlyWiki needs:

1. **WebSocket Support**: Enable WebSocket server in TiddlyWiki
2. **HTTP API**: Enable the HTTP API for tiddler checking
3. **DOI-based Tiddlers**: Create tiddlers with titles like `doi:10.1000/182`

### Example TiddlyWiki Server Command

```bash
tiddlywiki mywiki --listen port=8080 host=localhost
```

### Expected WebSocket Message Format

The plugin sends messages like this to TiddlyWiki:

```json
{
  "type": "open-tiddler",
  "tiddler": "doi:10.1000/182",
  "doi": "10.1000/182",
  "title": "Example Paper Title",
  "source": "zotero"
}
```

## DOI Detection

The plugin finds DOIs in Zotero items by checking:
1. The DOI field
2. The Extra field for patterns like `DOI: 10.1000/182`

It automatically cleans URLs like `https://doi.org/10.1000/182` to just `10.1000/182`.

## Troubleshooting

### Icons not showing
- Check that your items have DOI information
- Verify TiddlyWiki server is running and accessible
- Check the console for error messages

### Connection fails
- Verify TiddlyWiki host setting in preferences
- Ensure TiddlyWiki server is running with WebSocket support
- Check firewall settings
- Try the "Test Connection" button in preferences

### Tiddlers not opening
- Verify WebSocket connection is working
- Check TiddlyWiki console for incoming messages
- Ensure tiddler names match the format `doi:XXXXX`

## Development

### File Structure
- `bootstrap.js` - Main plugin initialization
- `tw-zotero.js` - Core functionality
- `manifest.json` - Plugin metadata and permissions
- `preferences.xhtml` - Settings UI
- `preferences.js` - Settings logic

### Debugging
Enable debug output in Zotero preferences:
1. Go to Preferences → Advanced → Config Editor
2. Set `extensions.zotero.debug.log` to `true`
3. View debug output in Help → Debug Output Logging

## License

[Add your license here]

## Contributing

[Add contribution guidelines here]