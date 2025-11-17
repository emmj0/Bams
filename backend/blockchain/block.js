class Block {
  constructor({ index, timestamp, transaction, prev_hash, nonce, hash }) {
    this.index = index;
    this.timestamp = timestamp;
    this.transaction = transaction;
    this.prev_hash = prev_hash;
    this.nonce = nonce;
    this.hash = hash;
  }
}

module.exports = Block;
