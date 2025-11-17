const StudentModel = require('../models/StudentChain.model');
const ClassModel = require('../models/ClassChain.model');
const DepartmentModel = require('../models/DepartmentChain.model');
const { mineBlock } = require('../blockchain/utils');

const POW_PREFIX = process.env.POW_PREFIX || '0000';
function nowISO() { return new Date().toISOString(); }

exports.markAttendance = async (req, res) => {
  const { studentId } = req.params;
  const { status } = req.body; // 'Present' | 'Absent' | 'Leave'
  if (!['Present', 'Absent', 'Leave'].includes(status)) return res.status(400).json({ error: 'invalid status' });
  const student = await StudentModel.findOne({ studentId });
  if (!student) return res.status(404).json({ error: 'student not found' });

  const prev = student.chain[student.chain.length - 1];
  const transaction = {
    type: 'attendance',
    studentId: student.studentId,
    name: student.name,
    rollNo: student.rollNo,
    departmentId: student.departmentId,
    classId: student.classId,
    status
  };
  const timestamp = nowISO();
  const prev_hash = prev.hash;
  const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);

  const block = { index: student.chain.length, timestamp, transaction, prev_hash, nonce, hash };
  student.chain.push(block);
  await student.save();

  res.json({ ok: true, block });
};

// Get complete attendance history for a student
exports.getStudentAttendanceHistory = async (req, res) => {
  const { studentId } = req.params;
  const student = await StudentModel.findOne({ studentId });
  if (!student) return res.status(404).json({ error: 'student not found' });
  
  // Filter only attendance blocks from the chain
  const attendanceBlocks = student.chain.filter(block => block.transaction.type === 'attendance');
  
  res.json({
    studentId: student.studentId,
    name: student.name,
    rollNo: student.rollNo,
    departmentId: student.departmentId,
    classId: student.classId,
    totalAttendanceRecords: attendanceBlocks.length,
    attendanceHistory: attendanceBlocks
  });
};

// Get attendance for a specific date for a student
exports.getStudentAttendanceByDate = async (req, res) => {
  const { studentId } = req.params;
  const { date } = req.query; // format: YYYY-MM-DD
  
  if (!date) return res.status(400).json({ error: 'date query parameter required (YYYY-MM-DD)' });
  
  const student = await StudentModel.findOne({ studentId });
  if (!student) return res.status(404).json({ error: 'student not found' });
  
  // Filter attendance blocks for the specific date
  const attendanceBlocks = student.chain.filter(block => {
    if (block.transaction.type !== 'attendance') return false;
    const blockDate = block.timestamp.split('T')[0]; // Extract YYYY-MM-DD
    return blockDate === date;
  });
  
  res.json({
    studentId: student.studentId,
    name: student.name,
    date,
    attendanceRecords: attendanceBlocks
  });
};

// Get attendance for all students in a class for a specific date
exports.getClassAttendanceByDate = async (req, res) => {
  const { classId } = req.params;
  const { date } = req.query; // format: YYYY-MM-DD
  
  if (!date) return res.status(400).json({ error: 'date query parameter required (YYYY-MM-DD)' });
  
  const cls = await ClassModel.findOne({ classId });
  if (!cls) return res.status(404).json({ error: 'class not found' });
  
  const students = await StudentModel.find({ classId });
  const attendanceData = [];
  
  for (const student of students) {
    const attendanceBlocks = student.chain.filter(block => {
      if (block.transaction.type !== 'attendance') return false;
      const blockDate = block.timestamp.split('T')[0];
      return blockDate === date;
    });
    
    if (attendanceBlocks.length > 0) {
      attendanceData.push({
        studentId: student.studentId,
        name: student.name,
        rollNo: student.rollNo,
        records: attendanceBlocks
      });
    }
  }
  
  res.json({
    classId,
    date,
    totalStudentsWithAttendance: attendanceData.length,
    attendanceData
  });
};

// Get attendance for today for all students in a class
exports.getClassAttendanceToday = async (req, res) => {
  const { classId } = req.params;
  
  const cls = await ClassModel.findOne({ classId });
  if (!cls) return res.status(404).json({ error: 'class not found' });
  
  const today = new Date().toISOString().split('T')[0];
  
  const students = await StudentModel.find({ classId });
  const attendanceData = [];
  
  for (const student of students) {
    const attendanceBlocks = student.chain.filter(block => {
      if (block.transaction.type !== 'attendance') return false;
      const blockDate = block.timestamp.split('T')[0];
      return blockDate === today;
    });
    
    if (attendanceBlocks.length > 0) {
      attendanceData.push({
        studentId: student.studentId,
        name: student.name,
        rollNo: student.rollNo,
        status: attendanceBlocks[attendanceBlocks.length - 1].transaction.status
      });
    }
  }
  
  res.json({
    classId,
    date: today,
    totalMarked: attendanceData.length,
    attendanceData
  });
};

// Get attendance for all students in a department for a specific date
exports.getDepartmentAttendanceByDate = async (req, res) => {
  const { departmentId } = req.params;
  const { date } = req.query; // format: YYYY-MM-DD
  
  if (!date) return res.status(400).json({ error: 'date query parameter required (YYYY-MM-DD)' });
  
  const dept = await DepartmentModel.findOne({ departmentId });
  if (!dept) return res.status(404).json({ error: 'department not found' });
  
  const classes = await ClassModel.find({ departmentId });
  const attendanceData = [];
  
  for (const cls of classes) {
    const students = await StudentModel.find({ classId: cls.classId });
    const classAttendance = [];
    
    for (const student of students) {
      const attendanceBlocks = student.chain.filter(block => {
        if (block.transaction.type !== 'attendance') return false;
        const blockDate = block.timestamp.split('T')[0];
        return blockDate === date;
      });
      
      if (attendanceBlocks.length > 0) {
        classAttendance.push({
          studentId: student.studentId,
          name: student.name,
          rollNo: student.rollNo,
          status: attendanceBlocks[attendanceBlocks.length - 1].transaction.status
        });
      }
    }
    
    attendanceData.push({
      classId: cls.classId,
      className: cls.name,
      totalMarked: classAttendance.length,
      students: classAttendance
    });
  }
  
  res.json({
    departmentId,
    date,
    totalClasses: classes.length,
    classesAttendance: attendanceData
  });
};

// Get attendance for all students in a department for today
exports.getDepartmentAttendanceToday = async (req, res) => {
  const { departmentId } = req.params;
  
  const dept = await DepartmentModel.findOne({ departmentId });
  if (!dept) return res.status(404).json({ error: 'department not found' });
  
  const today = new Date().toISOString().split('T')[0];
  
  const classes = await ClassModel.find({ departmentId });
  const attendanceData = [];
  
  for (const cls of classes) {
    const students = await StudentModel.find({ classId: cls.classId });
    const classAttendance = [];
    
    for (const student of students) {
      const attendanceBlocks = student.chain.filter(block => {
        if (block.transaction.type !== 'attendance') return false;
        const blockDate = block.timestamp.split('T')[0];
        return blockDate === today;
      });
      
      if (attendanceBlocks.length > 0) {
        classAttendance.push({
          studentId: student.studentId,
          name: student.name,
          rollNo: student.rollNo,
          status: attendanceBlocks[attendanceBlocks.length - 1].transaction.status
        });
      }
    }
    
    attendanceData.push({
      classId: cls.classId,
      className: cls.name,
      totalMarked: classAttendance.length,
      students: classAttendance
    });
  }
  
  res.json({
    departmentId,
    date: today,
    totalClasses: classes.length,
    classesAttendance: attendanceData
  });
};
