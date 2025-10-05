import mockData from './mockData.json';

export class BookingService {
    static async fetchBookingData() {
        try {
            await new Promise(resolve => setTimeout(resolve, 1000));

            if (Math.random() < 0.1) {
                throw new Error('Network error: Failed to fetch booking data');
            }

            return {
                success: true,
                data: mockData
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    }
}