module.exports = {
  // discord.js needs fetch and web streams, which the node environment exposes from Jest 28 on.
  testEnvironment: 'node',
  transform: {
    '^.+\\.(js|jsx)$': 'babel-jest',
  },
  // parse5 8 (pulled by cheerio) and its own entities ship only ES modules: let Babel turn them into CommonJS for Jest.
  transformIgnorePatterns: ['^(?!.*/node_modules/parse5[^/]*/).*/node_modules/'],
};
