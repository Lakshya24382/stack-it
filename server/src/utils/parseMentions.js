function parseMentions(text = '') {
  const mentionRegex = /@([a-zA-Z0-9_]+)/g;
  const mentions = new Set();
  let match;

  while ((match = mentionRegex.exec(text)) !== null) {
    mentions.add(match[1]);
  }

  return Array.from(mentions);
}

module.exports = parseMentions;

