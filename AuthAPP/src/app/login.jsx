import { useState } from "react";
import {
    View,
    Text,
    TouchableOpacity,
    Alert,
    StyleSheet,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CustomInput from "../components/CustomInput";

export default function Login() {
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");

    const handleLogin = async () => {
        if (!email.trim() || !password) {
            Alert.alert("Error", "Email and password are required");
            return;
        }

        try {
            const userData = await AsyncStorage.getItem("user");
            if (!userData) {
                Alert.alert("Error", "No account found. Please sign up first.");
                return;
            }

            const storedUser = JSON.parse(userData);
            if (
                email.trim().toLowerCase() !== storedUser.email ||
                password !== storedUser.password
            ) {
                Alert.alert("Error", "Invalid email or password");
                return;
            }

            await AsyncStorage.setItem("isLoggedIn", "true");
            router.replace("/home");
        } catch {
            Alert.alert("Error", "Something went wrong");
        }
    };

    return (
        <SafeAreaView style={styles.safeArea}>
            <KeyboardAvoidingView
                style={styles.flex}
                behavior={Platform.OS === "ios" ? "padding" : "height"}
            >
                <ScrollView
                    contentContainerStyle={styles.scrollContent}
                    keyboardShouldPersistTaps="handled"
                    showsVerticalScrollIndicator={false}
                >
                    <View style={styles.header}>
                        <View style={styles.badge}>
                            <Text style={styles.badgeText}>AuthAPP</Text>
                        </View>
                        <Text style={styles.title}>Welcome Back!</Text>
                        <Text style={styles.subtitle}>
                            Sign in to continue to your account
                        </Text>
                    </View>

                    <View style={styles.card}>
                        <CustomInput
                            label="Email Address"
                            placeholder="you@example.com"
                            value={email}
                            onChangeText={setEmail}
                            keyboardType="email-address"
                        />
                        <CustomInput
                            label="Password"
                            placeholder="Enter your password"
                            value={password}
                            onChangeText={setPassword}
                            secureTextEntry={true}
                        />

                        <TouchableOpacity
                            style={styles.primaryButton}
                            onPress={handleLogin}
                            activeOpacity={0.85}
                        >
                            <Text style={styles.primaryButtonText}>Sign In</Text>
                        </TouchableOpacity>
                    </View>

                    <View style={styles.footer}>
                        <Text style={styles.footerText}>{"Don't have an account? "}</Text>
                        <TouchableOpacity onPress={() => router.push("/signup")}>
                            <Text style={styles.linkText}>Sign up</Text>
                        </TouchableOpacity>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    safeArea: {
        flex: 1,
        backgroundColor: "#F8FAFC",
    },
    flex: {
        flex: 1,
    },
    scrollContent: {
        flexGrow: 1,
        justifyContent: "center",
        paddingHorizontal: 24,
        paddingVertical: 32,
    },
    header: {
        alignItems: "center",
        marginBottom: 28,
    },
    badge: {
        backgroundColor: "#DBEAFE",
        paddingHorizontal: 14,
        paddingVertical: 6,
        borderRadius: 999,
        marginBottom: 14,
    },
    badgeText: {
        color: "#1D4ED8",
        fontSize: 13,
        fontWeight: "700",
        letterSpacing: 0.5,
    },
    title: {
        fontSize: 28,
        fontWeight: "800",
        color: "#0F172A",
        marginBottom: 6,
    },
    subtitle: {
        fontSize: 15,
        color: "#64748B",
        textAlign: "center",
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
    primaryButton: {
        backgroundColor: "#2563EB",
        borderRadius: 12,
        height: 52,
        justifyContent: "center",
        alignItems: "center",
        marginTop: 8,
        shadowColor: "#2563EB",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 8,
        elevation: 3,
    },
    primaryButtonText: {
        color: "#FFFFFF",
        fontSize: 16,
        fontWeight: "700",
    },
    footer: {
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        marginTop: 24,
    },
    footerText: {
        fontSize: 14,
        color: "#64748B",
    },
    linkText: {
        fontSize: 14,
        fontWeight: "700",
        color: "#2563EB",
    },
});
