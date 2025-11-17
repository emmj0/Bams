const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/attendance.controller');

// Mark attendance for a student
router.post('/:studentId', ctrl.markAttendance);

// Get attendance history for a specific student
router.get('/student/:studentId/history', ctrl.getStudentAttendanceHistory);

// Get attendance for a student on a specific date
router.get('/student/:studentId/date', ctrl.getStudentAttendanceByDate);

// Get attendance for a class on a specific date
router.get('/class/:classId/date', ctrl.getClassAttendanceByDate);

// Get attendance for a class today
router.get('/class/:classId/today', ctrl.getClassAttendanceToday);

// Get attendance for a department on a specific date
router.get('/dept/:departmentId/date', ctrl.getDepartmentAttendanceByDate);

// Get attendance for a department today
router.get('/dept/:departmentId/today', ctrl.getDepartmentAttendanceToday);

module.exports = router;
