require('dotenv').config();
const connectDB = require('../config/db');
const DepartmentModel = require('../models/DepartmentChain.model');
const ClassModel = require('../models/ClassChain.model');
const StudentModel = require('../models/StudentChain.model');
const { mineBlock } = require('../blockchain/utils');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bams_db';
const POW_PREFIX = process.env.POW_PREFIX || '0000';
const nowISO = () => new Date().toISOString();

async function seed() {
  await connectDB(MONGO_URI);

  // Clear previous (optional)
  await DepartmentModel.deleteMany({});
  await ClassModel.deleteMany({});
  await StudentModel.deleteMany({});

  const departments = [
    { departmentId: 'dept-computing', name: 'School of Computing' },
    { departmentId: 'dept-software', name: 'School of Software Engineering' }
  ];

  for (const dept of departments) {
    const transaction = { type: 'department_create', name: dept.name };
    const timestamp = nowISO();
    const prev_hash = '0';
    const { nonce, hash } = await mineBlock({ timestamp, transaction, prev_hash }, POW_PREFIX);
    const block = { index: 0, timestamp, transaction, prev_hash, nonce, hash };
    const doc = new DepartmentModel({ departmentId: dept.departmentId, name: dept.name, chain: [block] });
    await doc.save();
    console.log('Created dept', dept.departmentId);

    // create 5 classes
    for (let ci = 1; ci <= 5; ci++) {
      const classId = `${dept.departmentId}-cls-${ci}`;
      const className = `Class ${ci}`;
      const clsTransaction = { type: 'class_create', name: className, parent_dept_block_hash: block.hash };
      const cTimestamp = nowISO();
      const cPrevHash = block.hash;
      const { nonce: cNonce, hash: cHash } = await mineBlock({ timestamp: cTimestamp, transaction: clsTransaction, prev_hash: cPrevHash }, POW_PREFIX);
      const cBlock = { index: 0, timestamp: cTimestamp, transaction: clsTransaction, prev_hash: cPrevHash, nonce: cNonce, hash: cHash };
      const clsDoc = new ClassModel({ classId, name: className, departmentId: dept.departmentId, chain: [cBlock] });
      await clsDoc.save();
      console.log('  Created class', classId);

      // create 35 students
      for (let si = 1; si <= 35; si++) {
        const studentId = `${classId}-stu-${si}`;
        // roll number example 22f-3650 - we generate unique-ish roll
        const rollNo = `22f-${(1000 + si).toString().slice(-4)}`;
        const studentName = `Student ${si}`;
        const sTransaction = { type: 'student_create', name: studentName, rollNo, parent_class_block_hash: cBlock.hash };
        const sTimestamp = nowISO();
        const sPrevHash = cBlock.hash;
        const { nonce: sNonce, hash: sHash } = await mineBlock({ timestamp: sTimestamp, transaction: sTransaction, prev_hash: sPrevHash }, POW_PREFIX);
        const sBlock = { index: 0, timestamp: sTimestamp, transaction: sTransaction, prev_hash: sPrevHash, nonce: sNonce, hash: sHash };
        const sDoc = new StudentModel({ studentId, name: studentName, rollNo, departmentId: dept.departmentId, classId, chain: [sBlock] });
        await sDoc.save();
      }
      console.log('    Created 35 students for', classId);
    }
  }

  console.log('Seeding complete');
  process.exit(0);
}

seed().catch(err => { console.error(err); process.exit(1); });
