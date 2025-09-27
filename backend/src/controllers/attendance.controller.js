const db = require('../db/pool');
const { validationResult } = require('express-validator');

// Paso 1: seleccionar curso y fecha
exports.selectCourseDate = async (req, res) => {
  try {
    const { rows: courses } = await db.query('SELECT id, nombre, grado, seccion FROM courses ORDER BY grado, seccion');
    res.render('attendance/select', { courses, errors: [], message: null });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al cargar cursos');
  }
};

// Paso 2: listar estudiantes del curso
exports.listStudents = async (req, res) => {
  const { course_id, fecha } = req.body;
  try {
    // curso
    const { rows: courseRows } = await db.query('SELECT * FROM courses WHERE id=$1', [course_id]);
    if (courseRows.length === 0) return res.send('Curso no encontrado');
    const course = courseRows[0];

    // estudiantes inscritos (para simplificar, traemos todos de students, después puedes vincular formalmente)
    const { rows: students } = await db.query('SELECT * FROM students ORDER BY nombre ASC');

    res.render('attendance/list', { course, fecha, students });
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al listar estudiantes');
  }
};

// Paso 3: guardar asistencia
exports.save = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).send('Datos inválidos');

  const { course_id, fecha, asistencias } = req.body;

  try {
    // asistencias es un array [{ student_id, estado, justificacion }]
    for (let a of asistencias) {
      await db.query(
        `INSERT INTO attendance (course_id, student_id, fecha, estado, justificacion)
         VALUES ($1,$2,$3,$4,$5)
         ON CONFLICT (course_id, student_id, fecha)
         DO UPDATE SET estado = EXCLUDED.estado, justificacion = EXCLUDED.justificacion`,
        [course_id, a.student_id, fecha, a.estado, a.justificacion || null]
      );
    }
    res.redirect(`/attendance?msg=Guardado`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al guardar asistencia');
  }
};