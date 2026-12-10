import { useEffect } from 'react';
import {
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    View,
    useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming,
} from 'react-native-reanimated';
import { COLORS, RADIUS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useHospitalStore } from '@/store/useHospitalStore';

const LOOP = { duration: 1900, easing: Easing.inOut(Easing.sin) };

function WaitingPerson({
    left,
    bottom,
    tone,
    shirt,
    delay = 0,
    phone = false,
}: {
    left: number;
    bottom: number;
    tone: string;
    shirt: string;
    delay?: number;
    phone?: boolean;
}) {
    const bob = useSharedValue(0);
    const lean = useSharedValue(0);

    useEffect(() => {
        bob.value = withRepeat(
            withSequence(
                withTiming(-3, { ...LOOP, duration: LOOP.duration + delay }),
                withTiming(0, { ...LOOP, duration: LOOP.duration + delay }),
            ),
            -1,
            true,
        );
        lean.value = withRepeat(
            withSequence(
                withTiming(phone ? 5 : -3, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
                withTiming(0, { duration: 2400, easing: Easing.inOut(Easing.sin) }),
            ),
            -1,
            true,
        );
    }, [bob, delay, lean, phone]);

    const bodyStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: bob.value }, { rotate: `${lean.value}deg` }],
    }));

    return (
        <Animated.View style={[styles.person, { left, bottom }, bodyStyle]}>
            <View style={[styles.head, { backgroundColor: tone }]}>
                <View style={styles.hair} />
                <View style={styles.face}>
                    <View style={styles.eyes}>
                        <View style={styles.eye} />
                        <View style={styles.eye} />
                    </View>
                    <View style={styles.smile} />
                </View>
            </View>
            <View style={[styles.body, { backgroundColor: shirt }]}>
                {phone ? (
                    <View style={styles.phone}>
                        <View style={styles.phoneScreen} />
                    </View>
                ) : (
                    <View style={styles.shirtDetail} />
                )}
            </View>
            <View style={styles.legs}>
                <View style={styles.leg} />
                <View style={styles.leg} />
            </View>
        </Animated.View>
    );
}

function WaitingRoomScene() {
    const { width } = useWindowDimensions();
    const roomWidth = Math.min(width - SPACING.md * 2, 460);
    const pulse = useSharedValue(0);
    const float = useSharedValue(0);

    useEffect(() => {
        pulse.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 1100 }),
                withTiming(0, { duration: 1100 }),
            ),
            -1,
            false,
        );
        float.value = withRepeat(
            withSequence(
                withTiming(-5, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
                withTiming(0, { duration: 1800, easing: Easing.inOut(Easing.sin) }),
            ),
            -1,
            true,
        );
    }, [float, pulse]);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: 0.55 + pulse.value * 0.45,
        transform: [{ scale: 0.94 + pulse.value * 0.06 }],
    }));
    const floatStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: float.value }],
    }));

    return (
        <View style={[styles.scene, { width: roomWidth }]}>
            <View style={styles.sceneHeader}>
                <View style={styles.sceneHeaderLeft}>
                    <View style={styles.liveDot} />
                    <Text style={styles.sceneEyebrow}>CAREQUEUE LOBBY</Text>
                </View>
                <View style={styles.livePill}>
                    <Text style={styles.liveText}>LIVE SCENE</Text>
                </View>
            </View>

            <View style={styles.window}>
                <View style={styles.windowCrossbar} />
                <View style={styles.windowSill} />
                <View style={styles.plant}>
                    <View style={styles.plantLeafOne} />
                    <View style={styles.plantLeafTwo} />
                    <View style={styles.plantPot} />
                </View>
                <Animated.View style={[styles.wallClock, pulseStyle]}>
                    <View style={styles.clockHand} />
                    <View style={styles.clockHandShort} />
                </Animated.View>
                <View style={styles.reception}>
                    <View style={styles.receptionSign}>
                        <Ionicons name="medical" size={13} color="#FFFFFF" />
                        <Text style={styles.receptionSignText}>RECEPTION</Text>
                    </View>
                    <View style={styles.receptionDesk}>
                        <View style={styles.receptionTop} />
                        <View style={styles.receptionFront} />
                    </View>
                    <Animated.View style={[styles.receptionist, floatStyle]}>
                        <View style={styles.receptionistHead} />
                        <View style={styles.receptionistBody} />
                    </Animated.View>
                </View>
            </View>

            <View style={styles.seatRow}>
                <View style={styles.seatBack} />
                <View style={styles.seatBack} />
                <View style={styles.seatBack} />
                <View style={styles.seatBase} />
                <WaitingPerson left={roomWidth * 0.12} bottom={9} tone="#8D5A43" shirt="#4B83A5" phone />
                <WaitingPerson left={roomWidth * 0.38} bottom={9} tone="#D49A72" shirt="#D58A65" delay={250} />
                <WaitingPerson left={roomWidth * 0.65} bottom={9} tone="#6F4938" shirt="#648F7E" delay={500} />
            </View>
            <View style={styles.floor}>
                <View style={styles.floorLine} />
                <View style={styles.floorLineSecond} />
            </View>
            <View style={styles.sceneCaption}>
                <Ionicons name="heart-circle" size={16} color="#188B83" />
                <Text style={styles.sceneCaptionText}>A calmer way to wait for care.</Text>
            </View>
        </View>
    );
}

const NearbyHospitalsHome = () => {
    const { user, signOut } = useAuthStore();
    const hospitalStore = useHospitalStore() as any;
    const hospitals = hospitalStore.hospitals ?? [];
    const isLoading = hospitalStore.isLoading ?? false;
    const fetchHospitals = hospitalStore.fetchHospitals;

    useEffect(() => {
        if (typeof fetchHospitals === 'function') {
            fetchHospitals();
        }
    }, [fetchHospitals]);

    return (
        <SafeAreaView style={styles.safeArea} edges={['top']}>
            <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
                <View style={styles.topBar}>
                    <View style={styles.brand}>
                        <View style={styles.brandIcon}>
                            <Ionicons name="medical" size={19} color="#FFFFFF" />
                        </View>
                        <Text style={styles.brandName}>CareQueue</Text>
                    </View>
                    <Pressable onPress={signOut} accessibilityRole="button" accessibilityLabel="Sign out" style={styles.avatar}>
                        <Text style={styles.avatarText}>{(user?.fullName || 'P').charAt(0).toUpperCase()}</Text>
                    </Pressable>
                </View>

                <View style={styles.greeting}>
                    <Text style={styles.greetingLabel}>YOUR HEALTH, YOUR TIME</Text>
                    <Text style={styles.heading}>Good day, {user?.fullName?.split(' ')[0] || 'there'}.</Text>
                    <Text style={styles.subheading}>Find care nearby and spend less time waiting.</Text>
                </View>

                <WaitingRoomScene />

                <View style={styles.sectionHeading}>
                    <View>
                        <Text style={styles.sectionTitle}>Hospitals near you</Text>
                        <Text style={styles.sectionSubtitle}>Choose a facility to view its queue.</Text>
                    </View>
                    <View style={styles.nearbyTag}>
                        <Ionicons name="location" size={12} color={COLORS.primary} />
                        <Text style={styles.nearbyTagText}>Nearby</Text>
                    </View>
                </View>

                {isLoading ? (
                    <View style={styles.emptyState}>
                        <Ionicons name="hourglass-outline" size={22} color={COLORS.primary} />
                        <Text style={styles.emptyTitle}>Finding hospitals…</Text>
                        <Text style={styles.emptyText}>Checking available facilities around you.</Text>
                    </View>
                ) : hospitals.length > 0 ? (
                    hospitals.map((hospital: any, index: number) => (
                        <Pressable
                            key={hospital.id ?? index}
                            style={styles.hospitalCard}
                            onPress={() => {
                                if (hospital.id) {
                                    const { router } = require('expo-router');
                                    router.push(`/(patient)/hospital/${hospital.id}`);
                                }
                            }}
                        >
                            <View style={styles.hospitalIcon}>
                                <Ionicons name="business-outline" size={21} color={COLORS.primary} />
                            </View>
                            <View style={styles.hospitalInfo}>
                                <Text style={styles.hospitalName}>{hospital.name ?? 'Hospital'}</Text>
                                <Text style={styles.hospitalLocation} numberOfLines={1}>
                                    {hospital.address ?? hospital.location ?? 'Location available on selection'}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
                        </Pressable>
                    ))
                ) : (
                    <View style={styles.emptyState}>
                        <View style={styles.emptyIcon}>
                            <Ionicons name="medkit-outline" size={24} color={COLORS.primary} />
                        </View>
                        <Text style={styles.emptyTitle}>Your next step starts here</Text>
                        <Text style={styles.emptyText}>
                            Hospitals will appear here when the nearby facilities feed is available.
                        </Text>
                    </View>
                )}
                <Text style={styles.footerNote}>Signed in as {user?.fullName || 'Patient'} · {user?.role || 'patient'}</Text>
            </ScrollView>
        </SafeAreaView>
    );
};

export default NearbyHospitalsHome;

const styles = StyleSheet.create({
    safeArea: { flex: 1, backgroundColor: '#F4F8FA' },
    content: { padding: SPACING.md, paddingBottom: 34 },
    topBar: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
    brand: { flexDirection: 'row', alignItems: 'center', gap: 9 },
    brandIcon: { width: 34, height: 34, borderRadius: 11, backgroundColor: '#168A83', alignItems: 'center', justifyContent: 'center' },
    brandName: { fontSize: 18, fontWeight: '800', color: '#163B46', letterSpacing: -0.5 },
    avatar: { width: 38, height: 38, borderRadius: 19, backgroundColor: '#DCEFED', alignItems: 'center', justifyContent: 'center' },
    avatarText: { color: '#168A83', fontSize: 16, fontWeight: '800' },
    greeting: { marginBottom: 18 },
    greetingLabel: { fontSize: 10, letterSpacing: 1.8, color: '#168A83', fontWeight: '800', marginBottom: 7 },
    heading: { fontSize: 27, lineHeight: 33, color: '#173943', fontWeight: '800', letterSpacing: -0.8 },
    subheading: { color: '#6D8187', fontSize: 13, lineHeight: 19, marginTop: 5 },
    scene: { alignSelf: 'center', height: 282, borderRadius: 24, backgroundColor: '#E5F2F0', overflow: 'hidden', borderWidth: 1, borderColor: '#D4E8E4', marginBottom: 27 },
    sceneHeader: { height: 39, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    sceneHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 7 },
    liveDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: '#168A83' },
    sceneEyebrow: { color: '#47716D', fontSize: 9, letterSpacing: 1.5, fontWeight: '800' },
    livePill: { backgroundColor: '#FFFFFFA8', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 99 },
    liveText: { color: '#168A83', fontSize: 8, letterSpacing: 0.8, fontWeight: '800' },
    window: { position: 'absolute', top: 51, left: 14, right: 14, height: 112, backgroundColor: '#C6E4E2', borderRadius: 12, borderWidth: 5, borderColor: '#FFFFFF', overflow: 'hidden' },
    windowCrossbar: { position: 'absolute', top: 0, bottom: 0, left: '57%', width: 4, backgroundColor: '#FFFFFF' },
    windowSill: { position: 'absolute', bottom: 8, left: 0, right: 0, height: 4, backgroundColor: '#FFFFFF' },
    plant: { position: 'absolute', left: 14, bottom: 12, width: 29, height: 38 },
    plantLeafOne: { position: 'absolute', top: 0, left: 3, width: 15, height: 24, borderRadius: 15, backgroundColor: '#4D9C79', transform: [{ rotate: '-28deg' }] },
    plantLeafTwo: { position: 'absolute', top: 2, right: 0, width: 15, height: 24, borderRadius: 15, backgroundColor: '#6BB58D', transform: [{ rotate: '28deg' }] },
    plantPot: { position: 'absolute', bottom: 0, left: 7, width: 17, height: 15, backgroundColor: '#C47E61', borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },
    wallClock: { position: 'absolute', right: 16, top: 12, width: 34, height: 34, borderRadius: 17, borderWidth: 3, borderColor: '#FFFFFF', backgroundColor: '#F8FCFB', alignItems: 'center', justifyContent: 'center' },
    clockHand: { position: 'absolute', height: 10, width: 2, backgroundColor: '#517B78', top: 5 },
    clockHandShort: { position: 'absolute', width: 8, height: 2, backgroundColor: '#517B78', right: 7, top: 15, transform: [{ rotate: '20deg' }] },
    reception: { position: 'absolute', right: 12, bottom: 0, width: 102, height: 87, alignItems: 'center' },
    receptionSign: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#168A83', borderRadius: 5, paddingHorizontal: 7, paddingVertical: 4, zIndex: 2 },
    receptionSignText: { color: '#FFFFFF', fontSize: 7, letterSpacing: 0.6, fontWeight: '800' },
    receptionDesk: { position: 'absolute', bottom: 0, width: 102, height: 48 },
    receptionTop: { height: 8, backgroundColor: '#FFFFFF', borderRadius: 4 },
    receptionFront: { flex: 1, marginHorizontal: 4, backgroundColor: '#A4C9C2', borderBottomLeftRadius: 7, borderBottomRightRadius: 7 },
    receptionist: { position: 'absolute', bottom: 35, right: 27, alignItems: 'center' },
    receptionistHead: { width: 20, height: 20, borderRadius: 10, backgroundColor: '#98694F', borderWidth: 3, borderColor: '#4C3934' },
    receptionistBody: { width: 29, height: 24, backgroundColor: '#FFFFFF', borderTopLeftRadius: 9, borderTopRightRadius: 9 },
    seatRow: { position: 'absolute', left: 15, right: 15, bottom: 45, height: 76, justifyContent: 'flex-end', flexDirection: 'row', gap: 8 },
    seatBack: { flex: 1, height: 36, borderTopLeftRadius: 9, borderTopRightRadius: 9, backgroundColor: '#6D9B9A', borderWidth: 2, borderColor: '#FFFFFF' },
    seatBase: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 10, borderRadius: 5, backgroundColor: '#477A7A' },
    person: { position: 'absolute', width: 43, height: 72, alignItems: 'center', zIndex: 3 },
    head: { width: 25, height: 25, borderRadius: 13, alignItems: 'center', overflow: 'hidden', zIndex: 2, borderWidth: 1, borderColor: '#FFFFFF80' },
    hair: { position: 'absolute', top: 0, left: 0, right: 0, height: 8, backgroundColor: '#3D302B', borderTopLeftRadius: 13, borderTopRightRadius: 13 },
    face: { marginTop: 10, alignItems: 'center' },
    eyes: { flexDirection: 'row', gap: 5 },
    eye: { width: 2, height: 2, borderRadius: 1, backgroundColor: '#3A302C' },
    smile: { marginTop: 3, width: 5, height: 2, borderBottomWidth: 1, borderColor: '#754B3D', borderRadius: 4 },
    body: { width: 35, height: 30, borderTopLeftRadius: 12, borderTopRightRadius: 12, marginTop: -1, alignItems: 'center', justifyContent: 'center' },
    shirtDetail: { width: 5, height: 18, backgroundColor: '#FFFFFF35', borderRadius: 3 },
    phone: { width: 9, height: 14, borderRadius: 2, backgroundColor: '#293B45', padding: 2, transform: [{ rotate: '-12deg' }] },
    phoneScreen: { flex: 1, backgroundColor: '#B8E4E6', borderRadius: 1 },
    legs: { flexDirection: 'row', gap: 8, marginTop: -1 },
    leg: { width: 10, height: 13, backgroundColor: '#526B77', borderBottomLeftRadius: 3, borderBottomRightRadius: 3 },
    floor: { position: 'absolute', bottom: 35, left: 0, right: 0, height: 11, backgroundColor: '#C5DFDA' },
    floorLine: { position: 'absolute', left: 25, top: 5, width: 62, height: 1, backgroundColor: '#A9CDC6' },
    floorLineSecond: { position: 'absolute', right: 25, top: 5, width: 62, height: 1, backgroundColor: '#A9CDC6' },
    sceneCaption: { position: 'absolute', bottom: 10, left: 0, right: 0, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 6 },
    sceneCaptionText: { fontSize: 10, color: '#52716E', fontWeight: '600' },
    sectionHeading: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 13 },
    sectionTitle: { fontSize: 19, color: '#173943', fontWeight: '800', letterSpacing: -0.4 },
    sectionSubtitle: { color: '#819197', fontSize: 11, marginTop: 3 },
    nearbyTag: { flexDirection: 'row', gap: 4, alignItems: 'center', backgroundColor: '#E5F2F0', paddingHorizontal: 9, paddingVertical: 6, borderRadius: 99 },
    nearbyTagText: { fontSize: 10, color: COLORS.primary, fontWeight: '700' },
    emptyState: { backgroundColor: '#FFFFFF', borderRadius: 18, padding: 20, borderWidth: 1, borderColor: '#E4ECEB', alignItems: 'center' },
    emptyIcon: { width: 47, height: 47, borderRadius: 15, backgroundColor: '#E5F2F0', alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
    emptyTitle: { color: '#24454C', fontSize: 14, fontWeight: '800', marginBottom: 5 },
    emptyText: { color: '#849398', fontSize: 11, lineHeight: 17, textAlign: 'center', maxWidth: 240 },
    hospitalCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 14, borderRadius: 16, marginBottom: 9, borderWidth: 1, borderColor: '#E7EEEE' },
    hospitalIcon: { width: 43, height: 43, borderRadius: 13, backgroundColor: '#E8F5FD', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    hospitalInfo: { flex: 1 },
    hospitalName: { fontSize: 13, fontWeight: '800', color: '#24454C' },
    hospitalLocation: { fontSize: 10, color: '#8A999D', marginTop: 4 },
    footerNote: { color: '#9BA8AB', fontSize: 10, textAlign: 'center', marginTop: 21 },
});
