import { useState } from 'react';
import { BookingProvider, useBooking } from './contexts/BookingContext';
import Header from './components/Header';
import SlotCard from './components/SlotCard';
import BookingModal from './components/BookingModal';
import Toast from './components/Toast';
import './App.css';

function AppContent() {
  const {
    slots,
    currentDate,
    isConnected,
    isLoading,
    stats,
    lockSlot,
    changeDate,
    setCurrentSlot,
    unlockSlot,
  } = useBooking();

  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleSlotClick = async (slot) => {
    const result = await lockSlot(slot);
    if (result.success) {
      setIsModalOpen(true);
    }
  };

  const handleCloseModal = async () => {
    await unlockSlot();
    setIsModalOpen(false);
    setCurrentSlot(null);
  };

  const formatDate = (date) => {
    const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
    return {
      dateText: `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`,
      weekday: weekdays[date.getDay()]
    };
  };

  const { dateText, weekday } = formatDate(currentDate);

  return (
    <div className="app-container">
      <Header isConnected={isConnected} />

      <main className="main-content">
        {/* 日期选择器 */}
        <div className="date-selector">
          <button className="date-nav-btn" onClick={() => changeDate(-1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="15 18 9 12 15 6"></polyline>
            </svg>
          </button>
          <div className="current-date">
            <span className="date-text">{dateText}</span>
            <span className="date-weekday">{weekday}</span>
          </div>
          <button className="date-nav-btn" onClick={() => changeDate(1)}>
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <polyline points="9 18 15 12 9 6"></polyline>
            </svg>
          </button>
        </div>

        {/* 统计栏 */}
        <div className="stats-bar">
          <div className="stat-item">
            <span className="stat-label">总计</span>
            <span className="stat-value">{stats.total}</span>
          </div>
          <div className="stat-item stat-available">
            <span className="stat-label">可预定</span>
            <span className="stat-value">{stats.available}</span>
          </div>
          <div className="stat-item stat-locked">
            <span className="stat-label">锁定中</span>
            <span className="stat-value">{stats.locked}</span>
          </div>
          <div className="stat-item stat-booked">
            <span className="stat-label">已预定</span>
            <span className="stat-value">{stats.booked}</span>
          </div>
        </div>

        {/* 时间段列表 */}
        {isLoading ? (
          <div className="loading-overlay">
            <div className="loading-spinner"></div>
            <p>加载中...</p>
          </div>
        ) : slots.length === 0 ? (
          <div className="empty-state">
            <svg className="empty-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
              <circle cx="12" cy="12" r="10"/>
              <line x1="12" y1="8" x2="12" y2="12"/>
              <line x1="12" y1="16" x2="12.01" y2="16"/>
            </svg>
            <h3>暂无可用时间段</h3>
            <p>请选择其他日期查看</p>
          </div>
        ) : (
          <div className="slots-container">
            {slots.map(slot => (
              <SlotCard key={slot.id} slot={slot} onClick={handleSlotClick} />
            ))}
          </div>
        )}
      </main>

      {/* 预定模态框 */}
      <BookingModal isOpen={isModalOpen} onClose={handleCloseModal} />

      {/* Toast通知 */}
      <Toast />
    </div>
  );
}

function App() {
  return (
    <BookingProvider>
      <AppContent />
    </BookingProvider>
  );
}

export default App;
