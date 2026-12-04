import * as LocalAuthentication from "expo-local-authentication"
import {  useEffect, useState } from "react"
import {Alert} from "react-native"
export default function Home(){
const [biometricAvailable,setBiometricAvailable] = useState(false)
const [biometricEnrolled,setBiometricEnrolled] = useState(false);
const [biometricTypes,setBiometricTypes] = useState([]);
const [securityLevel,setSecurityLevel] = useState(0);
const [isUnlocked,setIsUnlocked] = useState(false)
const [isAuthenticating,setIsAuthenticating ] = useState(false);
const checkBiometrics = async() => {
    try{

        const hardware = await LocalAuthentication.hasHardwareAsync();
        const enrolled  = await LocalAuthentication.isEnrolledAsync();
        const types = await LocalAuthentication.supportedAuthenticationTypesAsync();
        const level = await LocalAuthentication.getEnrolledLevelAsync();
        setBiometricAvailable(hardware);
        setBiometricEnrolled(enrolled);
        setBiometricTypes(types);
        setSecurityLevel(level);
    }
    catch(err){
        Alert.alert("Error","Unable to check biometric authentication")
    }
}
const unlockData  = async() => {
    if(!biometricAvailable){
        Alert.alert("Unavailable","Biometrics is not supported on this device!")
        return;
    }
    if(!biometricEnrolled){
        Alert.alert("Not enrolled","Please register your fingerprint or face in device settings");
        return;
    }
    try{
        setIsAuthenticating(false);
        const result = await LocalAuthentication.authenticateAsync({
            promptMessage:"Authenticate to unlock your data",
            cancelLabel:"Cancel",
            disableDeviceFallback:true
        });
        if(result.success){
            setIsUnlocked(true);
            Alert.alert("Success","Your data in unlocked");
        }
        else{
            setIsUnlocked(false);
            if(result.error){
                Alert.alert("Cancelled","Authentication was cancelled");

            }
            else{
                Alert.alert("Failed","Biometric authentication failed")
            }
        }

    }
    catch(err){
        Alert.alert("Error","Authentication could not be completed");
    }
    finally{
        setIsAuthenticating(false);
    }
}
useEffect(() =>{
    checkBiometrics();
},[])
}
