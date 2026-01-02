/**
 * IC Integration Service for React
 * 与Internet Computer Canister通信
 */

class ICIntegration {
  constructor() {
    this.isProduction = false;
    this.canisterId = 'rrkah-fqaaa-aaaaa-aaaaq-cai';
    this.agent = null;
    this.actor = null;
    this.mockSlots = this.generateMockSlots();
  }

  async init() {
    if (this.isProduction) {
      // 生产环境：初始化IC Agent
      console.log('IC Agent initialization would happen here');
    } else {
      console.log('Running in mock mode');
    }
  }

  async getSlots(date = '2026-01-05') {
    if (this.isProduction && this.actor) {
      const result = await this.actor.getSlots();
      return result;
    } else {
      // Mock模式
      return new Promise((resolve) => {
        setTimeout(() => {
          resolve({
            success: true,
            data: {
              slots: this.mockSlots,
              totalCount: this.mockSlots.length,
              availableCount: this.mockSlots.filter(s => s.status === 'available').length
            },
            timestamp: Date.now()
          });
        }, 500);
      });
    }
  }

  async lockSlot(slotId, expectedVersion) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const slot = this.mockSlots.find(s => s.id === slotId);
        
        if (!slot) {
          reject({
            success: false,
            error: {
              code: 'SLOT_NOT_FOUND',
              message: '时间段不存在'
            }
          });
          return;
        }
        
        if (slot.version !== expectedVersion) {
          reject({
            success: false,
            error: {
              code: 'VERSION_CONFLICT',
              message: '时间段状态已变更，请刷新后重试',
              currentSlot: {
                id: slot.id,
                status: slot.status,
                version: slot.version
              }
            }
          });
          return;
        }
        
        if (slot.status === 'booked') {
          reject({
            success: false,
            error: {
              code: 'SLOT_ALREADY_BOOKED',
              message: '该时间段已被预定',
              bookedByName: slot.bookedByName
            }
          });
          return;
        }
        
        if (slot.status === 'locked') {
          reject({
            success: false,
            error: {
              code: 'SLOT_LOCKED',
              message: '该时间段正在被其他用户预定中',
              lockedBy: '其他用户',
              retryAfter: 15
            }
          });
          return;
        }
        
        slot.status = 'locked';
        slot.version += 1;
        slot.lockedBy = 'current-user';
        slot.lockedUntil = Date.now() + 30000;
        
        resolve({
          success: true,
          data: {
            slot: { ...slot },
            lockToken: `lock-${Date.now()}-${Math.random().toString(36).substring(7)}`
          },
          timestamp: Date.now()
        });
      }, 300);
    });
  }

  async confirmBooking(slotId, lockToken, expectedVersion, userInfo) {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const slot = this.mockSlots.find(s => s.id === slotId);
        
        if (!slot) {
          reject({
            success: false,
            error: {
              code: 'SLOT_NOT_FOUND',
              message: '时间段不存在'
            }
          });
          return;
        }
        
        if (slot.status !== 'locked') {
          reject({
            success: false,
            error: {
              code: 'INVALID_LOCK_TOKEN',
              message: '锁定Token无效或已过期'
            }
          });
          return;
        }
        
        if (slot.version !== expectedVersion) {
          reject({
            success: false,
            error: {
              code: 'VERSION_CONFLICT',
              message: '版本冲突，请重试'
            }
          });
          return;
        }
        
        slot.status = 'booked';
        slot.version += 1;
        slot.bookedBy = 'current-user-principal';
        slot.bookedByName = userInfo.name;
        slot.lockedBy = null;
        slot.lockedUntil = null;
        slot.bookingDetails = {
          bookedAt: Date.now(),
          phone: userInfo.phone,
          remarks: userInfo.remarks
        };
        
        resolve({
          success: true,
          data: {
            slot: { ...slot },
            confirmationCode: `BK${new Date().getFullYear()}${String(new Date().getMonth() + 1).padStart(2, '0')}${String(new Date().getDate()).padStart(2, '0')}${String(Math.floor(Math.random() * 10000)).padStart(4, '0')}`
          },
          timestamp: Date.now()
        });
      }, 400);
    });
  }

  async unlockSlot(slotId, lockToken) {
    return new Promise((resolve) => {
      setTimeout(() => {
        const slot = this.mockSlots.find(s => s.id === slotId);
        
        if (slot && slot.status === 'locked') {
          slot.status = 'available';
          slot.lockedBy = null;
          slot.lockedUntil = null;
          slot.version += 1;
        }
        
        resolve({
          success: true,
          data: {
            slot: { ...slot }
          },
          timestamp: Date.now()
        });
      }, 200);
    });
  }

  generateMockSlots() {
    const slots = [];
    const rooms = ['会议室A', '会议室B', '共享工位C'];
    const date = new Date('2026-01-05');
    
    for (let hour = 9; hour <= 17; hour++) {
      const startTime = new Date(date);
      startTime.setHours(hour, 0, 0, 0);
      
      const endTime = new Date(startTime);
      endTime.setHours(hour + 1, 0, 0, 0);
      
      const slotId = `slot-2026-01-05-${String(hour).padStart(2, '0')}:00`;
      const room = rooms[hour % rooms.length];
      
      let status = 'available';
      let bookedBy = null;
      let bookedByName = null;
      
      if (hour === 10 || hour === 14) {
        status = 'booked';
        bookedBy = 'user-principal-' + hour;
        bookedByName = hour === 10 ? '张三' : '李四';
      }
      
      slots.push({
        id: slotId,
        title: `${String(hour).padStart(2, '0')}:00 - ${String(hour + 1).padStart(2, '0')}:00`,
        startTime: startTime.getTime(),
        endTime: endTime.getTime(),
        status: status,
        bookedBy: bookedBy,
        bookedByName: bookedByName,
        version: 1,
        lockedBy: null,
        lockedUntil: null,
        metadata: {
          room: room,
          capacity: 10
        }
      });
    }
    
    return slots;
  }
}

export default ICIntegration;
