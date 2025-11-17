const Chain = require('./chain');

class ClassChain extends Chain {
  constructor(blocks = []) {
    super(blocks);
  }
}

module.exports = ClassChain;
