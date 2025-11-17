const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/class.controller');

// Create class under a department
router.post('/dept/:departmentId/create', ctrl.createClass);
// List all classes
router.get('/', ctrl.listAllClasses);
router.get('/search', ctrl.searchClasses);                     // Search classes by name
router.get('/dept/:departmentId', ctrl.listClassesByDepartment); // List all classes in department
router.get('/:classId', ctrl.getClass);                        // Get class chain
router.put('/:classId', ctrl.updateClass);                     // Update class
router.delete('/:classId', ctrl.deleteClass);                  // Soft-delete class

module.exports = router;
