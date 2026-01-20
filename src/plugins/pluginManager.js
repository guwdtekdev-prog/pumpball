const fs = require('fs').promises;
const path = require('path');
const logger = require('../utils/logger');

class PluginManager {
  constructor() {
    this.plugins = [];
    this.pluginDir = path.join(__dirname, '../../plugins');
  }

  async loadPlugins() {
    try {
      const files = await fs.readdir(this.pluginDir);
      
      for (const file of files) {
        if (file.endsWith('.js') && file !== 'pluginManager.js') {
          try {
            const plugin = require(path.join(this.pluginDir, file));
            this.plugins.push(plugin);
            logger.info(`🔌 Loaded plugin: ${file}`);
          } catch (error) {
            logger.error(`Failed to load plugin ${file}:`, error);
          }
        }
      }
    } catch (error) {
      logger.error('Error loading plugins:', error);
    }
  }

  async applyPlugins(response, originalText, mood) {
    let modifiedResponse = response;
    
    for (const plugin of this.plugins) {
      if (plugin.shouldApply && plugin.shouldApply(originalText, mood)) {
        modifiedResponse = await plugin.apply(modifiedResponse, originalText, mood);
      }
    }
    
    return modifiedResponse;
  }
}

module.exports = PluginManager;
