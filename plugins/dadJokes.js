module.exports = {
  name: 'Dad Jokes',
  description: 'Randomly injects terrible dad jokes',
  
  shouldApply(text, mood) {
    return Math.random() > 0.7;
  },
  
  apply(response, originalText, mood) {
    const jokes = [
      "\n\nWhy do programmers prefer dark mode? Because light attracts bugs! 🎭",
      "\n\nWhat's a pirate's favorite programming language? Arrrrr... but they also like the C 🏴‍☠️",
      "\n\nWhy do Java developers wear glasses? Because they can't C# 👓",
      "\n\nHow do you comfort a JavaScript bug? You console it 🎮",
      "\n\nWhy did the developer go broke? Because they used up all their cache 💸"
    ];
    
    if (response.length < 200) {
      return response + jokes[Math.floor(Math.random() * jokes.length)];
    }
    return response;
  }
};
