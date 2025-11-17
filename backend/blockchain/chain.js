const Block = require('./block');
const { canonicalString, sha256 } = require('./utils');

class Chain {
  constructor(blocks = []) {
    this.blocks = blocks.map(b => new Block(b));
  }

  getLatestBlock() {
    if (!this.blocks || this.blocks.length === 0) return null;
    return this.blocks[this.blocks.length - 1];
  }

  addBlock(blockObj) {
    const block = new Block(blockObj);
    this.blocks.push(block);
    return block;
  }

  toJSON() {
    return this.blocks;
  }

  // Validate chain: recompute each hash, check prev_hash and pow (prefix)
  validate(difficultyPrefix = '0000') {
    const report = { valid: true, errors: [] };
    for (let i = 0; i < this.blocks.length; i++) {
      const b = this.blocks[i];
      const recomputed = sha256(canonicalString({
        timestamp: b.timestamp,
        transaction: b.transaction,
        prev_hash: b.prev_hash,
        nonce: b.nonce
      }));
      if (recomputed !== b.hash) {
        report.valid = false;
        report.errors.push({ index: i, reason: 'hash_mismatch', expected: recomputed, actual: b.hash });
      }
      if (i === 0) {
        // genesis block prev_hash can be '0' or custom; no prev check
      } else {
        const prev = this.blocks[i - 1];
        if (b.prev_hash !== prev.hash) {
          report.valid = false;
          report.errors.push({ index: i, reason: 'prev_hash_mismatch', prev_hash: b.prev_hash, expected_prev_hash: prev.hash });
        }
      }
      if (!b.hash.startsWith(difficultyPrefix)) {
        report.valid = false;
        report.errors.push({ index: i, reason: 'pow_failed', hash: b.hash });
      }
    }
    return report;
  }
}

module.exports = Chain;
