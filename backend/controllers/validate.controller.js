const DepartmentModel = require('../models/DepartmentChain.model');
const ClassModel = require('../models/ClassChain.model');
const StudentModel = require('../models/StudentChain.model');
const DepartmentChain = require('../blockchain/DepartmentChain');
const ClassChain = require('../blockchain/ClassChain');
const StudentChain = require('../blockchain/StudentChain');

const POW_PREFIX = process.env.POW_PREFIX || '0000';

exports.validateAll = async (req, res) => {
  const report = { departments: [] };

  const depts = await DepartmentModel.find({});
  for (const d of depts) {
    const deptChain = new DepartmentChain(d.chain);
    const deptValidation = deptChain.validate(POW_PREFIX);
    const deptReport = { departmentId: d.departmentId, valid: deptValidation.valid, errors: deptValidation.errors, classes: [] };

    // find classes for this department
    const classes = await ClassModel.find({ departmentId: d.departmentId });
    for (const c of classes) {
      // check class genesis prev_hash equals dept latest hash
      const deptLatest = d.chain[d.chain.length - 1];
      const classGenesisPrev = c.chain[0]?.prev_hash || null;
      const classChain = new ClassChain(c.chain);
      const classValidation = classChain.validate(POW_PREFIX);
      const classReport = { classId: c.classId, valid: classValidation.valid, errors: classValidation.errors, genesis_prev_matches_department: classGenesisPrev === deptLatest.hash, students: [] };

      // students under class
      const students = await StudentModel.find({ classId: c.classId });
      for (const s of students) {
        const classLatest = c.chain[c.chain.length - 1];
        const studentGenesisPrev = s.chain[0]?.prev_hash || null;
        const studentChain = new StudentChain(s.chain);
        const studentValidation = studentChain.validate(POW_PREFIX);
        const studentReport = { studentId: s.studentId, valid: studentValidation.valid, errors: studentValidation.errors, genesis_prev_matches_class: studentGenesisPrev === classLatest.hash };
        classReport.students.push(studentReport);
      }

      deptReport.classes.push(classReport);
    }

    report.departments.push(deptReport);
  }

  res.json(report);
};
