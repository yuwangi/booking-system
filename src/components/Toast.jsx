import { useBooking } from '../contexts/BookingContext';
import './Toast.css';

const Toast = () => {
  const { toasts } = useBooking();

  return (
    <div className="toast-container">
      {toasts.map(toast => (
        <div key={toast.id} className={`toast ${toast.type}`}>
          <div className="toast-content">
            <div className="toast-title">{toast.title}</div>
            <div className="toast-message">{toast.message}</div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Toast;
