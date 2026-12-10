import { useCallback, useEffect, useState } from 'react';
import { router, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View, ImageBackground } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';

const ProfileScreen = () => {
    const [focusKey, setFocusKey] = useState(0);
    useFocusEffect(useCallback(() => { setFocusKey((value) => value + 1); }, []));
    const { user, signOut, updateMedicalId, isSubmitting } = useAuthStore();
    const [bloodGroup, setBloodGroup] = useState(user?.medicalInfo?.bloodGroup || '');
    const [allergies, setAllergies] = useState(user?.medicalInfo?.allergies || '');
    const [emergencyContact, setEmergencyContact] = useState(user?.medicalInfo?.emergencyContact || '');

    useEffect(() => {
        setBloodGroup(user?.medicalInfo?.bloodGroup || '');
        setAllergies(user?.medicalInfo?.allergies || '');
        setEmergencyContact(user?.medicalInfo?.emergencyContact || '');
    }, [user]);

    const saveMedicalId = async () => {
        await updateMedicalId({ bloodGroup: bloodGroup.trim(), allergies: allergies.trim(), emergencyContact: emergencyContact.trim() });
    };

    const confirmSignOut = async () => {
        await signOut();
        router.replace('/(auth)/welcome');
    };

    const initial = (user?.fullName || 'P').charAt(0).toUpperCase();

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <Animated.View entering={FadeInDown.duration(520).springify()} key={`profile-header-${focusKey}`} style={styles.profileBanner}>
                    <ImageBackground source={{ uri: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=85' }} style={styles.profileBannerImage} imageStyle={styles.profileBannerRadius}>
                        <View style={styles.profileBannerShade} />
                        <Text style={styles.profileBannerTitle}>Your health profile</Text>
                        <Text style={styles.profileBannerSub}>Your details, all in one place.</Text>
                    </ImageBackground>
                </Animated.View>

                <Animated.View entering={FadeInDown.delay(80).duration(450)} key={`profile-identity-${focusKey}`} style={styles.identityCard}>
                    <View style={styles.avatar}><Text style={styles.avatarText}>{initial}</Text></View>
                    <View style={styles.identityInfo}>
                        <Text style={styles.name}>{user?.fullName || 'CareQueue patient'}</Text>
                        <Text style={styles.email}>{user?.email || 'Email not available'}</Text>
                        <View style={styles.patientTag}><Ionicons name="shield-checkmark" size={12} color="#168452" /><Text style={styles.patientTagText}>PATIENT ACCOUNT</Text></View>
                    </View>
                    <Ionicons name="person-circle-outline" size={24} color={COLORS.primary} />
                </Animated.View>

                <Animated.View key={`profile-details-${focusKey}`} entering={FadeInDown.delay(150).duration(550).springify()} style={styles.section}>
                    <View style={styles.sectionTitleRow}><View><Text style={styles.sectionTitle}>Personal details</Text><Text style={styles.sectionSub}>Your registered contact information</Text></View><Ionicons name="person-outline" size={20} color={COLORS.primary} /></View>
                    <InfoRow icon="mail-outline" label="Email address" value={user?.email || '—'} />
                    <InfoRow icon="call-outline" label="Phone number" value={user?.phone || '—'} />
                </Animated.View>

                <Animated.View key={`profile-medical-${focusKey}`} entering={FadeInDown.delay(260).duration(600).springify()} style={styles.section}>
                    <View style={styles.sectionTitleRow}><View><Text style={styles.sectionTitle}>Emergency Medical ID</Text><Text style={styles.sectionSub}>Keep this information current for your safety.</Text></View><View style={styles.medicalIcon}><Ionicons name="medical" size={17} color="#FFFFFF" /></View></View>
                    <View style={styles.medicalBanner}><Ionicons name="heart" size={16} color="#FFFFFF" /><Text style={styles.medicalBannerText}>EMERGENCY INFORMATION</Text></View>
                    <Text style={styles.fieldLabel}>Blood group</Text>
                    <TextInput value={bloodGroup} onChangeText={setBloodGroup} placeholder="e.g. O+" placeholderTextColor="#98A6AD" style={styles.input} autoCapitalize="characters" />
                    <Text style={styles.fieldLabel}>Known allergies</Text>
                    <TextInput value={allergies} onChangeText={setAllergies} placeholder="List allergies or write None" placeholderTextColor="#98A6AD" style={[styles.input, styles.multiline]} multiline numberOfLines={3} textAlignVertical="top" />
                    <Text style={styles.fieldLabel}>Emergency contact</Text>
                    <TextInput value={emergencyContact} onChangeText={setEmergencyContact} placeholder="Name and phone number" placeholderTextColor="#98A6AD" style={styles.input} />
                    <Pressable onPress={() => void saveMedicalId()} disabled={isSubmitting} style={({ pressed }) => [styles.saveButton, pressed && styles.pressed, isSubmitting && styles.disabled]}>
                        <Ionicons name="save-outline" size={17} color="#FFFFFF" /><Text style={styles.saveText}>{isSubmitting ? 'Saving details…' : 'Save medical ID'}</Text>
                    </Pressable>
                    <Text style={styles.privacyNote}><Ionicons name="lock-closed-outline" size={12} color={COLORS.textSecondary} /> Only share accurate information. This does not replace professional medical advice.</Text>
                </Animated.View>

                <Pressable onPress={confirmSignOut} style={({ pressed }) => [styles.signOutButton, pressed && styles.pressed]}>
                    <Ionicons name="log-out-outline" size={18} color="#C23D52" /><Text style={styles.signOutText}>Sign out</Text>
                </Pressable>
                <Text style={styles.version}>CareQueue · Patient experience</Text>
            </ScrollView>
        </SafeAreaView>
    );
};

function InfoRow({ icon, label, value }: { icon: keyof typeof Ionicons.glyphMap; label: string; value: string }) {
    return <View style={styles.infoRow}><View style={styles.infoIcon}><Ionicons name={icon} size={17} color={COLORS.primary} /></View><View style={styles.infoCopy}><Text style={styles.infoLabel}>{label}</Text><Text style={styles.infoValue}>{value}</Text></View></View>;
}

export default ProfileScreen;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: COLORS.background },
    content: { padding: SPACING.md, paddingBottom: 35 },
    profileBanner: { borderRadius: 20, overflow: 'hidden', marginBottom: 17 },\n    profileBannerImage: { height: 130, justifyContent: 'flex-end', padding: 16 },\n    profileBannerRadius: { borderRadius: 20 },\n    profileBannerShade: { ...StyleSheet.absoluteFillObject, backgroundColor: '#092A3A88' },\n    profileBannerTitle: { color: '#FFFFFF', fontSize: 21, fontWeight: '900' },\n    profileBannerSub: { color: '#E7F2F6', fontSize: 10, marginTop: 5 },



    identityCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, padding: 17, borderRadius: 19, borderWidth: 1, borderColor: COLORS.border, marginBottom: 15 },
    avatar: { width: 54, height: 54, borderRadius: 18, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginRight: 13 },
    avatarText: { color: COLORS.primary, fontSize: 24, fontWeight: '900' },
    identityInfo: { flex: 1 },
    name: { color: COLORS.textPrimary, fontSize: 16, fontWeight: '800' },
    email: { color: COLORS.textSecondary, fontSize: 11, marginTop: 4 },
    patientTag: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 7 },
    patientTagText: { color: '#168452', fontSize: 9, fontWeight: '800', letterSpacing: 0.8 },
    section: { backgroundColor: COLORS.surface, borderRadius: 19, borderWidth: 1, borderColor: COLORS.border, padding: 17, marginBottom: 15 },
    sectionTitleRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 15 },
    sectionTitle: { color: COLORS.textPrimary, fontSize: 15, fontWeight: '800' },
    sectionSub: { color: COLORS.textSecondary, fontSize: 10, marginTop: 4, lineHeight: 15 },
    infoRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10, borderTopWidth: 1, borderTopColor: '#EFF3F5' },
    infoIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.primaryTint, alignItems: 'center', justifyContent: 'center', marginRight: 11 },
    infoCopy: { flex: 1 },
    infoLabel: { color: COLORS.textSecondary, fontSize: 10 },
    infoValue: { color: COLORS.textPrimary, fontSize: 13, fontWeight: '700', marginTop: 3 },
    medicalIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center' },
    medicalBanner: { flexDirection: 'row', alignItems: 'center', gap: 7, backgroundColor: '#B84B61', borderRadius: 10, padding: 10, marginBottom: 14 },
    medicalBannerText: { color: '#FFFFFF', fontSize: 9, fontWeight: '900', letterSpacing: 1 },
    fieldLabel: { color: COLORS.textPrimary, fontSize: 11, fontWeight: '700', marginBottom: 7, marginTop: 10 },
    input: { minHeight: 46, borderWidth: 1, borderColor: COLORS.border, borderRadius: 11, paddingHorizontal: 12, color: COLORS.textPrimary, backgroundColor: '#FBFCFD', fontSize: 13 },
    multiline: { minHeight: 78, paddingTop: 12 },
    saveButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, minHeight: 47, borderRadius: 12, backgroundColor: COLORS.primary, marginTop: 17 },
    saveText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
    disabled: { opacity: 0.55 },
    pressed: { opacity: 0.78, transform: [{ scale: 0.985 }] },
    privacyNote: { color: COLORS.textSecondary, fontSize: 9, lineHeight: 15, marginTop: 12 },
    signOutButton: { minHeight: 48, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#FFF0F2', borderRadius: 13, marginTop: 3 },
    signOutText: { color: '#C23D52', fontWeight: '800', fontSize: 13 },
    version: { color: '#9AA8AD', textAlign: 'center', fontSize: 10, marginTop: 17 },
});
