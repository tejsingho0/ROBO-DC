
import { router } from 'expo-router';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  PermissionsAndroid,
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import {
  BleManager,
  Device,
  State,
} from 'react-native-ble-plx';

const COLORS = {
  background: '#101820',
  card: '#192733',
  primary: '#00D4FF',
  muted: '#8FA3B5',
  white: '#FFFFFF',
  green: '#00E5A8',
  red: '#FF5B6E',
  border: '#263B49',
};

export default function BluetoothScreen() {
  const manager = useMemo(() => new BleManager(), []);

  const [bluetoothState, setBluetoothState] = useState<State>(
    State.Unknown
  );

  const [devices, setDevices] = useState<Device[]>([]);
  const [connectedDevice, setConnectedDevice] = useState<Device | null>(null);
  const [connectingId, setConnectingId] = useState<string | null>(null);

  const [isScanning, setIsScanning] = useState(false);
  const [error, setError] = useState('');

  const scanTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const subscription = manager.onStateChange((state) => {
      setBluetoothState(state);

      if (state !== State.PoweredOn) {
        manager.stopDeviceScan();
        setIsScanning(false);
      }
    }, true);

    return () => {
      subscription.remove();
      manager.stopDeviceScan();

      if (scanTimer.current) {
        clearTimeout(scanTimer.current);
      }

      manager.destroy();
    };
  }, [manager]);

  // Android Bluetooth permissions
  const requestPermissions = async () => {
    if (Platform.OS !== 'android') {
      return true;
    }

    try {
      if (Number(Platform.Version) >= 31) {
        const result = await PermissionsAndroid.requestMultiple([
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN,
          PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT,
        ]);

        return (
          result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_SCAN] ===
            PermissionsAndroid.RESULTS.GRANTED &&
          result[PermissionsAndroid.PERMISSIONS.BLUETOOTH_CONNECT] ===
            PermissionsAndroid.RESULTS.GRANTED
        );
      }

      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION
      );

      return result === PermissionsAndroid.RESULTS.GRANTED;
    } catch {
      return false;
    }
  };

  // Start scanning
  const startScan = async () => {
    setError('');

    if (bluetoothState !== State.PoweredOn) {
      setError('Please turn on Bluetooth first.');
      return;
    }

    const granted = await requestPermissions();

    if (!granted) {
      setError('Bluetooth permission is required.');
      return;
    }

    manager.stopDeviceScan();

    if (scanTimer.current) {
      clearTimeout(scanTimer.current);
    }

    setDevices([]);
    setIsScanning(true);

    manager.startDeviceScan(
      null,
      { allowDuplicates: false },
      (scanError, device) => {
        if (scanError) {
          setError(scanError.message);
          setIsScanning(false);
          manager.stopDeviceScan();
          return;
        }

        if (device) {
          setDevices((previous) => {
            const existing = previous.findIndex(
              (item) => item.id === device.id
            );

            if (existing >= 0) {
              const updated = [...previous];
              updated[existing] = device;
              return updated;
            }

            return [...previous, device];
          });
        }
      }
    );

    // Stop scan after 12 seconds
    scanTimer.current = setTimeout(() => {
      manager.stopDeviceScan();
      setIsScanning(false);
    }, 12000);
  };

  // Stop scanning
  const stopScan = () => {
    manager.stopDeviceScan();
    setIsScanning(false);

    if (scanTimer.current) {
      clearTimeout(scanTimer.current);
    }
  };

  // Connect to device
  const connectDevice = async (device: Device) => {
    try {
      setError('');
      setConnectingId(device.id);

      stopScan();

      const connected = await manager.connectToDevice(device.id, {
        timeout: 15000,
      });

      await connected.discoverAllServicesAndCharacteristics();

      setConnectedDevice(connected);
    } catch (err: any) {
      setError(err.message || 'Connection failed.');
    } finally {
      setConnectingId(null);
    }
  };

  // Disconnect device
  const disconnectDevice = async () => {
    if (!connectedDevice) return;

    try {
      await manager.cancelDeviceConnection(connectedDevice.id);
    } catch (err: any) {
      setError(err.message || 'Disconnect failed.');
    } finally {
      setConnectedDevice(null);
    }
  };

  // Bluetooth status
  const isBluetoothOn = bluetoothState === State.PoweredOn;

  // Signal strength
  const getSignalStrength = (rssi: number | null) => {
    if (rssi === null) return 'Unknown';

    if (rssi >= -60) return 'Excellent';
    if (rssi >= -75) return 'Good';
    return 'Weak';
  };

  const renderDevice = ({ item }: { item: Device }) => {
    const isConnected = connectedDevice?.id === item.id;
    const isConnecting = connectingId === item.id;

    return (
      <View style={styles.deviceCard}>
       
        <View style={styles.deviceIcon}>
          <Ionicons
            name="hardware-chip-outline"
            size={27}
            color={COLORS.primary}
          />
        </View>
 <TouchableOpacity
        style={styles.back}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={22} color="white" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>
        <View style={styles.deviceInfo}>
          <Text style={styles.deviceName} numberOfLines={1}>
            {item.name || item.localName || 'Unknown Device'}
          </Text>

          <Text style={styles.deviceId} numberOfLines={1}>
            {item.id}
          </Text>

          <View style={styles.signalRow}>
            <Ionicons
              name="wifi-outline"
              size={13}
              color={COLORS.muted}
            />

            <Text style={styles.signalText}>
              {getSignalStrength(item.rssi)}
              {item.rssi !== null ? ` • ${item.rssi} dBm` : ''}
            </Text>
          </View>
        </View>

        {isConnected ? (
          <Pressable
            style={styles.disconnectButton}
            onPress={disconnectDevice}
          >
            <Text style={styles.disconnectText}>Disconnect</Text>
          </Pressable>
        ) : (
          <Pressable
            style={styles.connectButton}
            disabled={!!connectingId || !!connectedDevice}
            onPress={() => connectDevice(item)}
          >
            {isConnecting ? (
              <ActivityIndicator color={COLORS.background} size="small" />
            ) : (
              <Text style={styles.connectText}>Connect</Text>
            )}
          </Pressable>
        )}
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

        {/* Header */}
        <View style={styles.header}>
          <View>
            <Text style={styles.heading}>Bluetooth</Text>
            <Text style={styles.subtitle}>
              Connect your robot wirelessly
            </Text>
          </View>

          <View style={styles.bluetoothIcon}>
            <Ionicons
              name="bluetooth"
              size={25}
              color={COLORS.primary}
            />
          </View>
        </View>

        {/* Bluetooth Status */}
        <View style={styles.statusCard}>
          <View style={styles.statusLeft}>
            <View
              style={[
                styles.statusDot,
                {
                  backgroundColor: isBluetoothOn
                    ? COLORS.green
                    : COLORS.red,
                },
              ]}
            />

            <View>
              <Text style={styles.statusTitle}>
                Bluetooth {isBluetoothOn ? 'Enabled' : 'Unavailable'}
              </Text>

              <Text style={styles.statusSubtitle}>
                {isBluetoothOn
                  ? 'Ready to discover nearby devices'
                  : 'Turn on Bluetooth to continue'}
              </Text>
            </View>
          </View>

          <Ionicons
            name={isBluetoothOn ? 'checkmark-circle' : 'alert-circle'}
            size={23}
            color={isBluetoothOn ? COLORS.green : COLORS.red}
          />
        </View>

        {/* Connected Device */}
        {connectedDevice && (
          <View style={styles.connectedCard}>
            <View style={styles.connectedHeader}>
              <Ionicons
                name="checkmark-circle"
                size={19}
                color={COLORS.green}
              />
              <Text style={styles.connectedLabel}>
                ROBOT CONNECTED
              </Text>
            </View>

            <Text style={styles.connectedName}>
              {connectedDevice.name ||
                connectedDevice.localName ||
                'ESP32 Robot'}
            </Text>

            <Text style={styles.deviceId}>
              {connectedDevice.id}
            </Text>
          </View>
        )}

        {/* Scan Section */}
        <View style={styles.scanHeader}>
          <View>
            <Text style={styles.sectionTitle}>
              Nearby Devices
            </Text>

            <Text style={styles.sectionSubtitle}>
              {devices.length} device(s) discovered
            </Text>
          </View>

          <Pressable
            style={[
              styles.scanButton,
              (!isBluetoothOn) && styles.disabledButton,
            ]}
            disabled={!isBluetoothOn}
            onPress={isScanning ? stopScan : startScan}
          >
            {isScanning ? (
              <ActivityIndicator color={COLORS.background} size="small" />
            ) : (
              <Ionicons
                name="scan-outline"
                size={18}
                color={COLORS.background}
              />
            )}

            <Text style={styles.scanButtonText}>
              {isScanning ? 'Stop' : 'Scan'}
            </Text>
          </Pressable>
        </View>

        {/* Error */}
        {!!error && (
          <Text style={styles.errorText}>{error}</Text>
        )}

        {/* Device List */}
        <FlatList
          data={devices}
          keyExtractor={(item) => item.id}
          renderItem={renderDevice}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContent}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <Ionicons
                name="bluetooth-outline"
                size={55}
                color={COLORS.muted}
              />

              <Text style={styles.emptyTitle}>
                {isScanning
                  ? 'Searching for devices...'
                  : 'No devices found'}
              </Text>

              <Text style={styles.emptySubtitle}>
                {isScanning
                  ? 'Keep your robot nearby.'
                  : 'Tap Scan to discover nearby BLE devices.'}
              </Text>
            </View>
          }
        />

        {/* Footer */}
        <View style={styles.footer}>
          <Ionicons
            name="information-circle-outline"
            size={17}
            color={COLORS.muted}
          />

          <Text style={styles.footerText}>
            Make sure your ESP32 robot is powered on and advertising BLE.
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
back: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  backText: { color: 'white', fontSize: 15 },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 15,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  heading: {
    fontSize: 27,
    fontWeight: '800',
    color: COLORS.white,
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 13,
    marginTop: 5,
  },

  bluetoothIcon: {
    width: 48,
    height: 48,
    borderRadius: 15,
    backgroundColor: '#173744',
    alignItems: 'center',
    justifyContent: 'center',
  },

  statusCard: {
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 17,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  statusLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  statusDot: {
    width: 10,
    height: 10,
    borderRadius: 10,
  },

  statusTitle: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 14,
  },

  statusSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 4,
  },

  connectedCard: {
    backgroundColor: '#12352F',
    borderRadius: 16,
    padding: 17,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#176B56',
  },

  connectedHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },

  connectedLabel: {
    color: COLORS.green,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },

  connectedName: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
    marginTop: 12,
  },

  scanHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  sectionTitle: {
    color: COLORS.white,
    fontSize: 18,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 4,
  },

  scanButton: {
    backgroundColor: COLORS.primary,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },

  disabledButton: {
    opacity: 0.4,
  },

  scanButtonText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 13,
  },

  deviceCard: {
    backgroundColor: COLORS.card,
    borderRadius: 15,
    padding: 13,
    marginBottom: 12,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: COLORS.border,
  },

  deviceIcon: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: '#173744',
    alignItems: 'center',
    justifyContent: 'center',
  },

  deviceInfo: {
    flex: 1,
    marginLeft: 12,
    marginRight: 8,
  },

  deviceName: {
    color: COLORS.white,
    fontSize: 14,
    fontWeight: '700',
  },

  deviceId: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  signalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 7,
  },

  signalText: {
    color: COLORS.muted,
    fontSize: 10,
  },

  connectButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 9,
    minWidth: 76,
    alignItems: 'center',
  },

  connectText: {
    color: COLORS.background,
    fontWeight: '800',
    fontSize: 11,
  },

  disconnectButton: {
    backgroundColor: '#512832',
    paddingHorizontal: 10,
    paddingVertical: 10,
    borderRadius: 9,
  },

  disconnectText: {
    color: '#FF8997',
    fontWeight: '700',
    fontSize: 10,
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 65,
  },

  emptyTitle: {
    color: COLORS.white,
    fontWeight: '700',
    fontSize: 16,
    marginTop: 17,
  },

  emptySubtitle: {
    color: COLORS.muted,
    fontSize: 12,
    marginTop: 8,
    textAlign: 'center',
  },

  errorText: {
    color: COLORS.red,
    fontSize: 12,
    marginBottom: 12,
  },

  listContent: {
    paddingBottom: 15,
    flexGrow: 1,
  },

  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 13,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 10,
    flex: 1,
  },
});
