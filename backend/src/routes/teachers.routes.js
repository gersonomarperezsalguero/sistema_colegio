const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/teachers.controller');

const router = Router();

// Listar docentes
router.get('/teachers', ctrl.list);

// Formulario nuevo docente
router.get('/teachers/new', ctrl.newForm);

// Crear docente
router.post(
  '/teachers',
  [
    body('nombre').notEmpty().withMessage('Nombre requerido'),
    body('email').isEmail().withMessage('Correo válido requerido')
  ],
  ctrl.create
);

// Listar cursos
router.get('/courses', ctrl.listCourses);

// Formulario nuevo curso
router.get('/courses/new', ctrl.newCourseForm);

// Crear curso
router.post(
  '/courses',
  [
    body('nombre').notEmpty().withMessage('Nombre requerido'),
    body('grado').notEmpty().withMessage('Grado requerido'),
    body('seccion').notEmpty().withMessage('Sección requerida').isLength({ max: 1 }),
    body('teacher_id').isInt().withMessage('Debe seleccionar un docente')
  ],
  ctrl.createCourse
);

module.exports = router;