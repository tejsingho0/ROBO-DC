
import { Alert, Linking, Platform } from 'react-native';

export const openBluetoothSettings = async () => {
  if (Platform.OS === 'ios') {
    Alert.alert(
      'Bluetooth Connection',
      'Please go to iPhone Settings > Bluetooth and connect your ROBO device.',
      [{ text: 'OK' }]
    );
    return;
  }

  // Existing Android functionality
  await Linking.sendIntent('android.settings.BLUETOOTH_SETTINGS');
};

export const openWifiSettings = async () => {
  if (Platform.OS === 'ios') {
    Alert.alert(
      'Wi-Fi Connection',
      'Please go to iPhone Settings > Wi-Fi and connect to your ROBO device.',
      [{ text: 'OK' }]
    );
    return;
  }

  // Existing Android functionality
  await Linking.sendIntent('android.settings.WIFI_SETTINGS');
};
