import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import ICIntegration from '../services/ICIntegration';

const BookingContext = createContext(null);

export const useBooking = () => {
  const context = useContext(BookingContext);
  if (!context) {
    throw new Error('useBooking must be used within BookingProvider');
  }
  return context;
};

export const BookingProvider = ({ children }) => {
  // 状态管理
  const [slots, setSlots] = useState([]);
  const [currentDate, setCurrentDate] = useState(new Date('2026-01-05'));
  const [currentSlot, setCurrentSlot] = useState(null);
  const [lockToken, setLockToken] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [toasts, setToasts] = useState([]);
  
  // IC集成实例
  const icRef = useRef(new ICIntegration());
  const ws = useRef(null);
  
  // Toast通知
  const showToast = useCallback((type, title, message) => {
    const id = Date.now();
    const toast = { id, type, title, message };
    setToasts(prev => [...prev, toast]);
    
    // 3秒后自动移除
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 3000);
  }, []);
  
  // 加载时间段
  const loadSlots = useCallback(async () => {
    try {
      setIsLoading(true);
      const dateStr = formatDate(currentDate);
      const response = await icRef.current.getSlots(dateStr);
      
      if (response.success) {
        setSlots(response.data.slots);
      } else {
        throw new Error(response.error.message);
      }
    } catch (error) {
      console.error('Failed to load slots:', error);
      showToast('error', '加载失败', '无法获取时间段列表');
    } finally {
      setIsLoading(false);
    }
  }, [currentDate, showToast]);
  
  // 更新单个时间段
  const updateSlot = useCallback((updatedSlot) => {
    setSlots(prev => prev.map(slot => 
      slot.id === updatedSlot.id ? updatedSlot : slot
    ));
  }, []);
  
  // 更新时间段状态（仅UI）
  const updateSlotStatus = useCallback((slotId, status) => {
    setSlots(prev => prev.map(slot => 
      slot.id === slotId ? { ...slot, status } : slot
    ));
  }, []);
  
  // 锁定时间段
  const lockSlot = useCallback(async (slot) => {
    try {
      // 乐观UI更新
      updateSlotStatus(slot.id, 'pending');
      
      // 调用API
      const response = await icRef.current.lockSlot(slot.id, slot.version);
      
      if (response.success) {
        const lockedSlot = response.data.slot;
        updateSlot(lockedSlot);
        setCurrentSlot(lockedSlot);
        setLockToken(response.data.lockToken);
        showToast('success', '锁定成功', '请在30秒内完成预定');
        return { success: true, lockToken: response.data.lockToken };
      }
    } catch (error) {
      console.error('Lock failed:', error);
      
      if (error.error) {
        const { code, message, currentSlot: errorSlot } = error.error;
        
        if (code === 'VERSION_CONFLICT' && errorSlot) {
          updateSlot(errorSlot);
          showToast('warning', '预定失败', '该时间段已被其他用户抢先预定');
        } else if (code === 'SLOT_LOCKED') {
          updateSlotStatus(slot.id, 'locked');
          showToast('warning', '暂时无法预定', message);
        } else if (code === 'SLOT_ALREADY_BOOKED') {
          updateSlotStatus(slot.id, 'booked');
          showToast('error', '预定失败', message);
        } else {
          updateSlotStatus(slot.id, 'available');
          showToast('error', '操作失败', message);
        }
      } else {
        updateSlotStatus(slot.id, 'available');
        showToast('error', '网络错误', '请检查网络连接后重试');
      }
      return { success: false };
    }
  }, [updateSlot, updateSlotStatus, showToast]);
  
  // 确认预定
  const confirmBooking = useCallback(async (userInfo) => {
    if (!currentSlot || !lockToken) return { success: false };
    
    try {
      const response = await icRef.current.confirmBooking(
        currentSlot.id,
        lockToken,
        currentSlot.version,
        userInfo
      );
      
      if (response.success) {
        const bookedSlot = response.data.slot;
        updateSlot(bookedSlot);
        setCurrentSlot(null);
        setLockToken(null);
        showToast('success', '预定成功！', `确认码: ${response.data.confirmationCode}`);
        
        // 模拟WebSocket推送
        simulateWebSocketUpdate(bookedSlot);
        
        return { success: true, confirmationCode: response.data.confirmationCode };
      }
    } catch (error) {
      console.error('Booking failed:', error);
      
      if (error.error) {
        const { code, message } = error.error;
        
        if (code === 'LOCK_EXPIRED') {
          showToast('error', '锁定已超时', '请重新预定');
          setCurrentSlot(null);
          setLockToken(null);
        } else {
          showToast('error', '预定失败', message);
        }
      } else {
        showToast('error', '预定失败', '网络错误，请重试');
      }
      return { success: false };
    }
  }, [currentSlot, lockToken, updateSlot, showToast]);
  
  // 取消锁定
  const unlockSlot = useCallback(async () => {
    if (!currentSlot || !lockToken) return;
    
    try {
      await icRef.current.unlockSlot(currentSlot.id, lockToken);
      updateSlotStatus(currentSlot.id, 'available');
      setCurrentSlot(null);
      setLockToken(null);
    } catch (error) {
      console.error('Failed to unlock:', error);
    }
  }, [currentSlot, lockToken, updateSlotStatus]);
  
  // WebSocket连接
  const connectWebSocket = useCallback(() => {
    // Mock模式：模拟连接成功
    setTimeout(() => {
      setIsConnected(true);
      console.log('WebSocket connected (mock)');
    }, 1000);
  }, []);
  
  // 模拟WebSocket更新
  const simulateWebSocketUpdate = (slot) => {
    console.log('Simulating WebSocket broadcast:', slot);
  };
  
  // 切换日期
  const changeDate = useCallback((days) => {
    const newDate = new Date(currentDate);
    newDate.setDate(newDate.getDate() + days);
    setCurrentDate(newDate);
  }, [currentDate]);
  
  // 格式化日期
  const formatDate = (date) => {
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
  };
  
  // 统计数据
  const stats = {
    total: slots.length,
    available: slots.filter(s => s.status === 'available').length,
    locked: slots.filter(s => s.status === 'locked').length,
    booked: slots.filter(s => s.status === 'booked').length,
  };
  
  // 初始化
  useEffect(() => {
    const init = async () => {
      await icRef.current.init();
      await loadSlots();
      connectWebSocket();
    };
    
    init();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  
  // 日期变化时重新加载
  useEffect(() => {
    loadSlots();
  }, [currentDate]); // eslint-disable-line react-hooks/exhaustive-deps
  
  const value = {
    // 状态
    slots,
    currentDate,
    currentSlot,
    lockToken,
    isConnected,
    isLoading,
    stats,
    toasts,
    
    // 方法
    lockSlot,
    confirmBooking,
    unlockSlot,
    changeDate,
    showToast,
    setCurrentSlot,
    setLockToken,
  };
  
  return (
    <BookingContext.Provider value={value}>
      {children}
    </BookingContext.Provider>
  );
};
