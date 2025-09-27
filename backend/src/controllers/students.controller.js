const db = require('../db/pool');
const { validationResult } = require('express-validator');

// GET /students
exports.list = async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM students ORDER BY creado_en DESC');
    res.render('students/list', { students: rows, message: req.query.msg || null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al listar estudiantes');
  }
};

// GET /students/new
exports.newForm = (req, res) => {
  res.render('students/form', { form: {}, errors: [], message: null });
};

// POST /students
exports.create = async (req, res) => {
  const errors = validationResult(req);
  const form = req.body;

  if (!errors.isEmpty()) {
    return res.status(400).render('students/form', {
      form,
      errors: errors.array(),
      message: null
    });
  }

  const { codigo, nombre, grado, seccion, email_padre } = form;

  try {
    await db.query(
      'INSERT INTO students (codigo, nombre, grado, seccion, email_padre) VALUES ($1,$2,$3,$4,$5)',
      [codigo.trim(), nombre.trim(), grado.trim(), seccion.trim(), email_padre?.trim() || null]
    );
    return res.redirect('/students?msg=Creado');
  } catch (err) {
    if (err.code === '23505') { // unique_violation
      return res.status(409).render('students/form', {
        form,
        errors: [{ msg: 'El código ya existe', param: 'codigo' }],
        message: null
      });
    }
    console.error(err);
    return res.status(500).render('students/form', {
      form,
      errors: [],
      message: 'Error inesperado'
    });
  }
};
