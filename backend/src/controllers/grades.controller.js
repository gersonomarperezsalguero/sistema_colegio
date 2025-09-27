const db = require('../db/pool');
const { validationResult } = require('express-validator');
const PDFDocument = require('pdfkit');

// Seleccionar curso
exports.selectCourse = async (req, res) => {
  const { rows: courses } = await db.query('SELECT * FROM courses ORDER BY grado,seccion');
  res.render('grades/selectCourse', { courses });
};

// Crear evaluación
exports.createAssessment = async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).send('Datos inválidos');

  const { course_id, nombre, peso, bimestre } = req.body;
  await db.query(
    'INSERT INTO assessments (course_id, nombre, peso, bimestre) VALUES ($1,$2,$3,$4)',
    [course_id, nombre.trim(), peso, bimestre]
  );
  res.redirect(`/grades/${course_id}/${bimestre}`);
};

// Listar estudiantes de un curso en un bimestre
exports.listStudents = async (req, res) => {
  const { course_id, bimestre } = req.params;

  const { rows: course } = await db.query('SELECT * FROM courses WHERE id=$1', [course_id]);
  const { rows: students } = await db.query('SELECT * FROM students ORDER BY nombre');
  const { rows: assessments } = await db.query(
    'SELECT * FROM assessments WHERE course_id=$1 AND bimestre=$2 ORDER BY id',
    [course_id, bimestre]
  );

  // notas existentes
  const { rows: grades } = await db.query(
    'SELECT * FROM grades WHERE assessment_id IN (SELECT id FROM assessments WHERE course_id=$1 AND bimestre=$2)',
    [course_id, bimestre]
  );

  res.render('grades/list', { course: course[0], bimestre, students, assessments, grades });
};

// Guardar notas
exports.saveGrades = async (req, res) => {
  const { course_id, bimestre, notas } = req.body;

  try {
    for (let n of notas) {
      await db.query(
        `INSERT INTO grades (assessment_id, student_id, nota, comentario)
         VALUES ($1,$2,$3,$4)
         ON CONFLICT (assessment_id, student_id)
         DO UPDATE SET nota = EXCLUDED.nota, comentario = EXCLUDED.comentario`,
        [n.assessment_id, n.student_id, n.nota, n.comentario || null]
      );
    }
    res.redirect(`/grades/${course_id}/${bimestre}`);
  } catch (err) {
    console.error(err);
    res.status(500).send('Error al guardar calificaciones');
  }
};

// Generar boleta PDF
exports.reportCardPDF = async (req, res) => {
  const { student_id, bimestre } = req.params;

  const { rows: studentRows } = await db.query('SELECT * FROM students WHERE id=$1', [student_id]);
  if (studentRows.length === 0) return res.status(404).send('Estudiante no encontrado');
  const student = studentRows[0];

  const { rows: notas } = await db.query(
    `SELECT a.nombre AS evaluacion, a.peso, g.nota, c.nombre AS curso
     FROM grades g
     JOIN assessments a ON g.assessment_id=a.id
     JOIN courses c ON a.course_id=c.id
     WHERE g.student_id=$1 AND a.bimestre=$2
     ORDER BY c.nombre,a.id`,
    [student_id, bimestre]
  );

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="boleta_${student.nombre}_b${bimestre}.pdf"`);

  const doc = new PDFDocument();
  doc.pipe(res);

  doc.fontSize(18).text('Colegio Futuro Brillante', { align: 'center' });
  doc.fontSize(14).text(`Boleta de Calificaciones - Bimestre ${bimestre}`, { align: 'center' });
  doc.moveDown();
  doc.fontSize(12).text(`Estudiante: ${student.nombre}`);
  doc.text(`Grado: ${student.grado}  Sección: ${student.seccion}`);
  doc.moveDown();

  let total = 0, acumulado = 0;

  notas.forEach(n => {
    doc.text(`${n.curso} - ${n.evaluacion}: ${n.nota} (peso ${n.peso}%)`);
    acumulado += (n.nota * n.peso) / 100;
    total += n.peso;
  });

  if (total > 0) {
    const promedio = (acumulado / total).toFixed(2);
    doc.moveDown();
    doc.fontSize(14).text(`Promedio: ${promedio}`, { align: 'right' });
  }

  doc.end();
};