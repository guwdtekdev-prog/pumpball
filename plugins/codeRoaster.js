module.exports = {
  name: 'Code Roaster',
  description: 'Adds programming roasts to responses',
  
  shouldApply(text, mood) {
    const codeKeywords = ['code', 'bug', 'programming', 'python', 'javascript', 'function'];
    return mood === 'roast' && codeKeywords.some(keyword => 
      text.toLowerCase().includes(keyword)
    );
  },
  
  apply(response, originalText, mood) {
    const roasts = [
      " (Your code probably has more bugs than features tho 🐛)",
      " (I bet you still use var instead of const 👀)",
      " (Have you tried turning it off and on again? No seriously.)",
      " (Your bug is a feature. A very bad feature.)",
      " (NULL POINTER EXCEPTION! ...sorry, reflex.)"
    ];
    
    return response + roasts[Math.floor(Math.random() * roasts.length)];
  }
};
