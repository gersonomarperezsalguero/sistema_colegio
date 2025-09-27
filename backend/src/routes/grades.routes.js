const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/grades.controller');

const router = Router();

// Ver evaluaciones de un curso
router.get('/grades', ctrl.selectCourse);

// Crear evaluación
router.post(
  '/grades/assessment',
  [
    body('course_id').isInt(),
    body('nombre').notEmpty(),
    body('peso').isFloat({ min: 1 }),
    body('bimestre').isInt({ min: 1, max: 4 })
  ],
  ctrl.createAssessment
);

// Cargar calificaciones
router.get('/grades/:course_id/:bimestre', ctrl.listStudents);
router.post('/grades/save', ctrl.saveGrades);

// Generar boleta PDF
router.get('/report-card/:student_id/:bimestre', ctrl.reportCardPDF);

module.exports = router;