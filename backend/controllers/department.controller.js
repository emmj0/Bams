const DepartmentChainModel = require('../models/DepartmentChain.model');
const ClassChainModel = require('../models/ClassChain.model');
const { mineBlock } = require('../blockchain/utils');
const DepartmentChain = require('../blockchain/DepartmentChain');

const POW_PREFIX = process.env.POW_PREFIX || '0000';

function nowISO() { return new Date().toISOString(); }

exports.createDepartment = async (req, res) => {
  const { departmentId, name, meta } = req.body;
  if (!departmentId || !name) return res.status(400).json({ error: 'departmentId and name required' });
  const exists = await DepartmentChainModel.findOne({ departmentId });
  if (exists) return res.status(400).json({ error: 'departmentId already exists' });

  // genesis transaction
  const transaction = { type: 'department_create', name, meta };
  const timestamp = nowISO();
  const prev_hash = '0';
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);

  const block = {
    index: 0,
    timestamp,
    transaction,
    prev_hash,
    nonce,
    hash
  };

  const doc = new DepartmentChainModel({ departmentId, name, chain: [block] });
  await doc.save();
  res.json({ ok: true, department: doc });
};

exports.listDepartments = async (req, res) => {
  const docs = await DepartmentChainModel.find({});
  // resolve current metadata by using the latest block
  const result = docs.map(d => {
    const latest = d.chain[d.chain.length - 1];
    return { departmentId: d.departmentId, name: d.name, latestTransaction: latest.transaction, latestHash: latest.hash, chainLength: d.chain.length };
  });
  res.json(result);
};

exports.getChain = async (req, res) => {
  const { id } = req.params;
  const doc = await DepartmentChainModel.findOne({ departmentId: id });
  if (!doc) return res.status(404).json({ error: 'Department not found' });
  res.json(doc);
};

exports.getClassesByDepartment = async (req, res) => {
  const { id } = req.params;
  const dept = await DepartmentChainModel.findOne({ departmentId: id });
  if (!dept) return res.status(404).json({ error: 'Department not found' });
  
  const classes = await ClassChainModel.find({ departmentId: id });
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

exports.updateDepartment = async (req, res) => {
  const { id } = req.params;
  const { updatedFields } = req.body; // e.g. { name: 'New name' }
  const doc = await DepartmentChainModel.findOne({ departmentId: id });
  if (!doc) return res.status(404).json({ error: 'Department not found' });

  const prev = doc.chain[doc.chain.length - 1];
  const transaction = { type: 'department_update', updatedFields };
  const timestamp = nowISO();
  const prev_hash = prev.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: doc.chain.length, timestamp, transaction, prev_hash, nonce, hash };
  doc.chain.push(block);
  if (updatedFields && updatedFields.name) doc.name = updatedFields.name;
  await doc.save();
  res.json({ ok: true, block });
};

exports.deleteDepartment = async (req, res) => {
  const { id } = req.params;
  const doc = await DepartmentChainModel.findOne({ departmentId: id });
  if (!doc) return res.status(404).json({ error: 'Department not found' });

  const prev = doc.chain[doc.chain.length - 1];
  const transaction = { type: 'department_status', status: 'deleted' };
  const timestamp = nowISO();
  const prev_hash = prev.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: doc.chain.length, timestamp, transaction, prev_hash, nonce, hash };
  doc.chain.push(block);
  await doc.save();
  res.json({ ok: true, block });
};
