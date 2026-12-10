import { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { useFocusEffect } from 'expo-router';
import { COLORS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useQueueStore } from '@/store/useQueueStore';
import { useHospitalStore } from '@/store/useHospitalStore';
import type { QueueUrgency } from '@/types';

const FrontDeskScreen = () => {
    const [focusKey, setFocusKey] = useState(0);
    useFocusEffect(useCallback(() => { setFocusKey((value) => value + 1); }, []));
    const { user } = useAuthStore();
    const hospitalId = typeof user?.hospitalId === 'string' ? user.hospitalId : user?.hospitalId?._id || '';
    const hospitalName = typeof user?.hospitalId === 'object' && user.hospitalId ? user.hospitalId.name : 'Your hospital';
    const { staffQueue, staffStats, isLoading, isSubmitting, fetchStaffDashboard, addWalkIn, callNextPatient, markPatientSeen } = useQueueStore();
    const { selectedHospital, fetchHospitalDetails } = useHospitalStore();
    const [showWalkIn, setShowWalkIn] = useState(false);
    const [patientName, setPatientName] = useState('');
    const [department, setDepartment] = useState('');
    const [urgency, setUrgency] = useState<QueueUrgency>('standard');
    const [symptomNote, setSymptomNote] = useState('');

    const refresh = useCallback(async () => {
        if (!hospitalId) return;
        await Promise.all([fetchStaffDashboard(hospitalId), fetchHospitalDetails(hospitalId)]);
    }, [hospitalId, fetchStaffDashboard, fetchHospitalDetails]);

    useEffect(() => { void refresh(); }, [refresh]);

    const waiting = useMemo(() => staffQueue.filter((entry) => entry.status === 'waiting'), [staffQueue]);
    const inProgress = useMemo(() => staffQueue.find((entry) => entry.status === 'in_progress'), [staffQueue]);

    const submitWalkIn = async () => {
        if (!patientName.trim() || !department) return;
        const success = await addWalkIn({ patientName: patientName.trim(), department, urgency, symptomNote: symptomNote.trim() }, hospitalId);
        if (success) { setShowWalkIn(false); setPatientName(''); setSymptomNote(''); setUrgency('standard'); }
    };

    if (!hospitalId) return <SafeAreaView style={styles.safeArea}><View style={styles.center}><Ionicons name="business-outline" size={34} color={COLORS.primary} /><Text style={styles.title}>No hospital assigned</Text><Text style={styles.muted}>Ask your administrator to assign a facility to your staff account.</Text></View></SafeAreaView>;

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} refreshControl={<RefreshControl refreshing={isLoading} onRefresh={() => void refresh()} tintColor={COLORS.primary} />} showsVerticalScrollIndicator={false}>
                <Animated.View key={`staff-header-${focusKey}`} entering={FadeInDown.duration(650).springify()} style={styles.header}>
                    <View><Text style={styles.eyebrow}>FRONT DESK</Text><Text style={styles.title}>Live queue</Text><Text style={styles.hospital}>{hospitalName}</Text></View>
                    <View style={styles.livePill}><View style={styles.liveDot} /><Text style={styles.liveText}>LIVE</Text></View>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(70).duration(600).springify()} style={styles.staffBanner}>
                    <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1551076805-e1869033e561?auto=format&fit=crop&w=1200&q=85' }} style={styles.staffBannerImage} imageStyle={styles.staffBannerRadius}>
                        <View style={styles.staffBannerShade} />
                        <View style={styles.staffBannerCopy}><Text style={styles.staffBannerEyebrow}>YOUR TEAM, IN SYNC</Text><Text style={styles.staffBannerTitle}>Every patient.{"\n"}Every moment.</Text><Text style={styles.staffBannerSub}>Keep care moving smoothly.</Text></View>
                    </ImageBackground>
                </Animated.View>

                <Animated.View key={`staff-stats-${focusKey}`} entering={FadeInDown.delay(100).duration(650).springify()} layout={Layout.springify()} style={styles.statsGrid}>
                    <StatCard label="Waiting" value={staffStats.waitingCount} icon="people-outline" tint="#E8F5FD" />
                    <StatCard label="In consultation" value={staffStats.inProgressCount} icon="person-outline" tint="#FFF4D9" />
                    <StatCard label="Served today" value={staffStats.servedToday} icon="checkmark-done-outline" tint="#E6F7EF" />
                </Animated.View>

                <View style={styles.actionRow}>
                    <Pressable onPress={() => { setDepartment(selectedHospital?.departments?.[0] || ''); setShowWalkIn(true); }} style={({ pressed }) => [styles.addButton, pressed && styles.pressed]}><Ionicons name="person-add-outline" size={17} color="#FFFFFF" /><Text style={styles.addButtonText}>Add walk-in</Text></Pressable>
                    <Pressable onPress={() => void refresh()} style={styles.refreshButton}><Ionicons name="refresh" size={18} color={COLORS.primary} /><Text style={styles.refreshText}>Refresh</Text></Pressable>
                </View>

                {inProgress && <Animated.View key={`staff-current-${focusKey}-${inProgress._id}`} entering={FadeInDown.duration(550).springify()} layout={Layout.springify()} style={styles.currentCard}>
                    <View style={styles.currentTop}><Text style={styles.currentLabel}>NOW IN CONSULTATION</Text><View style={styles.inProgressPill}><Text style={styles.inProgressText}>In progress</Text></View></View>
                    <Text style={styles.currentTicket}>{inProgress.ticketNumber}</Text>
                    <Text style={styles.currentName}>{inProgress.patientName}</Text>
                    <Text style={styles.currentDepartment}>{inProgress.department}</Text>
                    <Pressable onPress={() => void markPatientSeen(inProgress._id, hospitalId)} style={styles.completeButton}><Ionicons name="checkmark-circle-outline" size={17} color="#FFFFFF" /><Text style={styles.completeText}>Mark as seen</Text></Pressable>
                </Animated.View>}

                <View style={styles.queueHeader}><View><Text style={styles.sectionTitle}>Waiting list</Text><Text style={styles.sectionSub}>{waiting.length} patients waiting for their turn</Text></View><Ionicons name="list-outline" size={21} color={COLORS.primary} /></View>
                {waiting.length ? waiting.map((entry, index) => (
                    <Animated.View key={`${focusKey}-${entry._id}`} entering={FadeInDown.delay(Math.min(index * 90, 420)).duration(550).springify()} layout={Layout.springify()} style={styles.patientCard}>
                        <View style={styles.position}><Text style={styles.positionText}>{index + 1}</Text></View>
                        <View style={styles.patientInfo}><Text style={styles.patientName}>{entry.patientName}</Text><Text style={styles.patientMeta}>{entry.ticketNumber} · {entry.department}</Text>{entry.urgency === 'urgent' && <View style={styles.urgentTag}><Ionicons name="alert-circle" size={11} color="#B83B55" /><Text style={styles.urgentText}>Urgent</Text></View>}</View>
                        <Pressable onPress={() => void callNextPatient(entry._id, hospitalId)} style={({ pressed }) => [styles.callButton, pressed && styles.pressed]}><Text style={styles.callText}>Call next</Text><Ionicons name="arrow-forward" size={13} color="#FFFFFF" /></Pressable>
                    </Animated.View>
                )) : <View style={styles.emptyCard}><Ionicons name="checkmark-done-circle-outline" size={31} color="#168452" /><Text style={styles.emptyTitle}>The waiting list is clear</Text><Text style={styles.muted}>New bookings and walk-in patients will appear here.</Text></View>}
            </ScrollView>

            <Modal visible={showWalkIn} transparent animationType="slide" onRequestClose={() => setShowWalkIn(false)}>
                <View style={styles.modalBackdrop}><View style={styles.modalCard}>
                    <View style={styles.modalHeader}><View><Text style={styles.modalTitle}>Add walk-in patient</Text><Text style={styles.modalSub}>Create a queue entry at the front desk.</Text></View><Pressable onPress={() => setShowWalkIn(false)} hitSlop={10}><Ionicons name="close-circle" size={25} color={COLORS.textSecondary} /></Pressable></View>
                    <Text style={styles.fieldLabel}>Patient name</Text><TextInput value={patientName} onChangeText={setPatientName} placeholder="Enter patient's full name" placeholderTextColor="#98A6AD" style={styles.input} />
                    <Text style={styles.fieldLabel}>Department</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.departmentScroll}>{(selectedHospital?.departments || []).map((name) => <Pressable key={name} onPress={() => setDepartment(name)} style={[styles.departmentChip, department === name && styles.departmentChipActive]}><Text style={[styles.departmentChipText, department === name && styles.departmentChipTextActive]}>{name}</Text></Pressable>)}</ScrollView>
                    <Text style={styles.fieldLabel}>Priority</Text><View style={styles.priorityRow}><Pressable onPress={() => setUrgency('standard')} style={[styles.priorityButton, urgency === 'standard' && styles.prioritySelected]}><Text style={[styles.priorityText, urgency === 'standard' && styles.priorityTextSelected]}>Standard</Text></Pressable><Pressable onPress={() => setUrgency('urgent')} style={[styles.priorityButton, urgency === 'urgent' && styles.priorityUrgent]}><Text style={[styles.priorityText, urgency === 'urgent' && styles.priorityUrgentText]}>Urgent</Text></Pressable></View>
                    <Text style={styles.fieldLabel}>Visit note (optional)</Text><TextInput value={symptomNote} onChangeText={setSymptomNote} placeholder="Reason for visit" placeholderTextColor="#98A6AD" style={styles.input} />
                    <Pressable disabled={isSubmitting || !patientName.trim() || !department} onPress={() => void submitWalkIn()} style={[styles.submitButton, (isSubmitting || !patientName.trim() || !department) && styles.disabled]}>{isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.submitText}>Add to queue</Text>}</Pressable>
                </View></View>
            </Modal>
        </SafeAreaView>
    );
};

function StatCard({ label, value, icon, tint }: { label: string; value: number; icon: keyof typeof Ionicons.glyphMap; tint: string }) {
    return <Animated.View entering={FadeInDown.duration(380)} layout={Layout.springify()} style={styles.statCard}><View style={[styles.statIcon, { backgroundColor: tint }]}><Ionicons name={icon} size={18} color={COLORS.primary} /></View><Text style={styles.statValue}>{value}</Text><Text style={styles.statLabel}>{label}</Text></Animated.View>;
}

export default FrontDeskScreen;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: SPACING.md, paddingBottom: 35 },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 19 },
    eyebrow: { color: COLORS.primary, fontSize: 10, fontWeight: '900', letterSpacing: 1.5 },
    title: { color: COLORS.textPrimary, fontSize: 28, fontWeight: '900', letterSpacing: -0.7, marginTop: 4 },
    hospital: { color: COLORS.textSecondary, fontSize: 11, marginTop: 4 },
    livePill: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#E6F7EF', borderRadius: 99, paddingHorizontal: 11, paddingVertical: 7 },
    liveDot: { width: 7, height: 7, borderRadius: 5, backgroundColor: '#168452' },
    liveText: { color: '#168452', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
    staffBanner: { borderRadius: 19, overflow: 'hidden', marginBottom: 17 },
    staffBannerImage: { height: 145, justifyContent: 'flex-end', padding: 15 },
    staffBannerRadius: { borderRadius: 19 },
    staffBannerShade: { ...StyleSheet.absoluteFillObject, backgroundColor: '#0A2D3B99' },
    staffBannerCopy: { maxWidth: '78%' },
    staffBannerEyebrow: { color: '#BCEBE4', fontSize: 8, fontWeight: '900', letterSpacing: 1.4, marginBottom: 7 },
    staffBannerTitle: { color: '#FFFFFF', fontSize: 22, lineHeight: 24, fontWeight: '900' },
    staffBannerSub: { color: '#E1EEF0', fontSize: 10, marginTop: 5 },
    statsGrid: { flexDirection: 'row', gap: 9 },
    statCard: { flex: 1, backgroundColor: COLORS.surface, borderRadius: 16, borderWidth: 1, borderColor: COLORS.border, padding: 12 },
    statIcon: { width: 33, height: 33, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginBottom: 9 },
    statValue: { color: COLORS.textPrimary, fontSize: 23, fontWeight: '900' },
    statLabel: { color: COLORS.textSecondary, fontSize: 9, marginTop: 3 },
    actionRow: { flexDirection: 'row', gap: 9, marginTop: 15, marginBottom: 21 },
    addButton: { flex: 1, minHeight: 45, borderRadius: 12, backgroundColor: COLORS.primary, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
    addButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
    refreshButton: { paddingHorizontal: 15, minHeight: 45, borderRadius: 12, backgroundColor: COLORS.primaryTint, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
    refreshText: { color: COLORS.primary, fontSize: 11, fontWeight: '800' },
    currentCard: { backgroundColor: '#163E4B', borderRadius: 18, padding: 17, marginBottom: 20 },
    currentTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    currentLabel: { color: '#B7D3D4', fontSize: 9, fontWeight: '900', letterSpacing: 1.1 },
    inProgressPill: { backgroundColor: '#FFF0D7', borderRadius: 99, paddingHorizontal: 9, paddingVertical: 5 },
    inProgressText: { color: '#9B5B00', fontSize: 9, fontWeight: '800' },
    currentTicket: { color: '#FFFFFF', fontSize: 30, fontWeight: '900', marginTop: 13 },
    currentName: { color: '#FFFFFF', fontSize: 14, fontWeight: '800', marginTop: 3 },
    currentDepartment: { color: '#B7D3D4', fontSize: 10, marginTop: 4 },
    completeButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, backgroundColor: '#168452', minHeight: 41, borderRadius: 11, marginTop: 14 },
    completeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '800' },
    queueHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
    sectionTitle: { color: COLORS.textPrimary, fontSize: 17, fontWeight: '900' },
    sectionSub: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 },
    patientCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 15, padding: 12, marginBottom: 9 },
    position: { width: 33, height: 33, borderRadius: 11, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    positionText: { color: COLORS.primary, fontSize: 13, fontWeight: '900' },
    patientInfo: { flex: 1 },
    patientName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
    patientMeta: { color: COLORS.textSecondary, fontSize: 9, marginTop: 4 },
    urgentTag: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 5 },
    urgentText: { color: '#B83B55', fontSize: 9, fontWeight: '800' },
    callButton: { flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: COLORS.primary, borderRadius: 9, paddingHorizontal: 10, paddingVertical: 9 },
    callText: { color: '#FFFFFF', fontSize: 9, fontWeight: '800' },
    emptyCard: { alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 17, padding: 25, borderWidth: 1, borderColor: COLORS.border },
    emptyTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '800', marginTop: 10, marginBottom: 5 },
    muted: { color: COLORS.textSecondary, fontSize: 11, textAlign: 'center', lineHeight: 17, marginTop: 7 },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
    pressed: { opacity: 0.8, transform: [{ scale: 0.98 }] },
    modalBackdrop: { flex: 1, backgroundColor: '#071D26A8', justifyContent: 'flex-end' },
    modalCard: { backgroundColor: COLORS.surface, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 21, paddingBottom: 32 },
    modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
    modalTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '900' },
    modalSub: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 },
    fieldLabel: { color: COLORS.textPrimary, fontSize: 11, fontWeight: '800', marginTop: 13, marginBottom: 7 },
    input: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 11, minHeight: 44, paddingHorizontal: 12, color: COLORS.textPrimary, fontSize: 12 },
    departmentScroll: { maxHeight: 42 },
    departmentChip: { borderWidth: 1, borderColor: COLORS.border, borderRadius: 99, paddingHorizontal: 13, paddingVertical: 9, marginRight: 7 },
    departmentChipActive: { backgroundColor: COLORS.primaryTint, borderColor: COLORS.primary },
    departmentChipText: { color: COLORS.textSecondary, fontSize: 10, fontWeight: '700' },
    departmentChipTextActive: { color: COLORS.primary },
    priorityRow: { flexDirection: 'row', gap: 8 },
    priorityButton: { flex: 1, alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 10, padding: 11 },
    prioritySelected: { backgroundColor: COLORS.primaryTint, borderColor: COLORS.primary },
    priorityUrgent: { backgroundColor: '#FFF2F4', borderColor: '#E8A0AD' },
    priorityText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '800' },
    priorityTextSelected: { color: COLORS.primary },
    priorityUrgentText: { color: '#B83B55' },
    submitButton: { minHeight: 47, borderRadius: 12, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', marginTop: 19 },
    submitText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
    disabled: { opacity: 0.5 },
});
