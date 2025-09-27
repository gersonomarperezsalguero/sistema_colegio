const db = require('../db/pool');
const { validationResult } = require('express-validator');

// Listar docentes
exports.list = async (req, res) => {
  try {
    const { rows } = await db.query('SELECT * FROM teachers ORDER BY creado_en DESC');
    res.render('teachers/list', { teachers: rows, message: req.query.msg || null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al listar docentes');
  }
};

// Formulario nuevo docente
exports.newForm = (req, res) => {
  res.render('teachers/form', { form: {}, errors: [], message: null });
};

// Crear docente
exports.create = async (req, res) => {
  const errors = validationResult(req);
  const form = req.body;

  if (!errors.isEmpty()) {
    return res.status(400).render('teachers/form', { form, errors: errors.array(), message: null });
  }

  try {
    await db.query(
      'INSERT INTO teachers (nombre, email) VALUES ($1, $2)',
      [form.nombre.trim(), form.email.trim()]
    );
    return res.redirect('/teachers?msg=Docente creado');
  } catch (err) {
    if (err.code === '23505') { // unique_violation
      return res.status(409).render('teachers/form', {
        form,
        errors: [{ msg: 'El correo ya existe', param: 'email' }],
        message: null
      });
    }
    console.error(err);
    res.status(500).send('Error al crear docente');
  }
};

// Listar cursos
exports.listCourses = async (req, res) => {
  try {
    const { rows } = await db.query(
      `SELECT c.id, c.nombre, c.grado, c.seccion, t.nombre AS docente
       FROM courses c
       LEFT JOIN teachers t ON c.teacher_id = t.id
       ORDER BY c.creado_en DESC`
    );
    res.render('courses/list', { courses: rows, message: req.query.msg || null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al listar cursos');
  }
};

// Formulario nuevo curso
exports.newCourseForm = async (req, res) => {
  try {
    const { rows: teachers } = await db.query('SELECT * FROM teachers ORDER BY nombre ASC');
    res.render('courses/form', { form: {}, errors: [], message: null, teachers });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al mostrar formulario de curso');
  }
};

// Crear curso
exports.createCourse = async (req, res) => {
  const errors = validationResult(req);
  const form = req.body;

  if (!errors.isEmpty()) {
    const { rows: teachers } = await db.query('SELECT * FROM teachers ORDER BY nombre ASC');
    return res.status(400).render('courses/form', { form, errors: errors.array(), message: null, teachers });
  }

  try {
    await db.query(
      'INSERT INTO courses (nombre, grado, seccion, teacher_id) VALUES ($1,$2,$3,$4)',
      [form.nombre.trim(), form.grado.trim(), form.seccion.trim(), form.teacher_id]
    );
    return res.redirect('/courses?msg=Curso creado');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al crear curso');
  }
};  