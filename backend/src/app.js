const express = require('express');
const path = require('path');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const cors = require('cors');
const expressLayouts = require('express-ejs-layouts');
const attendanceRouter = require('./routes/attendance.routes');
const studentsRouter = require('./routes/students.routes');
const gradesRouter = require('./routes/grades.routes');

const app = express();

// Configuración vistas
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(expressLayouts);
app.set('layout', 'layout');

// Middlewares
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(cookieParser());
app.use(cors());
app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));

// Rutas
app.get('/', (req, res) => res.send('<h1>Sistema Colegio en marcha 🚀</h1>'));
app.use(studentsRouter);

// Rutas docentes, cursos y asistencia
const teachersRouter = require('./routes/teachers.routes');
app.use(teachersRouter);
app.use(attendanceRouter);
app.use(gradesRouter);

// 404
app.use((req, res) => res.status(404).send('Página no encontrada'));

module.exports = app;