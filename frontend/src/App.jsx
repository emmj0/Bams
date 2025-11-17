import { useState, useEffect } from 'react';
import './App.css';
import Navigation from './components/Navigation';
import DepartmentPage from './pages/DepartmentPage';
import ClassPage from './pages/ClassPage';
import StudentPage from './pages/StudentPage';
import AttendancePage from './pages/AttendancePage';
import ValidationPage from './pages/ValidationPage';

function App() {
  const [currentPage, setCurrentPage] = useState('departments');
  const [apiUrl] = useState(import.meta.env.VITE_API_URL || 'http://localhost:4000/api');

  useEffect(() => {
    console.log('API URL:', apiUrl);
  }, [apiUrl]);

  const renderPage = () => {
    switch (currentPage) {
      case 'departments':
        return <DepartmentPage apiUrl={apiUrl} />;
      case 'classes':
        return <ClassPage apiUrl={apiUrl} />;
      case 'students':
        return <StudentPage apiUrl={apiUrl} />;
      case 'attendance':
        return <AttendancePage apiUrl={apiUrl} />;
      case 'validation':
        return <ValidationPage apiUrl={apiUrl} />;
      default:
        return <DepartmentPage apiUrl={apiUrl} />;
    }
  };

  return (
    <div className="app">
      <Navigation currentPage={currentPage} setCurrentPage={setCurrentPage} />
      <main className="main-content">
        {renderPage()}
      </main>
    </div>
  );
}

export default App;
