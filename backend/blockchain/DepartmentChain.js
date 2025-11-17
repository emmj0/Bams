const Chain = require('./chain');

class DepartmentChain extends Chain {
  constructor(blocks = []) {
    super(blocks);
  }
}

module.exports = DepartmentChain;
