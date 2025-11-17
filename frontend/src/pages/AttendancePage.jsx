import { useState, useEffect } from 'react';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import './AttendancePage.css';

function AttendancePage({ apiUrl }) {
  const [view, setView] = useState('mark'); // mark, student, class, dept
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  
  // Mark attendance
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState('');
  const [status, setStatus] = useState('Present');
  
  // Query data
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [studentId, setStudentId] = useState('');
  const [classId, setClassId] = useState('');
  const [departmentId, setDepartmentId] = useState('');
  const [attendanceData, setAttendanceData] = useState(null);
  const [classes, setClasses] = useState([]);
  const [departments, setDepartments] = useState([]);

  useEffect(() => {
    fetchStudents();
    fetchClasses();
    fetchDepartments();
  }, [apiUrl]);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${apiUrl}/students/search?query=`);
      if (response.ok) {
        const data = await response.json();
        setStudents(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
  };

  const fetchClasses = async () => {
    try {
      const response = await fetch(`${apiUrl}/classes/search?query=`);
      if (response.ok) {
        const data = await response.json();
        setClasses(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching classes:', error);
    }
  };

  const fetchDepartments = async () => {
    try {
      const response = await fetch(`${apiUrl}/departments`);
      if (response.ok) {
        const data = await response.json();
        setDepartments(Array.isArray(data) ? data : []);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
    }
  };

  const handleMarkAttendance = async () => {
    if (!selectedStudent) {
      setAlert({ type: 'warning', message: 'Please select a student' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/attendance/${selectedStudent}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (!response.ok) throw new Error('Failed to mark attendance');
      setAlert({ type: 'success', message: `Attendance marked as ${status}` });
      setSelectedStudent('');
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleQueryStudentAttendance = async () => {
    if (!studentId) {
      setAlert({ type: 'warning', message: 'Please enter student ID' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${apiUrl}/attendance/student/${studentId}/date?date=${date}`
      );
      if (!response.ok) throw new Error('Failed to fetch attendance');
      const data = await response.json();
      setAttendanceData(data);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleQueryClassAttendance = async () => {
    if (!classId) {
      setAlert({ type: 'warning', message: 'Please select a class' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${apiUrl}/attendance/class/${classId}/date?date=${date}`
      );
      if (!response.ok) throw new Error('Failed to fetch attendance');
      const data = await response.json();
      setAttendanceData(data);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const handleQueryDepartmentAttendance = async () => {
    if (!departmentId) {
      setAlert({ type: 'warning', message: 'Please select a department' });
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(
        `${apiUrl}/attendance/dept/${departmentId}/date?date=${date}`
      );
      if (!response.ok) throw new Error('Failed to fetch attendance');
      const data = await response.json();
      setAttendanceData(data);
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  if (loading && view !== 'mark') return <LoadingSpinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>✅ Attendance Management</h2>
      </div>

      {alert && (
        <Alert 
          type={alert.type} 
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      <div className="tabs">
        <button 
          className={`tab ${view === 'mark' ? 'active' : ''}`}
          onClick={() => setView('mark')}
        >
          📝 Mark Attendance
        </button>
        <button 
          className={`tab ${view === 'student' ? 'active' : ''}`}
          onClick={() => setView('student')}
        >
          👤 Student Records
        </button>
        <button 
          className={`tab ${view === 'class' ? 'active' : ''}`}
          onClick={() => setView('class')}
        >
          📚 Class Records
        </button>
        <button 
          className={`tab ${view === 'dept' ? 'active' : ''}`}
          onClick={() => setView('dept')}
        >
          🏛️ Department Records
        </button>
      </div>

      <div className="tab-content">
        {view === 'mark' && (
          <div className="section">
            <h3>Mark Attendance</h3>
            <div className="form-group">
              <label>Select Student</label>
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
              >
                <option value="">Select a student</option>
                {students.map(student => (
                  <option key={student.studentId} value={student.studentId}>
                    {student.name} ({student.rollNo})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Status</label>
              <div className="status-buttons">
                {['Present', 'Absent', 'Leave'].map(s => (
                  <button
                    key={s}
                    className={`status-btn ${status === s ? 'active' : ''}`}
                    onClick={() => setStatus(s)}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            <button 
              className="btn btn-primary btn-large"
              onClick={handleMarkAttendance}
            >
              Mark Attendance
            </button>
          </div>
        )}

        {view === 'student' && (
          <div className="section">
            <h3>Student Attendance Records</h3>
            <div className="form-group">
              <label>Student ID</label>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g., stu-22f-3650"
              />
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <button 
              className="btn btn-primary btn-large"
              onClick={handleQueryStudentAttendance}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Query'}
            </button>
          </div>
        )}

        {view === 'class' && (
          <div className="section">
            <h3>Class Attendance Records</h3>
            <div className="form-group">
              <label>Class</label>
              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
              >
                <option value="">Select a class</option>
                {classes.map(cls => (
                  <option key={cls.classId} value={cls.classId}>
                    {cls.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <button 
              className="btn btn-primary btn-large"
              onClick={handleQueryClassAttendance}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Query'}
            </button>
          </div>
        )}

        {view === 'dept' && (
          <div className="section">
            <h3>Department Attendance Records</h3>
            <div className="form-group">
              <label>Department</label>
              <select
                value={departmentId}
                onChange={(e) => setDepartmentId(e.target.value)}
              >
                <option value="">Select a department</option>
                {departments.map(dept => (
                  <option key={dept.departmentId} value={dept.departmentId}>
                    {dept.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label>Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
            <button 
              className="btn btn-primary btn-large"
              onClick={handleQueryDepartmentAttendance}
              disabled={loading}
            >
              {loading ? 'Loading...' : 'Query'}
            </button>
          </div>
        )}
      </div>

      {attendanceData && (
        <div className="results">
          <h3>Results</h3>
          <pre>{JSON.stringify(attendanceData, null, 2)}</pre>
        </div>
      )}
    </div>
  );
}

export default AttendancePage;
