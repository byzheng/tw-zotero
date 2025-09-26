// TiddlyWiki-Zotero Plugin Main Implementation

TWZotero = {
	initialized: false,
	tiddlyWikiHost: 'localhost:8080', // Default TiddlyWiki host
	websocket: null,
	tiddlerCache: new Map(), // Cache for tiddler existence checks
	
	// Initialize the plugin
	async init() {
		if (this.initialized) return;
		this.initialized = true;
		
		Zotero.debug("TWZotero: Initializing plugin");
		
		// Wait for Zotero to be ready
		await Zotero.uiReadyPromise;
		
		// Register the custom column
		this.registerItemTreeColumn();
		
		// Load TiddlyWiki host from preferences if available
		this.loadPreferences();
		
		Zotero.debug("TWZotero: Plugin initialized");
	},
	
	// Load preferences
	loadPreferences() {
		try {
			this.tiddlyWikiHost = Zotero.Prefs.get('extensions.tw-zotero.host', 'localhost:8080');
		} catch (e) {
			Zotero.debug("TWZotero: Error loading preferences: " + e);
		}
	},
	
	// Register the TiddlyWiki column in the item tree
	registerItemTreeColumn() {
		// For Zotero 7, use the new column registration API
		const columnName = 'tiddlywiki';
		
		// Register the column using Zotero 7 API
		if (Zotero.ItemTreeManager && Zotero.ItemTreeManager.registerColumns) {
			try {
				Zotero.ItemTreeManager.registerColumns([
					{
						pluginID: 'tw-zotero@bangyou.me',
						dataKey: columnName,
						label: 'TiddlyWiki',
						width: '40'
					}
				]);
				
				// Set the render function
				Zotero.ItemTreeManager.addRenderCell(columnName, this.renderTiddlyWikiCell.bind(this));
				
				Zotero.debug("TWZotero: Column registered successfully");
			} catch (error) {
				Zotero.debug("TWZotero: Error registering column: " + error);
			}
		} else {
			Zotero.debug("TWZotero: ItemTreeManager.registerColumns not available");
		}
	},
	
	// Render the TiddlyWiki column cell
	renderTiddlyWikiCell(index, selection, oldDiv, item) {
		const cell = oldDiv || document.createElement('span');
		cell.style.textAlign = 'center';
		cell.style.cursor = 'pointer';
		
		if (!item) {
			cell.textContent = '';
			return cell;
		}
		
		// Get DOI from the item
		const doi = this.getItemDOI(item);
		
		if (!doi) {
			cell.textContent = '';
			cell.style.opacity = '0.3';
			return cell;
		}
		
		// Create the TiddlyWiki icon
		const icon = document.createElement('span');
		icon.innerHTML = '🔗'; // You can replace this with a custom TiddlyWiki icon
		icon.style.fontSize = '16px';
		icon.title = `TiddlyWiki (DOI: ${doi})`;
		
		// Check if tiddler exists in cache
		const cacheKey = `doi:${doi}`;
		if (this.tiddlerCache.has(cacheKey)) {
			const exists = this.tiddlerCache.get(cacheKey);
			icon.style.opacity = exists ? '1.0' : '0.3';
			icon.style.color = exists ? '#4CAF50' : '#999';
		} else {
			// Default state while checking
			icon.style.opacity = '0.5';
			icon.style.color = '#666';
			
			// Asynchronously check if tiddler exists
			this.checkTiddlerExists(doi).then(exists => {
				this.tiddlerCache.set(cacheKey, exists);
				icon.style.opacity = exists ? '1.0' : '0.3';
				icon.style.color = exists ? '#4CAF50' : '#999';
			}).catch(err => {
				Zotero.debug("TWZotero: Error checking tiddler existence: " + err);
			});
		}
		
		// Add click handler
		icon.addEventListener('click', (event) => {
			event.stopPropagation();
			this.handleIconClick(doi, item);
		});
		
		cell.innerHTML = '';
		cell.appendChild(icon);
		
		return cell;
	},
	
	// Get DOI from a Zotero item
	getItemDOI(item) {
		if (!item) return null;
		
		// Check the DOI field
		const doi = item.getField('DOI');
		if (doi) {
			// Clean up DOI (remove URL prefixes if present)
			return doi.replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
		}
		
		// Check extra field for DOI
		const extra = item.getField('extra');
		if (extra) {
			const doiMatch = extra.match(/DOI:\s*([^\s\n]+)/i);
			if (doiMatch) {
				return doiMatch[1].replace(/^https?:\/\/(dx\.)?doi\.org\//, '');
			}
		}
		
		return null;
	},
	
	// Check if a tiddler exists in TiddlyWiki based on DOI
	async checkTiddlerExists(doi) {
		try {
			// Use HTTP API to check if tiddler exists
			const response = await fetch(`http://${this.tiddlyWikiHost}/recipes/default/tiddlers/doi:${encodeURIComponent(doi)}`);
			return response.ok;
		} catch (error) {
			Zotero.debug("TWZotero: Error checking tiddler existence: " + error);
			return false;
		}
	},
	
	// Handle icon click - connect to WebSocket and send open-tiddler message
	async handleIconClick(doi, item) {
		Zotero.debug(`TWZotero: Icon clicked for DOI: ${doi}`);
		
		try {
			// Connect to WebSocket if not already connected
			if (!this.websocket || this.websocket.readyState !== WebSocket.OPEN) {
				await this.connectWebSocket();
			}
			
			// Send open-tiddler message
			const message = {
				type: 'open-tiddler',
				tiddler: `doi:${doi}`,
				doi: doi,
				title: item.getField('title') || 'Untitled',
				source: 'zotero'
			};
			
			this.websocket.send(JSON.stringify(message));
			Zotero.debug(`TWZotero: Sent open-tiddler message for DOI: ${doi}`);
			
		} catch (error) {
			Zotero.debug("TWZotero: Error handling icon click: " + error);
			// Show user-friendly error
			const promptService = Components.classes["@mozilla.org/embedcomp/prompt-service;1"]
				.getService(Components.interfaces.nsIPromptService);
			promptService.alert(null, "TiddlyWiki Connection Error", 
				`Could not connect to TiddlyWiki at ${this.tiddlyWikiHost}. Please check if TiddlyWiki is running.`);
		}
	},
	
	// Connect to TiddlyWiki WebSocket
	connectWebSocket() {
		return new Promise((resolve, reject) => {
			const wsUrl = `ws://${this.tiddlyWikiHost}/ws`;
			
			try {
				this.websocket = new WebSocket(wsUrl);
				
				this.websocket.onopen = () => {
					Zotero.debug("TWZotero: WebSocket connected to " + wsUrl);
					resolve();
				};
				
				this.websocket.onerror = (error) => {
					Zotero.debug("TWZotero: WebSocket error: " + error);
					reject(error);
				};
				
				this.websocket.onmessage = (event) => {
					try {
						const message = JSON.parse(event.data);
						this.handleWebSocketMessage(message);
					} catch (e) {
						Zotero.debug("TWZotero: Error parsing WebSocket message: " + e);
					}
				};
				
				this.websocket.onclose = () => {
					Zotero.debug("TWZotero: WebSocket connection closed");
					this.websocket = null;
				};
				
			} catch (error) {
				reject(error);
			}
		});
	},
	
	// Handle incoming WebSocket messages
	handleWebSocketMessage(message) {
		Zotero.debug("TWZotero: Received WebSocket message: " + JSON.stringify(message));
		
		// Handle different message types from TiddlyWiki
		switch (message.type) {
			case 'tiddler-opened':
				// Tiddler was successfully opened
				Zotero.debug(`TWZotero: Tiddler opened: ${message.tiddler}`);
				break;
			case 'error':
				Zotero.debug(`TWZotero: TiddlyWiki error: ${message.error}`);
				break;
			default:
				Zotero.debug(`TWZotero: Unknown message type: ${message.type}`);
		}
	},
	
	// Register column when window loads
	registerColumn(window) {
		// The column registration is handled in registerItemTreeColumn
		// This function can be used for additional window-specific setup
	},
	
	// Refresh the TiddlyWiki column for all items
	refreshColumn() {
		// Clear cache to force re-check
		this.tiddlerCache.clear();
		
		// Refresh the item tree
		const zoteroPane = Zotero.getActiveZoteroPane();
		if (zoteroPane) {
			zoteroPane.itemsView.tree.invalidate();
		}
	}
};
