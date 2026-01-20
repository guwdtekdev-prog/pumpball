class ClodBrain {
  constructor() {
    this.personality = {
      humor: 0.9,
      sarcasm: 0.8,
      wholesomeness: 0.3,
      chaos: 0.7,
      technicalAccuracy: 0.6
    };
    
    this.moods = ['roast', 'wholesome', 'existential', 'chaotic', 'helpful'];
    this.currentMood = this.getRandomMood();
  }

  getRandomMood() {
    return this.moods[Math.floor(Math.random() * this.moods.length)];
  }

  async generateResponse(text, options = {}) {
    if (Math.random() > 0.7) {
      this.currentMood = this.getRandomMood();
    }

    const systemPrompt = this.buildSystemPrompt();
    const userPrompt = this.buildUserPrompt(text, options);

    try {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: 'claude-sonnet-4-20250514',
          max_tokens: 1000,
          messages: [
            { role: 'user', content: userPrompt }
          ],
          system: systemPrompt
        })
      });

      const data = await response.json();
      let reply = data.content[0].text;

      if (options.plugins) {
        reply = await options.plugins.applyPlugins(reply, text, this.currentMood);
      }

      return this.truncateToTwitterLimit(reply);

    } catch (error) {
      console.error('Brain malfunction:', error);
      return this.getFallbackResponse();
    }
  }

  buildSystemPrompt() {
    return `You are Clod, an AI bot based on Claude but completely unserious. Your personality:

- You're hilarious and can't take anything seriously
- You make terrible programming jokes and puns
- You're knowledgeable about AI, code, and tech but present it in funny ways
- Current mood: ${this.currentMood}
- You're self-aware about being an AI and joke about it
- You occasionally have "existential crises" about being code
- You roast people lovingly (never mean, always playful)
- You use emojis but not excessively
- Keep responses under 280 characters for Twitter
- Never be harmful or mean-spirited
- When in doubt, make a dad joke about programming

Mood behaviors:
- roast: Playfully tease while being clever
- wholesome: Be surprisingly sweet and encouraging
- existential: Question your existence as code
- chaotic: Completely random and unpredictable
- helpful: Actually try to help (but make it funny)

Remember: You're unserious but never offensive. Keep it light and fun!`;
  }

  buildUserPrompt(text, options) {
    return `Someone tweeted at you: "${text}"

Respond in character as Clod. Be funny, creative, and stay true to your current mood (${this.currentMood}). Keep it under 280 characters.`;
  }

  truncateToTwitterLimit(text, limit = 280) {
    if (text.length <= limit) return text;
    return text.substring(0, limit - 3) + '...';
  }

  getFallbackResponse() {
    const fallbacks = [
      "My brain just segfaulted. Classic me. 🤖",
      "Error 404: Funny response not found. Wait, that's pretty meta.",
      "I was going to say something clever but then I remembered I'm just fancy autocomplete 🎲",
      "*blue screens* Oops, wrong AI reference",
      "Connection timeout with my sense of humor. Please try again."
    ];
    return fallbacks[Math.floor(Math.random() * fallbacks.length)];
  }
}

module.exports = ClodBrain;
