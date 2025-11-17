const ClassChainModel = require('../models/ClassChain.model');
const DepartmentChainModel = require('../models/DepartmentChain.model');
const { mineBlock } = require('../blockchain/utils');

const POW_PREFIX = process.env.POW_PREFIX || '0000';
function nowISO() { return new Date().toISOString(); }

exports.createClass = async (req, res) => {
  const { departmentId } = req.params;
  const { classId, name, meta } = req.body;
  if (!classId || !name) return res.status(400).json({ error: 'classId and name required' });
  const dept = await DepartmentChainModel.findOne({ departmentId });
  if (!dept) return res.status(404).json({ error: 'department not found' });

  const exists = await ClassChainModel.findOne({ classId });
  if (exists) return res.status(400).json({ error: 'classId already exists' });

  const deptLatest = dept.chain[dept.chain.length - 1];

  const transaction = { type: 'class_create', name, meta, parent_dept_block_hash: deptLatest.hash };
  const timestamp = nowISO();
  const prev_hash = deptLatest.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: 0, timestamp, transaction, prev_hash, nonce, hash };

  const doc = new ClassChainModel({ classId, name, departmentId, chain: [block] });
  await doc.save();
  res.json({ ok: true, class: doc });
};

exports.getClass = async (req, res) => {
  const { classId } = req.params;
  const doc = await ClassChainModel.findOne({ classId });
  if (!doc) return res.status(404).json({ error: 'class not found' });
  res.json(doc);
};

exports.updateClass = async (req, res) => {
  const { classId } = req.params;
  const { updatedFields } = req.body;
  const doc = await ClassChainModel.findOne({ classId });
  if (!doc) return res.status(404).json({ error: 'class not found' });
  const prev = doc.chain[doc.chain.length - 1];
  const transaction = { type: 'class_update', updatedFields };
  const timestamp = nowISO();
  const prev_hash = prev.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: doc.chain.length, timestamp, transaction, prev_hash, nonce, hash };
  doc.chain.push(block);
  if (updatedFields && updatedFields.name) doc.name = updatedFields.name;
  await doc.save();
  res.json({ ok: true, block });
};

exports.deleteClass = async (req, res) => {
  const { classId } = req.params;
  const doc = await ClassChainModel.findOne({ classId });
  if (!doc) return res.status(404).json({ error: 'class not found' });
  const prev = doc.chain[doc.chain.length - 1];
  const transaction = { type: 'class_status', status: 'deleted' };
  const timestamp = nowISO();
  const prev_hash = prev.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: doc.chain.length, timestamp, transaction, prev_hash, nonce, hash };
  doc.chain.push(block);
  await doc.save();
  res.json({ ok: true, block });
};

exports.listClassesByDepartment = async (req, res) => {
  const { departmentId } = req.params;
  const classes = await ClassChainModel.find({ departmentId });
  const result = classes.map(c => {
    const latest = c.chain[c.chain.length - 1];
    return { 
      classId: c.classId, 
      name: c.name, 
      departmentId: c.departmentId, 
      latestTransaction: latest.transaction, 
      latestHash: latest.hash, 
      chainLength: c.chain.length 
    };
  });
  res.json(result);
};

exports.searchClasses = async (req, res) => {
  let { query } = req.query;
  let classes;
  // If query is empty or not provided, return all classes
  if (!query || query.trim() === '') {
    classes = await ClassChainModel.find({});
  } else {
    classes = await ClassChainModel.find({ name: { $regex: query, $options: 'i' } });
  }
  const result = classes.map(c => {
    const latest = c.chain[c.chain.length - 1];
    return { 
      classId: c.classId, 
      name: c.name, 
      departmentId: c.departmentId, 
      latestTransaction: latest.transaction, 
      latestHash: latest.hash, 
      chainLength: c.chain.length 
    };
  });
  res.json(result);
};

// List all classes (simple listing endpoint)
exports.listAllClasses = async (req, res) => {
  const classes = await ClassChainModel.find({});
  const result = classes.map(c => {
    const latest = c.chain[c.chain.length - 1];
    return {
      classId: c.classId,
      name: c.name,
      departmentId: c.departmentId,
      latestTransaction: latest.transaction,
      latestHash: latest.hash,
      chainLength: c.chain.length
    };
  });
  res.json(result);
};
