const mongoose = require('mongoose');

const BlockSchema = new mongoose.Schema({
  index: Number,
  timestamp: String,
  transaction: mongoose.Schema.Types.Mixed,
  prev_hash: String,
  nonce: Number,
  hash: String
}, { _id: false });

const DepartmentChainSchema = new mongoose.Schema({
  departmentId: { type: String, required: true, unique: true }, // e.g. 'dept-computing'
  name: { type: String, required: true },
  chain: { type: [BlockSchema], default: [] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('DepartmentChain', DepartmentChainSchema);
