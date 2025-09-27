const { Router } = require('express');
const { body } = require('express-validator');
const ctrl = require('../controllers/students.controller');

const router = Router();

router.get('/students', ctrl.list);
router.get('/students/new', ctrl.newForm);

router.post(
  '/students',
  [
    body('codigo').notEmpty().withMessage('Código requerido'),
    body('nombre').notEmpty().withMessage('Nombre requerido'),
    body('grado').notEmpty().withMessage('Grado requerido'),
    body('seccion').notEmpty().withMessage('Sección requerida').isLength({ max: 1 }),
    body('email_padre').optional({ checkFalsy: true }).isEmail().withMessage('Correo inválido')
  ],
  ctrl.create
);

module.exports = router;