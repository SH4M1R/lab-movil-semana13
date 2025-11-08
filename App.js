import React, {useState, useEffect} from 'react';
import { View, Text, Button, StyleSheet } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {Camera} from 'expo-camera';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';

const PERMISSION_KEY = '@app_permissions';

const PermissionStatus = ({ status, name }) => {
    return (
        <View style={styles.permissionRow}>
            <Text style={styles.permissionText}>{name}: </Text>
            <Text style={status === 'granted' ? styles.granted : styles.denied}>
                {status === 'granted' ? "Permitido" : "Denegado"}
            </Text>
            {status === 'denied' && (
                <Text style={styles.deniedMessage}>
                    (Denegado. Revise ajustes.)
                </Text>
            )}
        </View>
    );
};

export default function App() {
    const [cameraPermission, setCameraPermission] = useState(null);
    const [locationPermission, setLocationPermission] = useState(null);
    const [microphonePermission, setMicrophonePermission] = useState(null);
    const [location, setLocation] = useState(null);

    const savePermissionsState = async (permissions) => {
        try {
            await AsyncStorage.setItem(PERMISSION_KEY, JSON.stringify(permissions));
        } catch (e) {
            console.log('Error al guardar permisos', e);
        }
    };

    const loadPermissionsState = async () => {
        try {
            const savedState = await AsyncStorage.getItem(PERMISSION_KEY);
            if (savedState !== null) {
                const permissions = JSON.parse(savedState);
                setCameraPermission(permissions.camera);
                setLocationPermission(permissions.location);
                setMicrophonePermission(permissions.microphone);
            }
        } catch (e) {
            console.log('Error al cargar permisos', e);
        }
    };

    const requestPermissions = async () => {
        const camStatus = await Camera.requestCameraPermissionsAsync();
        const locStatus = await Location.requestForegroundPermissionsAsync();
        const micStatus = await Audio.requestPermissionsAsync();
        
        setCameraPermission(camStatus.status);
        setLocationPermission(locStatus.status);
        setMicrophonePermission(micStatus.status);
        
        savePermissionsState({
            camera: camStatus.status,
            location: locStatus.status,
            microphone: micStatus.status,
        });

        if (locStatus.status === 'granted') {
            const currentLocation = await Location.getCurrentPositionAsync({});
            setLocation(currentLocation.coords);
        } else {
            setLocation(null);
        }
    };

    useEffect(() => {
        loadPermissionsState();
        requestPermissions(); 
    }, []);

    return (
        <View style={styles.container}>
            <Text style={styles.title}>Estado de Permisos</Text>

            <PermissionStatus status={cameraPermission} name="Cámara" />
            <PermissionStatus status={locationPermission} name="Ubicación" />
            <PermissionStatus status={microphonePermission} name="Micrófono" />

            {location && (
                <View style={styles.locationBox}>
                    <Text>
                        Lat: {location.latitude.toFixed(4)} | Lon: {location.longitude.toFixed(4)}
                    </Text>
                </View>
            )}

            <Button
                title="Reintentar Permisos"
                onPress={requestPermissions} 
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, },
        
    title: { fontSize: 20, fontWeight: 'bold', marginBottom: 20 },

    permissionRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'center', },

    permissionText: { fontSize: 16, },

    granted: { color: 'green', marginLeft: 5, },

    denied: { color: 'red', marginLeft: 5, },

    deniedMessage: { fontSize: 12, marginLeft: 10, },
    
    locationBox: { marginVertical: 20, padding: 10, borderWidth: 1, }
});