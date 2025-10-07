import mockData from './mockData.json';

export class BookingService {
    static async fetchBookingData() {
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (Math.random() < 0.1) {
            throw new Error('Network fake error');
        }

        const now = new Date();
        const dynamicData = {
            ...mockData,
            shipReference: `SHIP-${now.toLocaleTimeString('zh-CN')}`,
            duration: 2430 + Math.floor(Math.random() * 10),
        };
        console.log('[BookingService] 返回新数据:', JSON.stringify(dynamicData, null, 2));
        return { success: true, data: dynamicData };
    }
}