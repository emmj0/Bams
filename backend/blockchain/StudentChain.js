const Chain = require('./chain');

class StudentChain extends Chain {
  constructor(blocks = []) {
    super(blocks);
  }
}

module.exports = StudentChain;
