import './SlotCard.css';

const SlotCard = ({ slot, onClick }) => {
  const statusText = {
    available: '可预定',
    locked: '锁定中',
    booked: '已预定',
    pending: '处理中'
  };

  const isClickable = slot.status === 'available';

  return (
    <div 
      className={`slot-card ${slot.status}`}
      onClick={isClickable ? () => onClick(slot) : undefined}
      style={{ cursor: isClickable ? 'pointer' : 'not-allowed' }}
    >
      <div className="slot-header">
        <div className="slot-time">{slot.title}</div>
        <span className={`slot-badge ${slot.status}`}>
          {statusText[slot.status]}
        </span>
      </div>
      
      <div className="slot-info">
        <div className="slot-info-row">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
            <polyline points="9 22 9 12 15 12 15 22"/>
          </svg>
          <span>{slot.metadata.room}</span>
        </div>
        <div className="slot-info-row">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
            <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/>
            <circle cx="9" cy="7" r="4"/>
            <path d="M23 21v-2a4 4 0 0 0-3-3.87"/>
            <path d="M16 3.13a4 4 0 0 1 0 7.75"/>
          </svg>
          <span>容量: {slot.metadata.capacity}人</span>
        </div>
      </div>
      
      {slot.status === 'booked' && (
        <div className="slot-footer">
          <div className="booked-by">
            预定人: <strong>{slot.bookedByName}</strong>
          </div>
        </div>
      )}
    </div>
  );
};

export default SlotCard;
