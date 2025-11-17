import './Alert.css';

function Alert({ type = 'info', message, onClose }) {
  return (
    <div className={`alert alert-${type}`}>
      <span className="alert-message">{message}</span>
      <button className="alert-close" onClick={onClose}>&times;</button>
    </div>
  );
}

export default Alert;
