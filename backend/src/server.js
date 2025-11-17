require('dotenv').config();
const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const connectDB = require('./config/db');

const deptRoutes = require('../routes/department.routes');
const classRoutes = require('../routes/class.routes');
const studentRoutes = require('../routes/student.routes');
const attendanceRoutes = require('../routes/attendance.routes');
const validateRoutes = require('../routes/validate.routes');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/bams_db';
const PORT = process.env.PORT || 4000;

connectDB(MONGO_URI);

const app = express();
app.use(cors());
app.use(bodyParser.json({ limit: '5mb' }));

app.use('/api/departments', deptRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/validate', validateRoutes);

app.get('/', (req, res) => res.send('BAMS backend running'));

app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
