import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, TextInput, View, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect, useLocalSearchParams } from 'expo-router';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useHospitalStore } from '@/store/useHospitalStore';
import { useQueueStore } from '@/store/useQueueStore';
import type { QueueUrgency } from '@/types';

const HospitalDetailsScreen = () => {
    const [focusKey, setFocusKey] = useState(0);
    useFocusEffect(useCallback(() => { setFocusKey((value) => value + 1); }, []));
    const { id } = useLocalSearchParams<{ id: string }>();
    const { selectedHospital, isLoading, fetchHospitalDetails } = useHospitalStore();
    const { joinQueue, isSubmitting, activePass } = useQueueStore();
    const [department, setDepartment] = useState('');
    const [urgency, setUrgency] = useState<QueueUrgency>('standard');
    const [symptomNote, setSymptomNote] = useState('');

    useEffect(() => { if (id) void fetchHospitalDetails(id); }, [id, fetchHospitalDetails]);

    useEffect(() => {
        if (selectedHospital?.departments?.length && !department) setDepartment(selectedHospital.departments[0]);
    }, [selectedHospital, department]);

    const handleJoinQueue = async () => {
        if (!id || !department || !selectedHospital?.isAcceptingPatients) return;
        const success = await joinQueue({ hospitalId: id, department, urgency, symptomNote: symptomNote.trim() });
        if (success) router.replace('/(patient)/(tabs)/my-queue');
    };

    if (isLoading && !selectedHospital) {
        return <SafeAreaView style={styles.safeArea}><View style={styles.loading}><ActivityIndicator color={COLORS.primary} size="large" /><Text style={styles.loadingText}>Loading hospital details…</Text></View></SafeAreaView>;
    }
    if (!selectedHospital) {
        return <SafeAreaView style={styles.safeArea}><View style={styles.loading}><Ionicons name="alert-circle-outline" size={36} color={COLORS.textSecondary} /><Text style={styles.loadingTitle}>Hospital unavailable</Text><Text style={styles.loadingText}>We couldn’t load this facility. Please try again.</Text><Pressable onPress={() => router.back()} style={styles.backButton}><Text style={styles.backText}>Go back</Text></Pressable></View></SafeAreaView>;
    }

    const hospital = selectedHospital;
    const congestion = hospital.congestionLevel === 'low' ? { label: 'Light queue', color: '#168452', bg: '#E6F7EF' } : hospital.congestionLevel === 'moderate' ? { label: 'Moderate queue', color: '#A36A00', bg: '#FFF4D9' } : { label: 'Busy queue', color: '#B83B55', bg: '#FCECEF' };

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
                <Pressable onPress={() => router.back()} style={styles.backLink}><Ionicons name="arrow-back" size={19} color={COLORS.textPrimary} /><Text style={styles.backLinkText}>Back to hospitals</Text></Pressable>

                <Animated.View key={`hospital-hero-${focusKey}`} entering={FadeInDown.duration(650).springify()} layout={Layout.springify()} style={styles.hero}>
                    <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1538108149393-fbbd81895907?auto=format&fit=crop&w=1200&q=85' }} style={styles.heroPhoto} imageStyle={styles.heroPhotoRadius}>
                        <View style={styles.heroPhotoShade} />
                    <View style={styles.heroIcon}><Ionicons name="business" size={30} color="#FFFFFF" /></View>
                    <View style={styles.openTag}><View style={[styles.openDot, !hospital.isAcceptingPatients && styles.closedDot]} /><Text style={[styles.openText, !hospital.isAcceptingPatients && styles.closedText]}>{hospital.isAcceptingPatients ? 'ACCEPTING PATIENTS' : 'NOT ACCEPTING'}</Text></View>
                    <Text style={styles.hospitalName}>{hospital.name}</Text>
                    <View style={styles.addressRow}><Ionicons name="location-outline" size={15} color="#D5E8EB" /><Text style={styles.address}>{hospital.address || hospital.city}</Text></View>
                    <View style={styles.heroStats}>
                        <View style={styles.heroStat}><Text style={styles.heroStatValue}>{hospital.waitingCount ?? 0}</Text><Text style={styles.heroStatLabel}>Waiting now</Text></View>
                        <View style={styles.heroDivider} />
                        <View style={styles.heroStat}><Text style={styles.heroStatValue}>{hospital.estimatedWaitMins ?? 0}<Text style={styles.heroStatUnit}> min</Text></Text><Text style={styles.heroStatLabel}>Estimated wait</Text></View>
                        <View style={styles.heroDivider} />
                        <View style={styles.heroStat}><Text style={styles.heroStatValue}>{hospital.distanceKm == null ? '—' : hospital.distanceKm.toFixed(1)}<Text style={styles.heroStatUnit}>{hospital.distanceKm == null ? '' : ' km'}</Text></Text><Text style={styles.heroStatLabel}>Distance</Text></View>
                    </View>
                    </ImageBackground>
                </Animated.View>

                <Animated.View key={`hospital-queue-${focusKey}`} entering={FadeInDown.delay(160).duration(650).springify()} layout={Layout.springify()} style={styles.queueSection}>
                    <View style={styles.sectionHeading}><View><Text style={styles.sectionTitle}>Department queues</Text><Text style={styles.sectionSub}>Choose where you need to be seen.</Text></View><View style={[styles.congestionTag, { backgroundColor: congestion.bg }]}><Text style={[styles.congestionText, { color: congestion.color }]}>{congestion.label}</Text></View></View>
                    {hospital.departmentQueues?.length ? hospital.departmentQueues.map((item) => {
                        const selected = department === item.department;
                        return <Pressable key={item.department} onPress={() => setDepartment(item.department)} style={({ pressed }) => [styles.departmentCard, selected && styles.departmentSelected, pressed && styles.departmentPressed]}>
                            <View style={[styles.radio, selected && styles.radioSelected]}>{selected && <View style={styles.radioInner} />}</View>
                            <View style={styles.departmentInfo}><Text style={styles.departmentName}>{item.department}</Text><Text style={styles.departmentMeta}>{item.waitingCount} people waiting · about {item.estimatedWaitMins} min</Text></View>
                            <Ionicons name="people-outline" size={19} color={selected ? COLORS.primary : COLORS.textSecondary} />
                        </Pressable>;
                    }) : hospital.departments?.map((name) => (
                        <Pressable key={name} onPress={() => setDepartment(name)} style={({ pressed }) => [styles.departmentCard, department === name && styles.departmentSelected, pressed && styles.departmentPressed]}>
                            <View style={[styles.radio, department === name && styles.radioSelected]}>{department === name && <View style={styles.radioInner} />}</View>
                            <View style={styles.departmentInfo}><Text style={styles.departmentName}>{name}</Text><Text style={styles.departmentMeta}>Queue estimate available after selection</Text></View>
                        </Pressable>
                    ))}

                    <Text style={styles.formLabel}>How urgent is your visit?</Text>
                    <View style={styles.urgencyRow}>
                        <Pressable onPress={() => setUrgency('standard')} style={[styles.urgencyOption, urgency === 'standard' && styles.urgencyStandardSelected]}><Ionicons name="calendar-outline" size={17} color={urgency === 'standard' ? COLORS.primary : COLORS.textSecondary} /><Text style={[styles.urgencyText, urgency === 'standard' && styles.urgencySelectedText]}>Standard</Text></Pressable>
                        <Pressable onPress={() => setUrgency('urgent')} style={[styles.urgencyOption, urgency === 'urgent' && styles.urgencyUrgentSelected]}><Ionicons name="alert-circle-outline" size={17} color={urgency === 'urgent' ? '#B83B55' : COLORS.textSecondary} /><Text style={[styles.urgencyText, urgency === 'urgent' && styles.urgencyUrgentText]}>Urgent</Text></Pressable>
                    </View>
                    <Text style={styles.urgentNote}>If this is a life-threatening emergency, seek immediate emergency care instead of waiting in a digital queue.</Text>

                    <Text style={styles.formLabel}>Reason for visit <Text style={styles.optional}>(optional)</Text></Text>
                    <TextInput value={symptomNote} onChangeText={setSymptomNote} placeholder="Briefly describe what you need help with…" placeholderTextColor="#98A6AD" style={styles.noteInput} multiline numberOfLines={3} textAlignVertical="top" maxLength={240} />
                    <Text style={styles.charCount}>{symptomNote.length}/240</Text>

                    {activePass && <View style={styles.activeNotice}><Ionicons name="ticket" size={17} color={COLORS.primary} /><Text style={styles.activeNoticeText}>You already have an active queue pass. Joining another queue may not be available.</Text></View>}
                    <Pressable disabled={isSubmitting || !hospital.isAcceptingPatients || !!activePass || !department} onPress={() => void handleJoinQueue()} style={({ pressed }) => [styles.joinButton, pressed && styles.joinPressed, (isSubmitting || !hospital.isAcceptingPatients || !!activePass) && styles.joinDisabled]}>
                        {isSubmitting ? <ActivityIndicator color="#FFFFFF" /> : <><Text style={styles.joinText}>{!hospital.isAcceptingPatients ? 'Queue currently unavailable' : activePass ? 'Active queue already exists' : 'Join this queue'}</Text><Ionicons name="arrow-forward" size={18} color="#FFFFFF" /></>}
                    </Pressable>
                    <Text style={styles.secureNote}><Ionicons name="lock-closed-outline" size={12} color={COLORS.textSecondary} /> Your booking is sent securely to the hospital queue.</Text>
                </Animated.View>
            </ScrollView>
        </SafeAreaView>
    );
};

export default HospitalDetailsScreen;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: SPACING.md, paddingBottom: 36 },
    backLink: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingVertical: 8, marginBottom: 13 },
    backLinkText: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '700' },
    hero: { backgroundColor: '#163E4B', borderRadius: 23, overflow: 'hidden' },
    heroPhoto: { padding: 20, minHeight: 235, justifyContent: 'flex-end' },
    heroPhotoRadius: { borderRadius: 23 },
    heroPhotoShade: { ...StyleSheet.absoluteFillObject, backgroundColor: '#0A2D3BBF' },
    heroIcon: { width: 55, height: 55, borderRadius: 17, backgroundColor: '#FFFFFF20', alignItems: 'center', justifyContent: 'center', marginBottom: 15 },
    openTag: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 6, backgroundColor: '#FFFFFF18', borderRadius: 99, paddingHorizontal: 10, paddingVertical: 6, position: 'absolute', top: 23, right: 18 },
    openDot: { width: 6, height: 6, borderRadius: 4, backgroundColor: '#70E0B4' },
    closedDot: { backgroundColor: '#FF9DAB' },
    openText: { color: '#A8E8D1', fontSize: 8, fontWeight: '900', letterSpacing: 0.7 },
    closedText: { color: '#FFD2D8' },
    hospitalName: { color: '#FFFFFF', fontSize: 23, fontWeight: '900', letterSpacing: -0.5 },
    addressRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7 },
    address: { color: '#D5E8EB', fontSize: 11, flex: 1 },
    heroStats: { flexDirection: 'row', marginTop: 22, paddingTop: 17, borderTopWidth: 1, borderTopColor: '#FFFFFF25' },
    heroStat: { flex: 1 },
    heroStatValue: { color: '#FFFFFF', fontSize: 22, fontWeight: '900' },
    heroStatUnit: { color: '#D5E8EB', fontSize: 10, fontWeight: '600' },
    heroStatLabel: { color: '#B7D3D4', fontSize: 9, marginTop: 4 },
    heroDivider: { width: 1, backgroundColor: '#FFFFFF25', marginHorizontal: 10 },
    queueSection: { backgroundColor: COLORS.surface, borderRadius: 21, padding: 17, borderWidth: 1, borderColor: COLORS.border, marginTop: 17 },
    sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    sectionTitle: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
    sectionSub: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4 },
    congestionTag: { borderRadius: 99, paddingHorizontal: 9, paddingVertical: 6 },
    congestionText: { fontSize: 9, fontWeight: '800' },
    departmentCard: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: COLORS.border, borderRadius: 13, padding: 12, marginBottom: 8 },
    departmentPressed: { transform: [{ scale: 0.985 }], opacity: 0.88 },
    departmentSelected: { borderColor: COLORS.primary, backgroundColor: '#EFF8FE' },
    radio: { width: 18, height: 18, borderRadius: 10, borderWidth: 1.5, borderColor: '#A8B7BE', alignItems: 'center', justifyContent: 'center', marginRight: 10 },
    radioSelected: { borderColor: COLORS.primary },
    radioInner: { width: 9, height: 9, borderRadius: 5, backgroundColor: COLORS.primary },
    departmentInfo: { flex: 1 },
    departmentName: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800' },
    departmentMeta: { color: COLORS.textSecondary, fontSize: 9, marginTop: 4 },
    formLabel: { color: COLORS.textPrimary, fontSize: 12, fontWeight: '800', marginTop: 18, marginBottom: 9 },
    urgencyRow: { flexDirection: 'row', gap: 9 },
    urgencyOption: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, minHeight: 45 },
    urgencyStandardSelected: { borderColor: COLORS.primary, backgroundColor: '#EFF8FE' },
    urgencyUrgentSelected: { borderColor: '#E8A0AD', backgroundColor: '#FFF2F4' },
    urgencyText: { color: COLORS.textSecondary, fontSize: 11, fontWeight: '700' },
    urgencySelectedText: { color: COLORS.primary },
    urgencyUrgentText: { color: '#B83B55' },
    urgentNote: { color: '#A36A00', fontSize: 9, lineHeight: 14, marginTop: 9 },
    optional: { color: COLORS.textSecondary, fontWeight: '500' },
    noteInput: { minHeight: 78, borderWidth: 1, borderColor: COLORS.border, borderRadius: 12, padding: 12, color: COLORS.textPrimary, backgroundColor: '#FBFCFD', fontSize: 11 },
    charCount: { color: COLORS.textSecondary, fontSize: 9, textAlign: 'right', marginTop: 4 },
    activeNotice: { flexDirection: 'row', alignItems: 'center', gap: 8, backgroundColor: COLORS.primaryTint, borderRadius: 10, padding: 10, marginTop: 13 },
    activeNoticeText: { color: COLORS.textPrimary, fontSize: 10, lineHeight: 15, flex: 1 },
    joinButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 9, minHeight: 49, backgroundColor: COLORS.primary, borderRadius: 13, marginTop: 18 },
    joinPressed: { opacity: 0.8, transform: [{ scale: 0.99 }] },
    joinDisabled: { opacity: 0.5 },
    joinText: { color: '#FFFFFF', fontSize: 13, fontWeight: '900' },
    secureNote: { color: COLORS.textSecondary, fontSize: 9, textAlign: 'center', marginTop: 11 },
    loading: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 28 },
    loadingText: { color: COLORS.textSecondary, fontSize: 12, marginTop: 12, textAlign: 'center' },
    loadingTitle: { color: COLORS.textPrimary, fontSize: 18, fontWeight: '800', marginTop: 12 },
    backButton: { backgroundColor: COLORS.primary, borderRadius: 11, paddingHorizontal: 18, paddingVertical: 11, marginTop: 17 },
    backText: { color: '#FFFFFF', fontWeight: '800', fontSize: 12 },
});
