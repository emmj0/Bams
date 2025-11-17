import { useState, useEffect } from 'react';
import Alert from '../components/Alert';
import LoadingSpinner from '../components/LoadingSpinner';
import './ValidationPage.css';

function ValidationPage({ apiUrl }) {
  const [validation, setValidation] = useState(null);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [expandedDept, setExpandedDept] = useState(null);
  const [expandedClass, setExpandedClass] = useState(null);

  const handleValidate = async () => {
    setLoading(true);
    try {
      const response = await fetch(`${apiUrl}/validate`);
      if (!response.ok) throw new Error('Failed to validate');
      const data = await response.json();
      setValidation(data);
      setAlert({ type: 'success', message: 'Validation completed' });
    } catch (error) {
      setAlert({ type: 'error', message: error.message });
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (valid) => valid ? '✅' : '❌';

  const toggleDept = (deptId) => {
    setExpandedDept(expandedDept === deptId ? null : deptId);
  };

  const toggleClass = (classId) => {
    setExpandedClass(expandedClass === classId ? null : classId);
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="page-container">
      <div className="page-header">
        <h2>🔍 Blockchain Validation</h2>
        <button className="btn btn-primary" onClick={handleValidate} disabled={loading}>
          {loading ? 'Validating...' : 'Validate All Chains'}
        </button>
      </div>

      {alert && (
        <Alert 
          type={alert.type} 
          message={alert.message}
          onClose={() => setAlert(null)}
        />
      )}

      {validation && (
        <div className="validation-container">
          <div className="summary">
            <h3>Summary</h3>
            <p>Total Departments: {validation.departments.length}</p>
            <p>Valid Departments: {validation.departments.filter(d => d.valid).length}</p>
          </div>

          {validation.departments.map(dept => (
            <div key={dept.departmentId} className="dept-card">
              <div 
                className="card-header"
                onClick={() => toggleDept(dept.departmentId)}
              >
                <span className="toggle">
                  {expandedDept === dept.departmentId ? '▼' : '▶'}
                </span>
                <span>{getStatusIcon(dept.valid)} Department: {dept.departmentId}</span>
              </div>

              {expandedDept === dept.departmentId && (
                <div className="card-content">
                  <div className="info">
                    <p><strong>Valid:</strong> {dept.valid ? 'Yes' : 'No'}</p>
                    {dept.errors.length > 0 && (
                      <div className="errors">
                        <strong>Errors:</strong>
                        <ul>
                          {dept.errors.map((err, idx) => (
                            <li key={idx}>{err.reason} (Block {err.index})</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  <div className="classes-section">
                    <h4>Classes ({dept.classes.length})</h4>
                    {dept.classes.map(cls => (
                      <div key={cls.classId} className="class-card">
                        <div 
                          className="card-header"
                          onClick={() => toggleClass(cls.classId)}
                        >
                          <span className="toggle">
                            {expandedClass === cls.classId ? '▼' : '▶'}
                          </span>
                          <span>{getStatusIcon(cls.valid)} Class: {cls.classId}</span>
                        </div>

                        {expandedClass === cls.classId && (
                          <div className="card-content">
                            <div className="info">
                              <p><strong>Valid:</strong> {cls.valid ? 'Yes' : 'No'}</p>
                              <p><strong>Genesis matches parent:</strong> {cls.genesis_prev_matches_department ? 'Yes' : 'No'}</p>
                              {cls.errors.length > 0 && (
                                <div className="errors">
                                  <strong>Errors:</strong>
                                  <ul>
                                    {cls.errors.map((err, idx) => (
                                      <li key={idx}>{err.reason} (Block {err.index})</li>
                                    ))}
                                  </ul>
                                </div>
                              )}
                            </div>

                            <div className="students-section">
                              <h5>Students ({cls.students.length})</h5>
                              {cls.students.map(student => (
                                <div key={student.studentId} className="student-card">
                                  <p>
                                    <span>{getStatusIcon(student.valid)}</span>
                                    <span className="student-id">{student.studentId}</span>
                                  </p>
                                  <small>
                                    Genesis matches parent: {student.genesis_prev_matches_class ? 'Yes' : 'No'}
                                  </small>
                                  {student.errors.length > 0 && (
                                    <div className="errors">
                                      <ul>
                                        {student.errors.map((err, idx) => (
                                          <li key={idx}>{err.reason}</li>
                                        ))}
                                      </ul>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {!validation && (
        <div className="empty-state">
          <p>Click "Validate All Chains" to validate the blockchain structure</p>
        </div>
      )}
    </div>
  );
}

export default ValidationPage;
