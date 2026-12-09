
import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

const C = {
  bg: '#101820',
  card: '#192733',
  primary: '#00D4FF',
  muted: '#8FA3B5',
  green: '#00E5A8',
  red: '#FF5B6E',
  border: '#263B49',
};

const MOCK_NETWORKS = [
  { ssid: 'ROBOT_ESP32', security: 'WPA2', signal: 95 },
  { ssid: 'ESP32_ROBOT_01', security: 'WPA2', signal: 75 },
  { ssid: 'ROBOT_CONTROL', security: 'Open', signal: 60 },
];

export default function WifiScreen() {
  const [networks, setNetworks] = useState(MOCK_NETWORKS);
  const [selected, setSelected] = useState('ROBOT_ESP32');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [connected, setConnected] = useState(false);

  const scanNetworks = async () => {
    setScanning(true);

    // Demo only: Expo Go cannot scan nearby Wi-Fi networks.
    // Replace with native Wi-Fi integration in a development build.
    setTimeout(() => {
      setNetworks(MOCK_NETWORKS);
      setScanning(false);
    }, 1200);
  };

  const connectWifi = async () => {
    if (!selected) {
      Alert.alert('Select Network', 'Please select a Wi-Fi network.');
      return;
    }

    const network = networks.find(n => n.ssid === selected);

    if (network?.security !== 'Open' && !password) {
      Alert.alert('Password Required', 'Enter the Wi-Fi password.');
      return;
    }

    setLoading(true);

    try {
      // TODO: Integrate native iOS NEHotspotConfiguration.
      Alert.alert(
        'Native Integration Required',
        `Selected network: ${selected}. Expo Go cannot join Wi-Fi programmatically.`
      );
    } finally {
      setLoading(false);
    }
  };

  const testRobot = async () => {
    try {
      const response = await fetch(
        'http://192.168.4.1/status'
      );

      if (!response.ok) throw new Error('Robot unavailable');

      setConnected(true);
      Alert.alert('Success', 'ESP32 robot is responding!');
    } catch {
      setConnected(false);
      Alert.alert(
        'Connection Failed',
        'Cannot reach ESP32. Check your Wi-Fi connection.'
      );
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <TouchableOpacity
        style={styles.back}
        onPress={() => router.back()}
      >
        <Ionicons name="arrow-back" size={22} color="white" />
        <Text style={styles.backText}>Back</Text>
      </TouchableOpacity>

      <View style={styles.header}>
        <View style={styles.iconBox}>
          <Ionicons name="wifi" size={35} color={C.primary} />
        </View>
        <Text style={styles.title}>Wi-Fi Networks</Text>
        <Text style={styles.subtitle}>
          Select your robot's wireless network
        </Text>
      </View>

      {/* Network list */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>
          AVAILABLE NETWORKS
        </Text>

        <TouchableOpacity
          onPress={scanNetworks}
          disabled={scanning}
        >
          <View style={styles.refresh}>
            {scanning ? (
              <ActivityIndicator size="small" color={C.primary} />
            ) : (
              <Ionicons name="refresh" size={18} color={C.primary} />
            )}
            <Text style={styles.refreshText}>
              {scanning ? 'Scanning' : 'Refresh'}
            </Text>
          </View>
        </TouchableOpacity>
      </View>

      <View style={styles.networkCard}>
        {networks.map((network, index) => {
          const active = selected === network.ssid;

          return (
            <TouchableOpacity
              key={network.ssid}
              style={[
                styles.network,
                active && styles.selectedNetwork,
                index !== networks.length - 1 && styles.divider,
              ]}
              onPress={() => {
                setSelected(network.ssid);
                setPassword('');
              }}
            >
              <View style={styles.wifiIcon}>
                <Ionicons
                  name="wifi"
                  size={23}
                  color={active ? C.primary : C.muted}
                />
              </View>

              <View style={styles.networkInfo}>
                <Text style={[
                  styles.networkName,
                  active && { color: C.primary },
                ]}>
                  {network.ssid}
                </Text>
                <Text style={styles.security}>
                  {network.security === 'Open'
                    ? 'Open Network'
                    : 'Secured Network'}
                </Text>
              </View>

              <Ionicons
                name="cellular"
                size={20}
                color={C.muted}
              />

              <Ionicons
                name={active ? 'radio-button-on' : 'radio-button-off'}
                size={22}
                color={active ? C.primary : C.muted}
                style={{ marginLeft: 12 }}
              />
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Password */}
      {selected && networks.find(n => n.ssid === selected)?.security !== 'Open' && (
        <View style={styles.passwordCard}>
          <Text style={styles.sectionTitle}>
            NETWORK PASSWORD
          </Text>

          <View style={styles.inputBox}>
            <Ionicons
              name="lock-closed-outline"
              size={20}
              color={C.primary}
            />

            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter Wi-Fi password"
              placeholderTextColor={C.muted}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
            />

            <TouchableOpacity
              onPress={() => setShowPassword(!showPassword)}
            >
              <Ionicons
                name={showPassword ? 'eye-off' : 'eye'}
                size={20}
                color={C.muted}
              />
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Connect button */}
      <TouchableOpacity
        style={styles.connectButton}
        onPress={connectWifi}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color={C.bg} />
        ) : (
          <>
            <Ionicons name="wifi" size={20} color={C.bg} />
            <Text style={styles.connectText}>
              Connect to Robot
            </Text>
          </>
        )}
      </TouchableOpacity>

      {/* Connection status */}
      <View style={styles.statusCard}>
        <View style={styles.statusHeader}>
          <Text style={styles.sectionTitle}>
            CONNECTION STATUS
          </Text>
          <View style={[
            styles.dot,
            { backgroundColor: connected ? C.green : C.red },
          ]} />
        </View>

        <Text style={styles.statusText}>
          {connected ? 'Robot Connected' : 'Not Connected'}
        </Text>

        <Text style={styles.ip}>
          ESP32 IP ADDRESS  •  192.168.4.1
        </Text>

        <TouchableOpacity
          style={styles.testButton}
          onPress={testRobot}
        >
          <Ionicons name="pulse" size={18} color={C.primary} />
          <Text style={styles.testText}>
            Test Robot Connection
          </Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.footer}>
        Make sure your ESP32 robot is powered on and its
        Wi-Fi access point is active.
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: C.bg },
  content: { padding: 22, paddingBottom: 45 },
  back: { flexDirection: 'row', alignItems: 'center', gap: 9 },
  backText: { color: 'white', fontSize: 15 },
  header: { alignItems: 'center', marginVertical: 30 },
  iconBox: {
    width: 75, height: 75, borderRadius: 23,
    backgroundColor: '#193747',
    alignItems: 'center', justifyContent: 'center',
    marginBottom: 15,
  },
  title: { color: 'white', fontSize: 25, fontWeight: '800' },
  subtitle: { color: C.muted, marginTop: 8, fontSize: 13 },
  sectionHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
    alignItems: 'center', marginBottom: 13,
  },
  sectionTitle: {
    color: C.muted, fontSize: 11,
    fontWeight: '800', letterSpacing: 1,
  },
  refresh: { flexDirection: 'row', gap: 6, alignItems: 'center' },
  refreshText: { color: C.primary, fontSize: 12 },
  networkCard: {
    backgroundColor: C.card, borderRadius: 17,
    borderWidth: 1, borderColor: C.border, overflow: 'hidden',
  },
  network: {
    flexDirection: 'row', alignItems: 'center',
    padding: 16, minHeight: 76,
  },
  selectedNetwork: { backgroundColor: '#163442' },
  divider: { borderBottomWidth: 1, borderColor: C.border },
  wifiIcon: {
    width: 40, height: 40, borderRadius: 12,
    backgroundColor: C.bg,
    alignItems: 'center', justifyContent: 'center',
  },
  networkInfo: { flex: 1, marginLeft: 13 },
  networkName: { color: 'white', fontWeight: '700', fontSize: 14 },
  security: { color: C.muted, fontSize: 11, marginTop: 5 },
  passwordCard: { marginTop: 25 },
  inputBox: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: C.card, borderRadius: 13,
    borderWidth: 1, borderColor: C.border,
    height: 55, paddingHorizontal: 14, gap: 12,
    marginTop: 13,
  },
  input: { flex: 1, color: 'white', fontSize: 14 },
  connectButton: {
    height: 55, backgroundColor: C.primary,
    borderRadius: 14, marginTop: 25,
    alignItems: 'center', justifyContent: 'center',
    flexDirection: 'row', gap: 10,
  },
  connectText: { color: C.bg, fontWeight: '800', fontSize: 15 },
  statusCard: {
    backgroundColor: C.card, borderRadius: 17,
    padding: 19, marginTop: 23,
    borderWidth: 1, borderColor: C.border,
  },
  statusHeader: {
    flexDirection: 'row', justifyContent: 'space-between',
  },
  dot: { width: 10, height: 10, borderRadius: 5 },
  statusText: { color: 'white', fontSize: 18, fontWeight: '800', marginTop: 18 },
  ip: { color: C.primary, fontSize: 11, marginTop: 9 },
  testButton: {
    borderWidth: 1, borderColor: C.primary,
    borderRadius: 11, marginTop: 19, padding: 13,
    flexDirection: 'row', justifyContent: 'center',
    alignItems: 'center', gap: 9,
  },
  testText: { color: C.primary, fontWeight: '700' },
  footer: {
    color: C.muted, textAlign: 'center',
    fontSize: 11, lineHeight: 18, marginTop: 22,
  },
});
