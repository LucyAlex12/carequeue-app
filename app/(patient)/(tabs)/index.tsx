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
import { router } from 'expo-router';
import Animated, {
    Easing,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withDelay,
    withSequence,
    withTiming,
    FadeInDown,
} from 'react-native-reanimated';
import { COLORS, SPACING } from '@/constants/theme';
import { useAuthStore } from '@/store/useAuthStore';
import { useHospitalStore } from '@/store/useHospitalStore';
import type { HospitalWithWait } from '@/types';

const WALK_EASE = Easing.linear;

function WalkingPatient({
    width,
    startX,
    endX,
    duration,
    delay,
    tone,
    shirt,
    pants,
    facingLeft = false,
    bag = false,
}: {
    width: number;
    startX: number;
    endX: number;
    duration: number;
    delay: number;
    tone: string;
    shirt: string;
    pants: string;
    facingLeft?: boolean;
    bag?: boolean;
}) {
    const travel = useSharedValue(startX);
    const stride = useSharedValue(0);

    useEffect(() => {
        travel.value = withDelay(
            delay,
            withRepeat(withTiming(endX, { duration, easing: WALK_EASE }), -1, false),
        );
        stride.value = withRepeat(
            withSequence(
                withTiming(1, { duration: 230, easing: Easing.inOut(Easing.sin) }),
                withTiming(-1, { duration: 230, easing: Easing.inOut(Easing.sin) }),
            ),
            -1,
            true,
        );
    }, [delay, duration, endX, stride, travel]);

    const walkStyle = useAnimatedStyle(() => ({
        transform: [
            { translateX: travel.value },
            { scaleX: facingLeft ? -1 : 1 },
        ],
    }));
    const leftLegStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${stride.value * 25}deg` }],
    }));
    const rightLegStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${-stride.value * 25}deg` }],
    }));
    const leftArmStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${-stride.value * 19}deg` }],
    }));
    const rightArmStyle = useAnimatedStyle(() => ({
        transform: [{ rotate: `${stride.value * 19}deg` }],
    }));
    const bounceStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: Math.abs(stride.value) * -1.8 }],
    }));

    return (
        <Animated.View style={[styles.walkerTrack, { width }, walkStyle]}>
            <Animated.View style={[styles.walker, bounceStyle]}>
                <View style={[styles.walkerHead, { backgroundColor: tone }]}>
                    <View style={styles.walkerHair} />
                    <View style={styles.walkerFace}>
                        <View style={styles.walkerEyes}><View style={styles.walkerEye} /><View style={styles.walkerEye} /></View>
                    </View>
                </View>
                <View style={[styles.walkerTorso, { backgroundColor: shirt }]}>
                    <Animated.View style={[styles.walkerArm, styles.walkerArmLeft, { backgroundColor: tone }, leftArmStyle]} />
                    <Animated.View style={[styles.walkerArm, styles.walkerArmRight, { backgroundColor: tone }, rightArmStyle]} />
                    {bag ? <View style={styles.walkerBag} /> : null}
                </View>
                <View style={styles.walkerLegs}>
                    <Animated.View style={[styles.walkerLeg, { backgroundColor: pants }, leftLegStyle]} />
                    <Animated.View style={[styles.walkerLeg, { backgroundColor: pants }, rightLegStyle]} />
                </View>
            </Animated.View>
        </Animated.View>
    );
}

function WaitingRoomScene() {
    const { width } = useWindowDimensions();
    const roomWidth = Math.min(width - SPACING.md * 2, 460);
    const pulse = useSharedValue(0);
    const receptionistFloat = useSharedValue(0);

    useEffect(() => {
        pulse.value = withRepeat(
            withSequence(withTiming(1, { duration: 1100 }), withTiming(0, { duration: 1100 })),
            -1,
            false,
        );
        receptionistFloat.value = withRepeat(
            withSequence(
                withTiming(-3, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
                withTiming(0, { duration: 1700, easing: Easing.inOut(Easing.sin) }),
            ),
            -1,
            true,
        );
    }, [pulse, receptionistFloat]);

    const pulseStyle = useAnimatedStyle(() => ({
        opacity: 0.55 + pulse.value * 0.45,
        transform: [{ scale: 0.94 + pulse.value * 0.06 }],
    }));
    const receptionistStyle = useAnimatedStyle(() => ({
        transform: [{ translateY: receptionistFloat.value }],
    }));

    return (
        <View accessibilityLabel="Animated hospital lobby with people walking past reception" style={[styles.scene, { width: roomWidth }]}>
            <View style={styles.sceneHeader}>
                <View style={styles.sceneHeaderLeft}>
                    <View style={styles.liveDot} />
                    <Text style={styles.sceneEyebrow}>CAREQUEUE LOBBY</Text>
                </View>
                <View style={styles.livePill}><Text style={styles.liveText}>LIVE SCENE</Text></View>
            </View>

            <View style={styles.lobbyWindow}>
                <View style={styles.lobbyWindowPane} />
                <View style={styles.lobbyWindowSill} />
                <View style={styles.lobbyCloudOne} />
                <View style={styles.lobbyCloudTwo} />
                <View style={styles.lobbyPlant}>
                    <View style={styles.lobbyLeafA} />
                    <View style={styles.lobbyLeafB} />
                    <View style={styles.lobbyPlantPot} />
                </View>
                <Animated.View style={[styles.wallClock, pulseStyle]}>
                    <View style={styles.clockHand} /><View style={styles.clockHandShort} />
                </Animated.View>
            </View>

            <View style={styles.lobbyReception}>
                <View style={styles.lobbyReceptionSign}>
                    <Ionicons name="medical" size={12} color="#FFFFFF" />
                    <Text style={styles.receptionSignText}>RECEPTION</Text>
                </View>
                <Animated.View style={[styles.lobbyReceptionist, receptionistStyle]}>
                    <View style={styles.receptionistHead} />
                    <View style={styles.receptionistBody} />
                </Animated.View>
                <View style={styles.lobbyDeskTop} />
                <View style={styles.lobbyDeskFront} />
                <View style={styles.lobbyDeskScreen}><View style={styles.lobbyDeskScreenLine} /></View>
            </View>

            <View style={styles.lobbyWalkway}>
                <View style={styles.lobbyFloorLine} />
                <View style={styles.lobbyFloorLineTwo} />
                <View style={styles.lobbyFloorShadow} />
                <WalkingPatient width={roomWidth} startX={-58} endX={roomWidth + 58} duration={9300} delay={0} tone="#9B654D" shirt="#2F8290" pants="#344B60" bag />
                <WalkingPatient width={roomWidth} startX={roomWidth + 58} endX={-58} duration={11200} delay={1800} tone="#D6A07C" shirt="#D68A64" pants="#4C5365" facingLeft />
                <WalkingPatient width={roomWidth} startX={-62} endX={roomWidth + 62} duration={12500} delay={4700} tone="#704A3A" shirt="#718F72" pants="#354C50" bag />
                <WalkingPatient width={roomWidth} startX={roomWidth + 60} endX={-60} duration={10100} delay={6500} tone="#B77E5D" shirt="#657BA6" pants="#454B5B" facingLeft />
            </View>

            <View style={styles.sceneCaption}>
                <Ionicons name="heart-circle" size={16} color="#188B83" />
                <Text style={styles.sceneCaptionText}>Care moves at your pace.</Text>
            </View>
        </View>
    );
}

const NearbyHospitalsHome = () => {
    const { user, signOut } = useAuthStore();
    const { hospitals, isLoading, fetchHospitals } = useHospitalStore();

    useEffect(() => {
        void fetchHospitals();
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
                    hospitals.map((hospital: HospitalWithWait, index: number) => (
                        <Animated.View key={hospital._id} entering={FadeInDown.delay(Math.min(index * 55, 330)).duration(420)}>
                        <Pressable
                            style={({ pressed }) => [styles.hospitalCard, pressed && styles.hospitalPressed]}
                            onPress={() => router.push(`/(patient)/hospital/${hospital._id}`)}
                        >
                            <View style={styles.hospitalIcon}>
                                <Ionicons name="business-outline" size={21} color={COLORS.primary} />
                            </View>
                            <View style={styles.hospitalInfo}>
                                <Text style={styles.hospitalName}>{hospital.name}</Text>
                                <Text style={styles.hospitalLocation} numberOfLines={1}>
                                    {hospital.address || 'Hospital details available on selection'}
                                </Text>
                            </View>
                            <Ionicons name="chevron-forward" size={18} color={COLORS.textSecondary} />
                        </Pressable>
                        </Animated.View>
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
    lobbyWindow: { position: 'absolute', top: 51, left: 14, right: 14, height: 111, backgroundColor: '#C9E5E4', borderRadius: 13, borderWidth: 5, borderColor: '#FFFFFF', overflow: 'hidden' },
    lobbyWindowPane: { position: 'absolute', top: 0, bottom: 0, left: '55%', width: 4, backgroundColor: '#FFFFFF' },
    lobbyWindowSill: { position: 'absolute', bottom: 7, left: 0, right: 0, height: 4, backgroundColor: '#FFFFFF' },
    lobbyCloudOne: { position: 'absolute', top: 18, left: '19%', width: 39, height: 13, borderRadius: 20, backgroundColor: '#EAF7F4' },
    lobbyCloudTwo: { position: 'absolute', top: 38, left: '63%', width: 28, height: 9, borderRadius: 20, backgroundColor: '#EAF7F4' },
    lobbyPlant: { position: 'absolute', left: 13, bottom: 10, width: 28, height: 39 },
    lobbyLeafA: { position: 'absolute', left: 1, top: 0, width: 15, height: 25, borderRadius: 15, backgroundColor: '#4D9C79', transform: [{ rotate: '-28deg' }] },
    lobbyLeafB: { position: 'absolute', right: 0, top: 2, width: 15, height: 24, borderRadius: 15, backgroundColor: '#6BB58D', transform: [{ rotate: '28deg' }] },
    lobbyPlantPot: { position: 'absolute', bottom: 0, left: 7, width: 17, height: 15, backgroundColor: '#C47E61', borderBottomLeftRadius: 5, borderBottomRightRadius: 5 },
    lobbyReception: { position: 'absolute', right: 13, top: 117, width: 111, height: 105, alignItems: 'center', zIndex: 2 },
    lobbyReceptionSign: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#168A83', borderRadius: 5, paddingHorizontal: 7, paddingVertical: 4, zIndex: 3 },
    lobbyReceptionist: { position: 'absolute', top: 13, right: 39, alignItems: 'center', zIndex: 1 },
    lobbyDeskTop: { position: 'absolute', bottom: 37, left: 0, right: 0, height: 8, backgroundColor: '#FFFFFF', borderRadius: 4, zIndex: 2 },
    lobbyDeskFront: { position: 'absolute', bottom: 0, left: 5, right: 5, height: 40, backgroundColor: '#A4C9C2', borderBottomLeftRadius: 8, borderBottomRightRadius: 8 },
    lobbyDeskScreen: { position: 'absolute', right: 14, bottom: 43, width: 17, height: 13, borderRadius: 2, backgroundColor: '#294E5A', zIndex: 3, padding: 3 },
    lobbyDeskScreenLine: { height: 2, backgroundColor: '#A9D8D1', marginTop: 2 },
    lobbyWalkway: { position: 'absolute', left: 0, right: 0, top: 137, bottom: 37, overflow: 'hidden', zIndex: 4 },
    lobbyFloorLine: { position: 'absolute', bottom: 13, left: 0, right: 0, height: 2, backgroundColor: '#B5D5D0' },
    lobbyFloorLineTwo: { position: 'absolute', bottom: 5, left: '20%', right: '20%', height: 1, backgroundColor: '#C7E0DC' },
    lobbyFloorShadow: { position: 'absolute', bottom: 10, left: 0, right: 0, height: 20, backgroundColor: '#D3E8E3', opacity: 0.65 },
    walkerTrack: { position: 'absolute', left: 0, bottom: 7, height: 91, overflow: 'visible' },
    walker: { position: 'absolute', left: 0, bottom: 0, width: 42, height: 88, alignItems: 'center' },
    walkerHead: { width: 22, height: 22, borderRadius: 11, borderWidth: 1, borderColor: '#FFFFFF', overflow: 'hidden', zIndex: 2 },
    walkerHair: { position: 'absolute', top: 0, left: 0, right: 0, height: 7, backgroundColor: '#382D2A', borderTopLeftRadius: 11, borderTopRightRadius: 11 },
    walkerFace: { position: 'absolute', top: 10, left: 5, right: 5 },
    walkerEyes: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 2 },
    walkerEye: { width: 2, height: 2, borderRadius: 1, backgroundColor: '#332A28' },
    walkerTorso: { position: 'absolute', top: 21, width: 29, height: 36, borderTopLeftRadius: 10, borderTopRightRadius: 10, alignItems: 'center', zIndex: 1 },
    walkerArm: { position: 'absolute', top: 4, width: 8, height: 27, borderRadius: 5 },
    walkerArmLeft: { left: -5, transformOrigin: 'top' },
    walkerArmRight: { right: -5, transformOrigin: 'top' },
    walkerBag: { position: 'absolute', right: -8, top: 8, width: 9, height: 18, borderRadius: 3, backgroundColor: '#B58A55', borderWidth: 1, borderColor: '#8D704B' },
    walkerLegs: { position: 'absolute', top: 54, width: 23, height: 31, flexDirection: 'row', justifyContent: 'space-between' },
    walkerLeg: { width: 9, height: 29, borderRadius: 5, transformOrigin: 'top' },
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
    hospitalPressed: { transform: [{ scale: 0.985 }], opacity: 0.86 },
    hospitalCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', padding: 14, borderRadius: 16, marginBottom: 9, borderWidth: 1, borderColor: '#E7EEEE' },
    hospitalIcon: { width: 43, height: 43, borderRadius: 13, backgroundColor: '#E8F5FD', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
    hospitalInfo: { flex: 1 },
    hospitalName: { fontSize: 13, fontWeight: '800', color: '#24454C' },
    hospitalLocation: { fontSize: 10, color: '#8A999D', marginTop: 4 },
    footerNote: { color: '#9BA8AB', fontSize: 10, textAlign: 'center', marginTop: 21 },
});
