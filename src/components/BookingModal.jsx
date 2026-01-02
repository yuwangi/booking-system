import { useState, useEffect, useRef } from 'react';
import { useBooking } from '../contexts/BookingContext';
import './BookingModal.css';

const BookingModal = ({ isOpen, onClose }) => {
  const { currentSlot, lockToken, confirmBooking } = useBooking();
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    remarks: ''
  });
  const [countdown, setCountdown] = useState(30);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const timerRef = useRef(null);

  // 倒计时
  useEffect(() => {
    if (isOpen && lockToken) {
      setCountdown(30);
      timerRef.current = setInterval(() => {
        setCountdown(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current);
            onClose();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isOpen, lockToken, onClose]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const result = await confirmBooking(formData);
    
    setIsSubmitting(false);
    
    if (result.success) {
      setFormData({ name: '', phone: '', remarks: '' });
      onClose();
    }
  };

  const handleClose = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }
    setFormData({ name: '', phone: '', remarks: '' });
    onClose();
  };

  if (!isOpen || !currentSlot) return null;

  return (
    <div className={`modal-overlay ${isOpen ? 'active' : ''}`} onClick={handleClose}>
      <div className="modal-container" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2>确认预定</h2>
          <button className="modal-close" onClick={handleClose}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <line x1="18" y1="6" x2="6" y2="18"/>
              <line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>

        <div className="modal-body">
          <div className="booking-info">
            <div className="info-row">
              <span className="info-label">时间段</span>
              <span className="info-value">{currentSlot.title}</span>
            </div>
            <div className="info-row">
              <span className="info-label">房间</span>
              <span className="info-value">{currentSlot.metadata.room}</span>
            </div>
            <div className="info-row">
              <span className="info-label">容量</span>
              <span className="info-value">{currentSlot.metadata.capacity}人</span>
            </div>
          </div>

          <form className="booking-form" onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="userName">姓名 *</label>
              <input
                type="text"
                id="userName"
                required
                placeholder="请输入您的姓名"
                value={formData.name}
                onChange={e => setFormData({ ...formData, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="userPhone">联系电话 *</label>
              <input
                type="tel"
                id="userPhone"
                required
                placeholder="138****8000"
                pattern="[0-9]{11}"
                value={formData.phone}
                onChange={e => setFormData({ ...formData, phone: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label htmlFor="userRemarks">备注</label>
              <textarea
                id="userRemarks"
                rows="3"
                placeholder="如需特殊设备或其他要求，请在此说明"
                value={formData.remarks}
                onChange={e => setFormData({ ...formData, remarks: e.target.value })}
              />
            </div>

            <div className="lock-timer">
              <svg className="timer-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="12" cy="12" r="10"/>
                <polyline points="12 6 12 12 16 14"/>
              </svg>
              <span>锁定剩余时间: <strong>{countdown}</strong> 秒</span>
            </div>

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={handleClose}>
                取消
              </button>
              <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
                <svg className="btn-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
                {isSubmitting ? '预定中...' : '确认预定'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default BookingModal;
