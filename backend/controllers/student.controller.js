const StudentModel = require('../models/StudentChain.model');
const ClassModel = require('../models/ClassChain.model');
const { mineBlock } = require('../blockchain/utils');

const POW_PREFIX = process.env.POW_PREFIX || '0000';
function nowISO() { return new Date().toISOString(); }

exports.createStudent = async (req, res) => {
  const { classId } = req.params;
  const { studentId, name, rollNo, meta } = req.body;
  if (!studentId || !name || !rollNo) return res.status(400).json({ error: 'studentId, name, rollNo required' });
  const cls = await ClassModel.findOne({ classId });
  if (!cls) return res.status(404).json({ error: 'class not found' });

  const exists = await StudentModel.findOne({ studentId });
  if (exists) return res.status(400).json({ error: 'studentId already exists' });

  const clsLatest = cls.chain[cls.chain.length - 1];
  const transaction = { type: 'student_create', name, rollNo, meta, parent_class_block_hash: clsLatest.hash };
  const timestamp = nowISO();
  const prev_hash = clsLatest.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: 0, timestamp, transaction, prev_hash, nonce, hash };

  const doc = new StudentModel({ studentId, name, rollNo, departmentId: cls.departmentId, classId, chain: [block] });
  await doc.save();
  res.json({ ok: true, student: doc });
};

exports.getStudent = async (req, res) => {
  const { studentId } = req.params;
  const doc = await StudentModel.findOne({ studentId });
  if (!doc) return res.status(404).json({ error: 'student not found' });
  const latest = doc.chain[doc.chain.length - 1];
  res.json({ studentId: doc.studentId, name: doc.name, rollNo: doc.rollNo, latestTransaction: latest.transaction, chainLength: doc.chain.length, chain: doc.chain });
};

exports.updateStudent = async (req, res) => {
  const { studentId } = req.params;
  const { updatedFields } = req.body;
  const doc = await StudentModel.findOne({ studentId });
  if (!doc) return res.status(404).json({ error: 'student not found' });
  const prev = doc.chain[doc.chain.length - 1];
  const transaction = { type: 'student_update', updatedFields };
  const timestamp = nowISO();
  const prev_hash = prev.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: doc.chain.length, timestamp, transaction, prev_hash, nonce, hash };
  doc.chain.push(block);
  if (updatedFields && updatedFields.name) doc.name = updatedFields.name;
  if (updatedFields && updatedFields.rollNo) doc.rollNo = updatedFields.rollNo;
  await doc.save();
  res.json({ ok: true, block });
};

exports.deleteStudent = async (req, res) => {
  const { studentId } = req.params;
  const doc = await StudentModel.findOne({ studentId });
  if (!doc) return res.status(404).json({ error: 'student not found' });
  const prev = doc.chain[doc.chain.length - 1];
  const transaction = { type: 'student_status', status: 'deleted' };
  const timestamp = nowISO();
  const prev_hash = prev.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
  const block = { index: doc.chain.length, timestamp, transaction, prev_hash, nonce, hash };
  doc.chain.push(block);
  await doc.save();
  res.json({ ok: true, block });
};

exports.listStudentsByClass = async (req, res) => {
  const { classId } = req.params;
  const students = await StudentModel.find({ classId });
  const result = students.map(s => {
    const latest = s.chain[s.chain.length - 1];
    return { 
      studentId: s.studentId, 
      name: s.name, 
      rollNo: s.rollNo, 
      classId: s.classId, 
      departmentId: s.departmentId,
      latestTransaction: latest.transaction, 
      latestHash: latest.hash, 
      chainLength: s.chain.length 
    };
  });
  res.json(result);
};

exports.searchStudents = async (req, res) => {
  let { query } = req.query;
  let students;
  // If no query provided, return all students
  if (!query || query.trim() === '') {
    students = await StudentModel.find({});
  } else {
    // Search by name or rollNo (case-insensitive)
    students = await StudentModel.find({
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { rollNo: { $regex: query, $options: 'i' } }
      ]
    });
  }
  
  const result = students.map(s => {
    const latest = s.chain[s.chain.length - 1];
    return { 
      studentId: s.studentId, 
      name: s.name, 
      rollNo: s.rollNo, 
      classId: s.classId, 
      departmentId: s.departmentId,
      latestTransaction: latest.transaction, 
      latestHash: latest.hash, 
      chainLength: s.chain.length 
    };
  });
  res.json(result);
};

// List all students
exports.listAllStudents = async (req, res) => {
  const students = await StudentModel.find({});
  const result = students.map(s => {
    const latest = s.chain[s.chain.length - 1];
    return {
      studentId: s.studentId,
      name: s.name,
      rollNo: s.rollNo,
      classId: s.classId,
      departmentId: s.departmentId,
      latestTransaction: latest.transaction,
      latestHash: latest.hash,
      chainLength: s.chain.length
    };
  });
  res.json(result);
};
