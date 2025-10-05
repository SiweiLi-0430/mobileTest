import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEYS = {
    BOOKING_DATA: '@booking_data',
    BOOKING_EXPIRY: '@booking_expiry',
};

export const Storage = {
    async saveBookingData(data) {
        try {
            const expiryTime = Date.now() + (data.duration * 1000);
            await AsyncStorage.setItem(STORAGE_KEYS.BOOKING_DATA, JSON.stringify(data));
            await AsyncStorage.setItem(STORAGE_KEYS.BOOKING_EXPIRY, expiryTime.toString());
            return true;
        } catch (error) {
            console.error('Error saving booking data:', error);
            return false;
        }
    },

    async getBookingData() {
        try {
            const data = await AsyncStorage.getItem(STORAGE_KEYS.BOOKING_DATA);
            const expiry = await AsyncStorage.getItem(STORAGE_KEYS.BOOKING_EXPIRY);

            if (!data || !expiry) return null;

            const currentTime = Date.now();
            if (currentTime > parseInt(expiry)) {
                await this.clearBookingData();
                return null;
            }

            return JSON.parse(data);
        } catch (error) {
            console.error('Error getting booking data:', error);
            return null;
        }
    },

    async clearBookingData() {
        try {
            await AsyncStorage.removeItem(STORAGE_KEYS.BOOKING_DATA);
            await AsyncStorage.removeItem(STORAGE_KEYS.BOOKING_EXPIRY);
            return true;
        } catch (error) {
            console.error('Error clearing booking data:', error);
            return false;
        }
    },

    async isDataExpired() {
        try {
            const expiry = await AsyncStorage.getItem(STORAGE_KEYS.BOOKING_EXPIRY);
            if (!expiry) return true;

            const currentTime = Date.now();
            return currentTime > parseInt(expiry);
        } catch (error) {
            console.error('Error checking data expiry:', error);
            return true;
        }
    }
};