import * as LocalAuthentication from "expo-local-authentication";
import { useEffect, useState } from "react";
import {
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function Home() {
    const [biometricAvailable, setBiometricAvailable] = useState(false);
    const [biometricEnrolled, setBiometricEnrolled] = useState(false);
    const [isUnlocked, setIsUnlocked] = useState(false);
    const [isAuthenticating, setIsAuthenticating] = useState(false);
    const [userName, setUserName] = useState("");

    useEffect(() => {
        const init = async () => {
            try {
                const loggedIn = await AsyncStorage.getItem("isLoggedIn");
                const userData = await AsyncStorage.getItem("user");

                if (loggedIn !== "true" || !userData) {
                    router.replace("/login");
                    return;
                }

                const parsed = JSON.parse(userData);
                setUserName(parsed.name || "");
            } catch {
                router.replace("/login");
                return;
            }

            try {
                const hardware = await LocalAuthentication.hasHardwareAsync();
                const enrolled = await LocalAuthentication.isEnrolledAsync();
                setBiometricAvailable(hardware);
                setBiometricEnrolled(enrolled);
            } catch {
                Alert.alert("Error", "Unable to check biometric authentication");
            }
        };

        init();
    }, []);

    const unlockData = async () => {
        if (!biometricAvailable) {
            Alert.alert("Unavailable", "Biometrics is not supported on this device!");
            return;
        }

        if (!biometricEnrolled) {
            Alert.alert(
                "Not enrolled",
                "Please register your fingerprint or face in device settings"
            );
            return;
        }

        try {
            setIsAuthenticating(true);

            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: "Authenticate to unlock your data",
                cancelLabel: "Cancel",
                disableDeviceFallback: true,
            });

            if (result.success) {
                setIsUnlocked(true);
                Alert.alert("Success", "Your data is unlocked");
            } else {
                setIsUnlocked(false);

                if (result.error === "user_cancel") {
                    Alert.alert("Cancelled", "Authentication was cancelled");
                } else {
                    Alert.alert("Failed", "Biometric authentication failed");
                }
            }
        } catch {
            Alert.alert("Error", "Authentication could not be completed");
        } finally {
            setIsAuthenticating(false);
        }
    };

    const lockData = () => {
        setIsUnlocked(false);
        Alert.alert("Locked", "Your confidential data is locked");
    };

    const handleLogout = async () => {
        try {
            await AsyncStorage.removeItem("isLoggedIn");
            router.replace("/login");
        } catch {
            Alert.alert("Error", "Failed to log out");
        }
    };

    const confidentialData = {
        accountNumber: "9234321023",
        accountName: "NIshit Doshi",
        phoneNumber: "+91 9173410582",
        personalNotes: "HI there this is my bank account details",
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.topBar}>
                    <View>
                        <Text style={styles.greeting}>
                            Welcome{userName ? `, ${userName}` : ""}!
                        </Text>
                        <Text style={styles.subGreeting}>
                            Your confidential data is protected
                        </Text>
                    </View>
                    <TouchableOpacity
                        style={styles.logoutPill}
                        onPress={handleLogout}
                        activeOpacity={0.8}
                    >
                        <Text style={styles.logoutPillText}>Log Out</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.card}>
                    <View
                        style={[
                            styles.statusPill,
                            isUnlocked ? styles.statusUnlocked : styles.statusLocked,
                        ]}
                    >
                        <View
                            style={[
                                styles.statusDot,
                                isUnlocked ? styles.dotUnlocked : styles.dotLocked,
                            ]}
                        />
                        <Text
                            style={[
                                styles.statusText,
                                isUnlocked ? styles.textUnlocked : styles.textLocked,
                            ]}
                        >
                            {isUnlocked ? "Unlocked" : "Locked"}
                        </Text>
                    </View>

                    <Text style={styles.cardTitle}>
                        {isUnlocked ? "Confidential Information" : "Vault Protected"}
                    </Text>
                    <Text style={styles.cardSubtitle}>
                        {isUnlocked
                            ? "Your biometric verification succeeded."
                            : "Verify with biometrics to unlock your saved details."}
                    </Text>

                    {!isUnlocked ? (
                        <TouchableOpacity
                            style={[
                                styles.primaryButton,
                                isAuthenticating && styles.buttonDisabled,
                            ]}
                            onPress={unlockData}
                            disabled={isAuthenticating || isUnlocked}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.primaryButtonText}>
                                {isAuthenticating ? "Authenticating..." : "Unlock My Data"}
                            </Text>
                        </TouchableOpacity>
                    ) : (
                        <View style={styles.detailsContainer}>
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Account Number</Text>
                                <Text style={styles.detailValue}>
                                    {confidentialData.accountNumber}
                                </Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Account Name</Text>
                                <Text style={styles.detailValue}>
                                    {confidentialData.accountName}
                                </Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.detailRow}>
                                <Text style={styles.detailLabel}>Phone No.</Text>
                                <Text style={styles.detailValue}>
                                    {confidentialData.phoneNumber}
                                </Text>
                            </View>
                            <View style={styles.divider} />
                            <View style={styles.detailColumn}>
                                <Text style={styles.detailLabel}>Personal Notes</Text>
                                <Text style={styles.notesValue}>
                                    {confidentialData.personalNotes}
                                </Text>
                            </View>

                            <TouchableOpacity
                                style={styles.lockButton}
                                onPress={lockData}
                                activeOpacity={0.85}
                            >
                                <Text style={styles.lockButtonText}>Lock My Data</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    scrollContent: {
        flexGrow: 1,
        paddingHorizontal: 20,
        paddingVertical: 24,
    },
    topBar: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: 24,
    },
    greeting: {
        fontSize: 24,
        fontWeight: "800",
        color: "#0F172A",
    },
    subGreeting: {
        fontSize: 14,
        color: "#64748B",
        marginTop: 2,
    },
    logoutPill: {
        backgroundColor: "#FEF2F2",
        borderWidth: 1,
        borderColor: "#FECACA",
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: 999,
    },
    logoutPillText: {
        color: "#DC2626",
        fontSize: 13,
        fontWeight: "700",
    },
    card: {
        backgroundColor: "#FFFFFF",
        borderRadius: 20,
        padding: 22,
        borderWidth: 1,
        borderColor: "#E2E8F0",
        shadowColor: "#0F172A",
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: 0.06,
        shadowRadius: 16,
        elevation: 3,
    },
    statusPill: {
        flexDirection: "row",
        alignItems: "center",
        alignSelf: "flex-start",
        paddingHorizontal: 12,
        paddingVertical: 5,
        borderRadius: 999,
        marginBottom: 14,
    },
    statusLocked: {
        backgroundColor: "#FEF3C7",
    },
    statusUnlocked: {
        backgroundColor: "#DCFCE7",
    },
    statusDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        marginRight: 6,
    },
    dotLocked: {
        backgroundColor: "#D97706",
    },
    dotUnlocked: {
        backgroundColor: "#16A34A",
    },
    statusText: {
        fontSize: 12,
        fontWeight: "700",
    },
    textLocked: {
        color: "#B45309",
    },
    textUnlocked: {
        color: "#15803D",
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: "800",
        color: "#0F172A",
        marginBottom: 6,
    },
    cardSubtitle: {
        fontSize: 14,
        color: "#64748B",
        marginBottom: 20,
    },
    primaryButton: {
        backgroundColor: "#2563EB",
        borderRadius: 12,
        height: 52,
        justifyContent: "center",
        alignItems: "center",
        shadowColor: "#2563EB",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 3,
    },
    buttonDisabled: {
        opacity: 0.65,
    },
    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    detailsContainer: {
        backgroundColor: "#F8FAFC",
        borderRadius: 14,
        padding: 16,
        borderWidth: 1,
        borderColor: "#E2E8F0",
    },
    detailRow: {
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
        paddingVertical: 10,
    },
    detailColumn: {
        paddingVertical: 10,
    },
    detailLabel: {
        fontSize: 13,
        fontWeight: "600",
        color: "#64748B",
    },
    detailValue: {
        fontSize: 14,
        fontWeight: "700",
        color: "#0F172A",
    },
    notesValue: {
        fontSize: 14,
        fontWeight: "500",
        color: "#0F172A",
        marginTop: 6,
        lineHeight: 20,
    },
    divider: {
        height: 1,
        backgroundColor: "#E2E8F0",
    },
    lockButton: {
        backgroundColor: "#FFFFFF",
        borderWidth: 1.5,
        borderColor: "#CBD5E1",
        borderRadius: 12,
        height: 48,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 16,
    },
    lockButtonText: {
        color: "#334155",
        fontSize: 15,
        fontWeight: "700",
    },
});
