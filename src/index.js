require('dotenv').config();
const { TwitterApi } = require('twitter-api-v2');
const cron = require('node-cron');
const ClodBrain = require('./brain');
const PluginManager = require('./plugins/pluginManager');
const logger = require('./utils/logger');

class Clod {
  constructor() {
    this.client = new TwitterApi({
      appKey: process.env.TWITTER_API_KEY,
      appSecret: process.env.TWITTER_API_SECRET,
      accessToken: process.env.TWITTER_ACCESS_TOKEN,
      accessSecret: process.env.TWITTER_ACCESS_SECRET,
    });
    
    this.twitter = this.client.readWrite;
    this.brain = new ClodBrain();
    this.plugins = new PluginManager();
    this.lastCheckedId = null;
    this.responseCount = 0;
    this.hourlyLimit = parseInt(process.env.MAX_RESPONSES_PER_HOUR) || 30;
  }

  async start() {
    logger.info('🤖 Clod is waking up...');
    
    await this.plugins.loadPlugins();
    
    cron.schedule('* * * * *', () => this.checkMentions());
    
    cron.schedule('0 * * * *', () => {
      this.responseCount = 0;
      logger.info('📊 Hourly rate limit reset');
    });
    
    await this.checkMentions();
    
    logger.info('✅ Clod is now online and ready to be unserious!');
  }

  async checkMentions() {
    try {
      const mentions = await this.twitter.v2.mentionTimeline({
        since_id: this.lastCheckedId,
        max_results: 10,
      });

      if (mentions.data?.data) {
        for (const tweet of mentions.data.data) {
          if (this.responseCount >= this.hourlyLimit) {
            logger.warn('⚠️ Hourly rate limit reached');
            break;
          }
          
          await this.handleMention(tweet);
        }
        
        if (mentions.data.data.length > 0) {
          this.lastCheckedId = mentions.data.meta.newest_id;
        }
      }
    } catch (error) {
      logger.error('Error checking mentions:', error);
    }
  }

  async handleMention(tweet) {
    try {
      logger.info(`📨 New mention from @${tweet.author_id}: ${tweet.text}`);
      
      const response = await this.brain.generateResponse(tweet.text, {
        plugins: this.plugins,
        context: { tweetId: tweet.id, authorId: tweet.author_id }
      });
      
      await this.twitter.v2.reply(response, tweet.id);
      
      this.responseCount++;
      logger.info(`✅ Responded to tweet ${tweet.id}`);
      
    } catch (error) {
      logger.error(`Error handling mention ${tweet.id}:`, error);
    }
  }
}

const clod = new Clod();
clod.start().catch(error => {
  logger.error('Failed to start Clod:', error);
  process.exit(1);
});
