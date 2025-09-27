-- database/init.sql
-- Tabla de estudiantes
CREATE TABLE IF NOT EXISTS students (
  id SERIAL PRIMARY KEY,
  codigo VARCHAR(20) UNIQUE NOT NULL,
  nombre VARCHAR(120) NOT NULL,
  grado  VARCHAR(20) NOT NULL,
  seccion VARCHAR(1) NOT NULL,
  email_padre VARCHAR(120),
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Tabla de docentes (la usaremos después)
CREATE TABLE IF NOT EXISTS teachers (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(120) UNIQUE NOT NULL,
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Tabla de cursos (la usaremos después)
CREATE TABLE IF NOT EXISTS courses (
  id SERIAL PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  grado VARCHAR(20) NOT NULL,
  seccion VARCHAR(1) NOT NULL,
  teacher_id INT REFERENCES teachers(id) ON DELETE SET NULL,
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Tabla de asistencia
CREATE TABLE IF NOT EXISTS attendance (
  id SERIAL PRIMARY KEY,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  fecha DATE NOT NULL,
  estado VARCHAR(20) NOT NULL CHECK (estado IN ('Presente','Ausente','Tarde','Justificado')),
  justificacion TEXT,
  creado_en TIMESTAMP DEFAULT NOW(),
  UNIQUE (course_id, student_id, fecha) -- evita duplicados por día
);

-- Evaluaciones (ej. Examen, Tarea, Proyecto) por curso y bimestre
CREATE TABLE IF NOT EXISTS assessments (
  id SERIAL PRIMARY KEY,
  course_id INT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
  nombre VARCHAR(100) NOT NULL,
  peso NUMERIC(5,2) NOT NULL CHECK (peso > 0), -- porcentaje
  bimestre INT NOT NULL CHECK (bimestre BETWEEN 1 AND 4),
  creado_en TIMESTAMP DEFAULT NOW()
);

-- Notas de estudiantes
CREATE TABLE IF NOT EXISTS grades (
  id SERIAL PRIMARY KEY,
  assessment_id INT NOT NULL REFERENCES assessments(id) ON DELETE CASCADE,
  student_id INT NOT NULL REFERENCES students(id) ON DELETE CASCADE,
  nota NUMERIC(5,2) NOT NULL CHECK (nota BETWEEN 0 AND 100),
  comentario TEXT,
  creado_en TIMESTAMP DEFAULT NOW(),
  UNIQUE (assessment_id, student_id)
);
