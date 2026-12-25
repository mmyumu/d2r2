module.exports = {
  // discord.js needs fetch and web streams, which the node environment exposes from Jest 28 on.
  testEnvironment: 'node',
  transform: {
    '^.+\\.(js|jsx)$': 'babel-jest',
  },
  // htmlparser2, css-select, domutils and their fb55 dependencies ship only ES modules: let Babel turn them into CommonJS for Jest.
  transformIgnorePatterns: ['/node_modules/(?!(htmlparser2|css-select|css-what|domutils|domhandler|domelementtype|dom-serializer|entities|nth-check|boolbase)/)'],
};
