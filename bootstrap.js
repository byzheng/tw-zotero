
var TWZotero = {
	initialized: false,
	tiddlyWikiHost: 'localhost:8080', // Default TiddlyWiki host
	websocket: null
};

function log(msg) {
	Zotero.debug("TW Zotero: " + msg);
}

function install() {
	log("Installed");
}

async function startup({ id, version, rootURI }) {
	log("Starting TW-Zotero plugin");
	
	// Register preferences pane
	Zotero.PreferencePanes.register({
		pluginID: 'tw-zotero@bangyou.me',
		src: rootURI + 'preferences.xhtml',
		scripts: [rootURI + 'preferences.js'],
		label: 'TiddlyWiki'
	});
	
	// Load the main plugin script
	Services.scriptloader.loadSubScript(rootURI + 'tw-zotero.js');
	
	// Initialize the plugin
	await TWZotero.init();
}

function onMainWindowLoad({ window }) {
	// Ensure column is registered when main window loads
	if (TWZotero && TWZotero.initialized) {
		TWZotero.registerItemTreeColumn();
	}
}

function onMainWindowUnload({ window }) {
	// Clean up when window unloads
	if (TWZotero.websocket) {
		TWZotero.websocket.close();
	}
}

function shutdown() {
	log("Shutting down");
	if (TWZotero.websocket) {
		TWZotero.websocket.close();
	}
	TWZotero.initialized = false;
}

function uninstall() {
	log("Uninstalled");
}
