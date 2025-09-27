const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/attendance.controller');

const router = Router();

// Selección de curso y fecha
router.get('/attendance', ctrl.selectCourseDate);

// Mostrar lista de estudiantes para marcar asistencia
router.post('/attendance/list', ctrl.listStudents);

// Guardar asistencia en bloque
router.post(
  '/attendance/save',
  [
    body('course_id').isInt(),
    body('fecha').notEmpty()
  ],
  ctrl.save
);

module.exports = router;