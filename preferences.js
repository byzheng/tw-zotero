// Preferences script for TiddlyWiki-Zotero plugin

var TWZoteroPreferences = {
  init: function() {
    // Initialize preference values
    this.updateUI();
  },
  
  updateUI: function() {
    // Update UI elements based on current preference values
    const hostTextbox = document.getElementById('tw-zotero-host');
    const showColumnCheckbox = document.getElementById('tw-zotero-show-column');
    
    if (hostTextbox) {
      hostTextbox.value = Zotero.Prefs.get('extensions.tw-zotero.host', 'localhost:8080');
    }
    
    if (showColumnCheckbox) {
      showColumnCheckbox.checked = Zotero.Prefs.get('extensions.tw-zotero.showColumn', true);
    }
  },
  
  // Called when preferences are saved
  onSave: function() {
    const hostTextbox = document.getElementById('tw-zotero-host');
    const showColumnCheckbox = document.getElementById('tw-zotero-show-column');
    
    if (hostTextbox) {
      Zotero.Prefs.set('extensions.tw-zotero.host', hostTextbox.value.trim() || 'localhost:8080');
    }
    
    if (showColumnCheckbox) {
      Zotero.Prefs.set('extensions.tw-zotero.showColumn', showColumnCheckbox.checked);
    }
    
    // Update the plugin with new settings
    if (typeof TWZotero !== 'undefined') {
      TWZotero.loadPreferences();
      TWZotero.refreshColumn();
    }
  },
  
  // Test connection to TiddlyWiki
  testConnection: async function() {
    const hostTextbox = document.getElementById('tw-zotero-host');
    const host = hostTextbox ? hostTextbox.value.trim() : 'localhost:8080';
    
    if (!host) {
      alert('Please enter a TiddlyWiki host address.');
      return;
    }
    
    try {
      const response = await fetch(`http://${host}/status`, {
        method: 'GET',
        timeout: 5000
      });
      
      if (response.ok) {
        alert('Connection successful! TiddlyWiki is reachable.');
      } else {
        alert(`Connection failed. Status: ${response.status}`);
      }
    } catch (error) {
      alert(`Connection failed: ${error.message}`);
    }
  }
};

// Initialize when the preferences pane loads
document.addEventListener('DOMContentLoaded', function() {
  TWZoteroPreferences.init();
});