const crypto = require('crypto');

// Deterministic stringify: sort object keys recursively
function canonicalString(obj) {
  if (obj === null || typeof obj !== 'object') return JSON.stringify(obj);
  if (Array.isArray(obj)) {
    return '[' + obj.map(canonicalString).join(',') + ']';
  }
  const keys = Object.keys(obj).sort();
  return '{' + keys.map(k => JSON.stringify(k) + ':' + canonicalString(obj[k])).join(',') + '}';
}

function sha256(data) {
  return crypto.createHash('sha256').update(data).digest('hex');
}

/**
 * Mine: increment nonce until hash starts with difficultyPrefix
 * blockFields should include: timestamp, transaction, prev_hash, nonce
 */
async function mineBlock({ timestamp, transaction, prev_hash }, difficultyPrefix = '0000') {
  let nonce = 0;
  let hash = '';
  while (true) {
    const payload = canonicalString({ timestamp, transaction, prev_hash, nonce });
    hash = sha256(payload);
    if (hash.startsWith(difficultyPrefix)) break;
    nonce += 1;
  }
  return { nonce, hash };
}

module.exports = { canonicalString, sha256, mineBlock };
