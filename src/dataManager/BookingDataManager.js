import { BookingService } from '../services/BookingService';
import { Storage } from '../utils/Storage';

export class BookingDataManager {
    constructor() {
        this.listeners = [];
        this.currentData = null;
        this.isLoading = false;
        this.error = null;
    }

    addListener(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notifyListeners(data) {
        this.listeners.forEach(listener => {
            try {
                listener(data);
            } catch (error) {
                console.error('Error in listener:', error);
            }
        });
    }

    getCurrentData() {
        return {
            data: this.currentData,
            isLoading: this.isLoading,
            error: this.error
        };
    }

    async getBookingData() {
        try {
            const cachedData = await Storage.getBookingData();

            if (cachedData) {
                console.log('Using cached booking data');
                this.currentData = cachedData;
                this.notifyListeners(this.getCurrentData());
                return this.getCurrentData();
            }

            return await this.refreshBookingData();
        } catch (error) {
            this.error = error.message;
            this.notifyListeners(this.getCurrentData());
            return this.getCurrentData();
        }
    }

    async refreshBookingData() {
        try {
            this.isLoading = true;
            this.error = null;
            this.notifyListeners(this.getCurrentData());

            console.log('Fetching fresh booking data...');
            const response = await BookingService.fetchBookingData();

            // if (response.success) {
            //     await Storage.saveBookingData(response.data);
            //     this.currentData = response.data;
            //     console.log('Fresh booking data fetched and cached');
            // } else {
            //     this.error = response.error;
            //     console.error('Failed to fetch booking data:', response.error);
            // }

            // this.isLoading = false;
            // this.notifyListeners(this.getCurrentData());
            // return this.getCurrentData();
            if (response.success) {
                await Storage.saveBookingData(response.data);
                this.currentData = response.data;
                console.log('Fresh data fetched & cached:', JSON.stringify(response.data, null, 2));
            } else {
                this.error = response.error;
            }
            this.isLoading = false;
            this.notifyListeners(this.getCurrentData());   // ← 保证 UI 立即收到新数据
            return this.getCurrentData();
        } catch (error) {
            this.isLoading = false;
            this.error = error.message;
            this.notifyListeners(this.getCurrentData());
            return this.getCurrentData();
        }
    }

    async clearCache() {
        await Storage.clearBookingData();
        this.currentData = null;
        this.notifyListeners(this.getCurrentData());
    }
}

export const bookingDataManager = new BookingDataManager();