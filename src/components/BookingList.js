import { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    RefreshControl,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { bookingDataManager } from '../dataManager/BookingDataManager';
import { styles } from './BookingList.styles';

export const BookingList = () => {
    const [data, setData] = useState(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState(null);

    useEffect(() => {
        const unsubscribe = bookingDataManager.addListener((currentData) => {
            setData(currentData.data);
            setIsLoading(currentData.isLoading);
            setError(currentData.error);
        });

        bookingDataManager.getBookingData();

        return () => {
            unsubscribe();
        };
    }, []);

    useFocusEffect(
        useCallback(() => {
            console.log('BookingList页面被聚焦，自动拉数据');
            bookingDataManager.getBookingData();
        }, [])
    );

    const handleRefresh = async () => {
        console.log('Manual refresh triggered');
        await bookingDataManager.refreshBookingData();
    };

    const handleClearCache = async () => {
        Alert.alert(
            'Clear Cache',
            'Are you sure you want to clear the cache?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear',
                    onPress: clearAction,
                    style: 'destructive'
                }
            ]
        );
    };

    const clearAction = async () => {
        console.log('进入clearAction');
        await bookingDataManager.clearCache();
        console.log('Cache cleared, now refetch');
        await bookingDataManager.refreshBookingData();
        console.log('Refetch done');
    };

    const renderSegment = ({ item }) => (
        <View style={styles.segmentCard}>
            <Text style={styles.segmentTitle}>Segment {item.id}</Text>
            <View style={styles.segmentInfo}>
                <Text style={styles.label}>Origin:</Text>
                <Text style={styles.value}>
                    {item.originAndDestinationPair.origin.displayName} ({item.originAndDestinationPair.origin.code})
                </Text>
            </View>
            <View style={styles.segmentInfo}>
                <Text style={styles.label}>Destination:</Text>
                <Text style={styles.value}>
                    {item.originAndDestinationPair.destination.displayName} ({item.originAndDestinationPair.destination.code})
                </Text>
            </View>
        </View>
    );

    const renderContent = () => {
        if (isLoading && !data) {
            return (
                <View style={styles.centerContainer}>
                    <ActivityIndicator size="large" color="#007AFF" />
                    <Text style={styles.loadingText}>Loading booking data...</Text>
                </View>
            );
        }

        if (error && !data) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={styles.errorText}>Error: {error}</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
                        <Text style={styles.retryButtonText}>Retry</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        if (!data) {
            return (
                <View style={styles.centerContainer}>
                    <Text style={styles.noDataText}>No booking data available</Text>
                    <TouchableOpacity style={styles.retryButton} onPress={handleRefresh}>
                        <Text style={styles.retryButtonText}>Refresh</Text>
                    </TouchableOpacity>
                </View>
            );
        }

        return (
            <FlatList
                data={data.segments}
                renderItem={renderSegment}
                keyExtractor={(item) => item.id.toString()}
                getItemLayout={(_data, index) => ({
                    length: 120,
                    offset: 120 * index,
                    index,
                })}
                contentContainerStyle={styles.listContent}
                refreshControl={
                    <RefreshControl
                        refreshing={isLoading}
                        onRefresh={handleRefresh}
                        colors={['#007AFF']}
                        tintColor="#007AFF"
                    />
                }
            />
        );
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.headerTitle}>Booking Details</Text>
                <TouchableOpacity style={styles.clearButton} onPress={handleClearCache}>
                    <Text style={styles.clearButtonText}>Clear Cache</Text>
                </TouchableOpacity>
            </View>

            {data && (
                <View style={styles.summaryCard}>
                    <Text style={styles.summaryText}>Ship Reference: {data.shipReference}</Text>
                    <Text style={styles.summaryText}>Duration: {data.duration} seconds</Text>
                    <Text style={styles.summaryText}>
                        Expires: {new Date(parseInt(data.expiryTime) * 1000).toLocaleString()}
                    </Text>
                </View>
            )}

            {renderContent()}
        </View>
    );
};