const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/department.controller');

router.post('/', ctrl.createDepartment);             // Create department
router.get('/', ctrl.listDepartments);              // List all departments
router.get('/:id/chain', ctrl.getChain);            // Get full department chain
router.get('/:id/classes', ctrl.getClassesByDepartment); // Get all classes in department
router.put('/:id', ctrl.updateDepartment);          // Update department (append block)
router.delete('/:id', ctrl.deleteDepartment);       // Soft-delete department (append block)

module.exports = router;
