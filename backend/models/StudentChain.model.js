const mongoose = require('mongoose');

const BlockSchema = new mongoose.Schema({
  index: Number,
  timestamp: String,
  transaction: mongoose.Schema.Types.Mixed,
  prev_hash: String,
  nonce: Number,
  hash: String
}, { _id: false });

const StudentChainSchema = new mongoose.Schema({
  studentId: { type: String, required: true, unique: true }, // e.g. 'stu-22f-3650'
  name: { type: String, required: true },
  rollNo: { type: String, required: true },
  departmentId: { type: String, required: true },
  classId: { type: String, required: true },
  chain: { type: [BlockSchema], default: [] },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('StudentChain', StudentChainSchema);
