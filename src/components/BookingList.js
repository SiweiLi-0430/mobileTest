import React, { useEffect, useState, useCallback } from 'react';
import {
    View,
    Text,
    FlatList,
    StyleSheet,
    RefreshControl,
    ActivityIndicator,
    TouchableOpacity,
    Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { bookingDataManager } from '../dataManager/BookingDataManager';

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
            console.log('BookingList 页面被聚焦，自动拉数据...');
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
        console.log('↓↓↓↓↓↓↓↓↓↓ 进入 clearAction ↓↓↓↓↓↓↓↓');
        await bookingDataManager.clearCache();
        console.log('Cache cleared, now refetch...');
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

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#f5f5f5',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        backgroundColor: 'white',
        borderBottomWidth: 1,
        borderBottomColor: '#e0e0e0',
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#333',
    },
    clearButton: {
        backgroundColor: '#FF3B30',
        paddingHorizontal: 15,
        paddingVertical: 8,
        borderRadius: 5,
    },
    clearButtonText: {
        color: 'white',
        fontSize: 14,
        fontWeight: '600',
    },
    summaryCard: {
        backgroundColor: 'white',
        margin: 15,
        padding: 15,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    summaryText: {
        fontSize: 14,
        color: '#666',
        marginBottom: 5,
    },
    listContent: {
        paddingHorizontal: 15,
        paddingBottom: 20,
    },
    segmentCard: {
        backgroundColor: 'white',
        marginVertical: 10,
        padding: 20,
        borderRadius: 10,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
        elevation: 3,
    },
    segmentTitle: {
        fontSize: 18,
        fontWeight: 'bold',
        color: '#333',
        marginBottom: 15,
    },
    segmentInfo: {
        flexDirection: 'row',
        marginVertical: 5,
    },
    label: {
        fontSize: 14,
        color: '#666',
        width: 80,
        fontWeight: '600',
    },
    value: {
        fontSize: 14,
        color: '#333',
        flex: 1,
    },
    centerContainer: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        padding: 20,
    },
    loadingText: {
        marginTop: 10,
        fontSize: 16,
        color: '#666',
    },
    errorText: {
        fontSize: 16,
        color: '#FF3B30',
        textAlign: 'center',
        marginBottom: 20,
    },
    noDataText: {
        fontSize: 16,
        color: '#666',
        textAlign: 'center',
        marginBottom: 20,
    },
    retryButton: {
        backgroundColor: '#007AFF',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 5,
    },
    retryButtonText: {
        color: 'white',
        fontSize: 16,
        fontWeight: '600',
    },
});