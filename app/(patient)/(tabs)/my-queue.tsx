import { useCallback, useEffect, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import { Alert, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { Easing, FadeInDown, FadeInUp, Layout, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useQueueStore } from '@/store/useQueueStore';

const pulseConfig = { duration: 1100, easing: Easing.inOut(Easing.sin) };

function LiveIndicator() {
    const pulse = useSharedValue(0);
    useEffect(() => {
        pulse.value = withRepeat(withSequence(withTiming(1, pulseConfig), withTiming(0, pulseConfig)), -1, false);
    }, [pulse]);
    const style = useAnimatedStyle(() => ({ opacity: 0.55 + pulse.value * 0.45, transform: [{ scale: 0.88 + pulse.value * 0.12 }] }));
    return <Animated.View style={[styles.liveDot, style]} />;
}

const MyQueueScreen = () => {
    const [focusKey, setFocusKey] = useState(0);
    useFocusEffect(useCallback(() => { setFocusKey((value) => value + 1); }, []));
    const { activePass, pastVisits, isLoading, isSubmitting, fetchMyActivePass, fetchMyHistory, cancelMyPass } = useQueueStore();

    const refresh = useCallback(async () => {
        await Promise.all([fetchMyActivePass(), fetchMyHistory()]);
    }, [fetchMyActivePass, fetchMyHistory]);

    useEffect(() => { void refresh(); }, [refresh]);

    const confirmCancel = () => {
        if (!activePass) return;
        Alert.alert('Leave this queue?', 'Your place in the waiting list will be released.', [
            { text: 'Keep my place', style: 'cancel' },
            { text: 'Cancel booking', style: 'destructive', onPress: () => { void cancelMyPass(activePass._id); } },
        ]);
    };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}
                refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => void refresh()} tintColor={COLORS.primary} />}>
                <Animated.View entering={FadeInDown.duration(550).springify()} style={styles.queueBanner}>
                    <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=85' }} style={styles.queueBannerImage} imageStyle={styles.queueBannerRadius}>
                        <View style={styles.queueBannerShade} />
                        <Text style={styles.queueBannerEyebrow}>CAREQUEUE</Text>
                        <Text style={styles.queueBannerTitle}>Your care, in progress.</Text>
                    </ImageBackground>
                </Animated.View>

                {activePass ? (
                    <Animated.View entering={FadeInDown.duration(480).springify()} layout={Layout.springify()} key={`queue-pass-${focusKey}`} style={styles.passCard}>
                        <View style={styles.passTop}>
                            <View style={styles.liveLabel}><LiveIndicator /><Text style={styles.liveText}>LIVE QUEUE PASS</Text></View>
                            <View style={[styles.statusPill, activePass.status === 'in_progress' && styles.calledPill]}>
                                <Text style={[styles.statusText, activePass.status === 'in_progress' && styles.calledText]}>
                                    {activePass.status === 'in_progress' ? 'Your turn' : 'Waiting'}
                                </Text>
                            </View>
                        </View>
                        <Text style={styles.ticketLabel}>YOUR TICKET</Text>
                        <Text style={styles.ticketNumber}>{activePass.ticketNumber}</Text>
                        <Text style={styles.hospitalName}>{activePass.hospital?.name || 'Selected hospital'}</Text>
                        <Text style={styles.department}>{activePass.department}</Text>

                        <View style={styles.metrics}>
                            <View style={styles.metric}>
                                <Text style={styles.metricValue}>{activePass.peopleAhead ?? '—'}</Text>
                                <Text style={styles.metricLabel}>People ahead</Text>
                            </View>
                            <View style={styles.metricDivider} />
                            <View style={styles.metric}>
                                <Text style={styles.metricValue}>{activePass.estimatedWaitMins ?? '—'}<Text style={styles.metricUnit}> min</Text></Text>
                                <Text style={styles.metricLabel}>Estimated wait</Text>
                            </View>
                        </View>
                        <View style={styles.progressTrack}><View style={[styles.progressFill, { width: activePass.status === 'in_progress' ? '100%' : `${Math.max(8, 100 / ((activePass.peopleAhead || 0) + 1))}%` }]} /></View>
                        <Text style={styles.tip}><Ionicons name="information-circle-outline" size={15} color="#D8F2EF" /> Keep this pass handy. We’ll update your queue as it moves.</Text>
                        {activePass.status === 'waiting' && (
                            <Pressable disabled={isSubmitting} onPress={confirmCancel} style={styles.cancelButton}>
                                <Text style={styles.cancelText}>{isSubmitting ? 'Cancelling…' : 'Cancel queue booking'}</Text>
                            </Pressable>
                        )}
                    </Animated.View>
                ) : (
                    <Animated.View entering={FadeInUp.duration(420)} key={`queue-empty-${focusKey}`} style={styles.emptyCard}>
                        <View style={styles.emptyIcon}><Ionicons name="ticket-outline" size={30} color={COLORS.primary} /></View>
                        <Text style={styles.emptyTitle}>No active queue pass</Text>
                        <Text style={styles.emptyText}>When you join a hospital queue, your ticket and live waiting time will appear here.</Text>
                        <Pressable onPress={() => fetchMyActivePass()} style={styles.refreshButton}><Ionicons name="refresh" size={16} color="#FFFFFF" /><Text style={styles.refreshText}>Check again</Text></Pressable>
                    </Animated.View>
                )}

                <Animated.View entering={FadeInDown.delay(120).duration(420)} key={`history-${focusKey}`} style={styles.historyHeader}>
                    <View><Text style={styles.sectionTitle}>Recent visits</Text><Text style={styles.sectionSub}>Your previous queue bookings</Text></View>
                    <Ionicons name="time-outline" size={21} color={COLORS.textSecondary} />
                </Animated.View>
                {pastVisits.length ? pastVisits.map((visit) => (
                    <Animated.View key={`${focusKey}-${visit._id}`} entering={FadeInDown.duration(550).springify()} layout={Layout.springify()} style={styles.historyCard}>
                        <View style={styles.historyIcon}><Ionicons name="medical-outline" size={19} color={COLORS.primary} /></View>
                        <View style={styles.historyInfo}>
                            <Text style={styles.historyDepartment}>{visit.department}</Text>
                            <Text style={styles.historyDate}>{new Date(visit.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })} · {visit.ticketNumber}</Text>
                        </View>
                        <View style={[styles.historyStatus, visit.status === 'completed' ? styles.completedBg : styles.cancelledBg]}>
                            <Text style={[styles.historyStatusText, visit.status === 'completed' ? styles.completedText : styles.cancelledText]}>{visit.status === 'completed' ? 'Completed' : visit.status === 'cancelled' ? 'Cancelled' : visit.status.replace('_', ' ')}</Text>
                        </View>
                    </Animated.View>
                )) : <Text style={styles.noHistory}>Your completed and cancelled visits will show here.</Text>}
            </ScrollView>
        </SafeAreaView>
    );
};

export default MyQueueScreen;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: SPACING.md, paddingBottom: 36 },
    queueBanner: { borderRadius: 20, overflow: 'hidden', marginBottom: 19 },\n    queueBannerImage: { height: 126, justifyContent: 'flex-end', padding: 16 },\n    queueBannerRadius: { borderRadius: 20 },\n    queueBannerShade: { ...StyleSheet.absoluteFillObject, backgroundColor: '#092A3A88' },\n    queueBannerEyebrow: { color: '#C8E9E8', fontSize: 8, fontWeight: '900', letterSpacing: 1.5, marginBottom: 6 },\n    queueBannerTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },



    passCard: { backgroundColor: '#163E4B', borderRadius: 24, padding: 20, overflow: 'hidden' },
    passTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
    liveLabel: { flexDirection: 'row', alignItems: 'center', gap: 8 },
    liveDot: { width: 8, height: 8, borderRadius: 5, backgroundColor: '#6FE0B4' },
    liveText: { color: '#A8D8D3', fontSize: 10, fontWeight: '800', letterSpacing: 1.2 },
    statusPill: { backgroundColor: '#DDF6EA', borderRadius: 99, paddingHorizontal: 11, paddingVertical: 6 },
    calledPill: { backgroundColor: '#FFF0D7' },
    statusText: { color: '#16734E', fontWeight: '800', fontSize: 10 },
    calledText: { color: '#9B5B00' },
    ticketLabel: { color: '#A8C7CA', fontSize: 10, fontWeight: '700', letterSpacing: 1.8 },
    ticketNumber: { color: '#FFFFFF', fontSize: 43, fontWeight: '900', letterSpacing: 1, marginTop: 3 },
    hospitalName: { color: '#FFFFFF', fontSize: 16, fontWeight: '700', marginTop: 8 },
    department: { color: '#B7D3D4', fontSize: 12, marginTop: 3 },
    metrics: { flexDirection: 'row', backgroundColor: '#FFFFFF14', borderRadius: 16, padding: 16, marginTop: 22, marginBottom: 16 },
    metric: { flex: 1 },
    metricValue: { color: '#FFFFFF', fontSize: 27, fontWeight: '800' },
    metricUnit: { fontSize: 12, fontWeight: '600' },
    metricLabel: { color: '#B7D3D4', fontSize: 11, marginTop: 3 },
    metricDivider: { width: 1, backgroundColor: '#FFFFFF30', marginHorizontal: 15 },
    progressTrack: { height: 6, backgroundColor: '#FFFFFF2A', borderRadius: 9, overflow: 'hidden' },
    progressFill: { height: '100%', backgroundColor: '#6FE0B4', borderRadius: 9 },
    tip: { color: '#D8F2EF', fontSize: 11, lineHeight: 17, marginTop: 13 },
    cancelButton: { alignSelf: 'flex-start', paddingVertical: 11, paddingHorizontal: 14, borderRadius: 11, backgroundColor: '#FFFFFF18', marginTop: 18 },
    cancelText: { color: '#FFFFFF', fontWeight: '700', fontSize: 12 },
    emptyCard: { backgroundColor: COLORS.surface, borderRadius: 22, padding: 25, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border },
    emptyIcon: { width: 62, height: 62, borderRadius: 20, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
    emptyTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
    emptyText: { color: COLORS.textSecondary, textAlign: 'center', fontSize: 12, lineHeight: 19, marginTop: 7, maxWidth: 270 },
    refreshButton: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: COLORS.primary, paddingHorizontal: 16, paddingVertical: 11, borderRadius: 12, marginTop: 17 },
    refreshText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
    historyHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 29, marginBottom: 13 },
    sectionTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '800' },
    sectionSub: { color: COLORS.textSecondary, fontSize: 11, marginTop: 3 },
    historyCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 15, padding: 13, marginBottom: 9, borderWidth: 1, borderColor: COLORS.border },
    historyIcon: { width: 39, height: 39, borderRadius: 12, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
    historyInfo: { flex: 1 },
    historyDepartment: { color: COLORS.textPrimary, fontWeight: '700', fontSize: 13 },
    historyDate: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 },
    historyStatus: { paddingHorizontal: 8, paddingVertical: 5, borderRadius: 99 },
    completedBg: { backgroundColor: '#E6F7EF' },
    cancelledBg: { backgroundColor: '#FCECEF' },
    historyStatusText: { fontSize: 9, fontWeight: '800', textTransform: 'capitalize' },
    completedText: { color: '#168452' },
    cancelledText: { color: '#B83B55' },
    noHistory: { color: COLORS.textSecondary, fontSize: 12, lineHeight: 18, padding: 16, backgroundColor: COLORS.surface, borderRadius: 14 },
});
