import { useCallback, useEffect, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { ActivityIndicator, Pressable, StyleSheet, Switch, Text, View, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { COLORS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useHospitalStore } from '@/store/useHospitalStore';

const HospitalSettingsScreen = () => {
    const [focusKey, setFocusKey] = useState(0);
    useFocusEffect(useCallback(() => { setFocusKey((value) => value + 1); }, []));
    const { user, signOut } = useAuthStore();
    const hospitalId = typeof user?.hospitalId === 'string' ? user.hospitalId : user?.hospitalId?._id || '';
    const { selectedHospital, isLoading, isSavingSettings, fetchHospitalDetails, updateHospitalSettings } = useHospitalStore();
    const [accepting, setAccepting] = useState(true);
    const [consultationMins, setConsultationMins] = useState(15);

    useEffect(() => { if (hospitalId) void fetchHospitalDetails(hospitalId); }, [hospitalId, fetchHospitalDetails]);
    useEffect(() => {
        if (selectedHospital) {
            setAccepting(selectedHospital.isAcceptingPatients);
            setConsultationMins(selectedHospital.avgConsultationMins || 15);
        }
    }, [selectedHospital]);

    const save = async () => {
        if (!hospitalId) return;
        await updateHospitalSettings(hospitalId, { isAcceptingPatients: accepting, avgConsultationMins: consultationMins });
    };

    const signOutConfirm = async () => {
        await signOut();
        router.replace('/(auth)/welcome');
    };

    if (!hospitalId) return <SafeAreaView style={styles.safeArea}><View style={styles.center}><Ionicons name="business-outline" size={32} color={COLORS.primary} /><Text style={styles.title}>No hospital assigned</Text></View></SafeAreaView>;
    if (isLoading && !selectedHospital) return <SafeAreaView style={styles.safeArea}><View style={styles.center}><ActivityIndicator color={COLORS.primary} /><Text style={styles.muted}>Loading hospital settings…</Text></View></SafeAreaView>;

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <View style={styles.content}>
                <Animated.View entering={FadeInDown.duration(520).springify()} key={`settings-header-${focusKey}`} style={styles.settingsBanner}>
                    <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1586773860418-d37222d8fce3?auto=format&fit=crop&w=1000&q=85' }} style={styles.settingsBannerImage} imageStyle={styles.settingsBannerRadius}>
                        <View style={styles.settingsBannerShade} />
                        <Text style={styles.settingsBannerTitle}>Hospital settings</Text>
                        <Text style={styles.settingsBannerSub}>{selectedHospital?.name || 'Manage your facility.'}</Text>
                    </ImageBackground>
                </Animated.View>
                <Animated.View entering={FadeInDown.delay(90).duration(420)} key={`settings-card-${focusKey}`} style={styles.settingCard}>
                    <View style={styles.settingIcon}><Ionicons name="people-outline" size={21} color={COLORS.primary} /></View>
                    <View style={styles.settingCopy}><Text style={styles.settingTitle}>Accepting new patients</Text><Text style={styles.settingSub}>Control whether patients can join your digital queue.</Text></View>
                    <Switch value={accepting} onValueChange={setAccepting} trackColor={{ false: '#D5DEE2', true: '#9BDCCB' }} thumbColor={accepting ? '#168452' : '#FFFFFF'} />
                    <View style={[styles.statusBanner, accepting ? styles.openBanner : styles.closedBanner]}><View style={[styles.statusDot, accepting ? styles.openDot : styles.closedDot]} /><Text style={[styles.statusBannerText, accepting ? styles.openText : styles.closedText]}>{accepting ? 'Your queue is open to new bookings' : 'New digital bookings are paused'}</Text></View>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(170).duration(420)} style={styles.settingCard}>
                    <View style={styles.settingIcon}><Ionicons name="time-outline" size={21} color={COLORS.primary} /></View>
                    <Text style={styles.settingTitle}>Average consultation time</Text>
                    <Text style={styles.settingSub}>Used to estimate patient waiting times.</Text>
                    <View style={styles.stepper}>
                        <Pressable onPress={() => setConsultationMins((value) => Math.max(5, value - 5))} style={styles.stepButton}><Ionicons name="remove" size={20} color={COLORS.primary} /></Pressable>
                        <View style={styles.stepValueWrap}><Text style={styles.stepValue}>{consultationMins}</Text><Text style={styles.stepUnit}>minutes</Text></View>
                        <Pressable onPress={() => setConsultationMins((value) => Math.min(120, value + 5))} style={styles.stepButton}><Ionicons name="add" size={20} color={COLORS.primary} /></Pressable>
                    </View>
                    <Text style={styles.helper}>Adjust in 5-minute increments. Range: 5–120 minutes.</Text>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(240).duration(420)} style={styles.infoCard}>
                    <Ionicons name="information-circle-outline" size={19} color={COLORS.primary} /><Text style={styles.infoText}>Changes affect new queue estimates and whether patients can book a place. Existing queue entries remain visible to your team.</Text>
                </Animated.View>
                <Pressable disabled={isSavingSettings} onPress={() => void save()} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, isSavingSettings && styles.disabled]}>{isSavingSettings ? <ActivityIndicator color="#FFFFFF" /> : <><Ionicons name="save-outline" size={17} color="#FFFFFF" /><Text style={styles.saveText}>Save hospital settings</Text></>}</Pressable>
                <Pressable onPress={signOutConfirm} style={styles.signOut}><Ionicons name="log-out-outline" size={17} color="#C23D52" /><Text style={styles.signOutText}>Sign out</Text></Pressable>
            </View>
        </SafeAreaView>
    );
};

export default HospitalSettingsScreen;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.background },
    content: { flex: 1, padding: SPACING.md },
    settingsBanner: { borderRadius: 20, overflow: 'hidden', marginBottom: 17 },\n    settingsBannerImage: { height: 132, justifyContent: 'flex-end', padding: 16 },\n    settingsBannerRadius: { borderRadius: 20 },\n    settingsBannerShade: { ...StyleSheet.absoluteFillObject, backgroundColor: '#092A3A99' },\n    settingsBannerTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },\n    settingsBannerSub: { color: '#E7F2F6', fontSize: 10, marginTop: 5 },



    settingCard: { backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, borderRadius: 18, padding: 17, marginBottom: 13 },
    settingIcon: { width: 40, height: 40, borderRadius: 13, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
    settingCopy: { marginBottom: 11 },
    settingTitle: { color: COLORS.textPrimary, fontSize: 14, fontWeight: '900' },
    settingSub: { color: COLORS.textSecondary, fontSize: 10, lineHeight: 15, marginTop: 4 },
    statusBanner: { flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 10, padding: 10, marginTop: 14 },
    openBanner: { backgroundColor: '#E6F7EF' },
    closedBanner: { backgroundColor: '#FCECEF' },
    statusDot: { width: 7, height: 7, borderRadius: 5 },
    openDot: { backgroundColor: '#168452' },
    closedDot: { backgroundColor: '#B83B55' },
    statusBannerText: { fontSize: 10, fontWeight: '800' },
    openText: { color: '#168452' },
    closedText: { color: '#B83B55' },
    stepper: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 25, marginTop: 18 },
    stepButton: { width: 43, height: 43, borderRadius: 14, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center' },
    stepValueWrap: { alignItems: 'center', minWidth: 75 },
    stepValue: { color: COLORS.textPrimary, fontSize: 32, fontWeight: '900' },
    stepUnit: { color: COLORS.textSecondary, fontSize: 10, marginTop: -2 },
    helper: { color: COLORS.textSecondary, fontSize: 9, textAlign: 'center', marginTop: 13 },
    infoCard: { flexDirection: 'row', alignItems: 'flex-start', gap: 9, backgroundColor: COLORS.primaryTint, borderRadius: 14, padding: 13, marginTop: 2 },
    infoText: { color: COLORS.textSecondary, fontSize: 10, lineHeight: 16, flex: 1 },
    saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 48, borderRadius: 13, backgroundColor: COLORS.primary, marginTop: 17 },
    saveText: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
    pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] },
    disabled: { opacity: 0.55 },
    signOut: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, marginTop: 13, padding: 10 },
    signOutText: { color: '#C23D52', fontSize: 11, fontWeight: '800' },
    center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 30 },
    muted: { color: COLORS.textSecondary, fontSize: 11, marginTop: 10 },
});
