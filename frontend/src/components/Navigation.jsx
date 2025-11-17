import './Navigation.css';

function Navigation({ currentPage, setCurrentPage }) {
  const navItems = [
    { id: 'departments', label: '🏛️ Departments' },
    { id: 'classes', label: '📚 Classes' },
    { id: 'students', label: '👨‍🎓 Students' },
    { id: 'attendance', label: '✅ Attendance' },
    { id: 'validation', label: '🔍 Validation' },
  ];

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <h1>🔗 BAMS - Blockchain Attendance</h1>
      </div>
      <ul className="nav-links">
        {navItems.map(item => (
          <li key={item.id}>
            <button
              className={`nav-link ${currentPage === item.id ? 'active' : ''}`}
              onClick={() => setCurrentPage(item.id)}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export default Navigation;
