const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/student.controller');

// Create student under a class
router.post('/class/:classId/create', ctrl.createStudent);     
// List all students
router.get('/', ctrl.listAllStudents);
router.get('/search', ctrl.searchStudents);                    // Search students by name or rollNo
router.get('/class/:classId', ctrl.listStudentsByClass);       // List all students in class
router.get('/:studentId', ctrl.getStudent);                    // Get student chain
router.put('/:studentId', ctrl.updateStudent);                 // Update student
router.delete('/:studentId', ctrl.deleteStudent);              // Soft-delete student

module.exports = router;
