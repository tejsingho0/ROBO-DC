
import { useState } from 'react';
import {
  Pressable,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';

type Direction = 'Forward' | 'Backward' | 'Left' | 'Right';
type Movement = Direction | 'Stopped';

const COLORS = {
  background: '#101820',
  panel: '#182631',
  button: '#293D4B',
  buttonBorder: '#496273',
  primary: '#00D4FF',
  text: '#FFFFFF',
  muted: '#8FA3B5',
  danger: '#D62828',
  dangerBorder: '#FF6B6B',
  success: '#27D69B',
};

type DirectionButtonProps = {
  icon: string;
  direction: Direction;
  buttonSize: number;
  onMove: (direction: Direction) => void;
  onStop: () => void;
};

function DirectionButton({
  icon,
  direction,
  buttonSize,
  onMove,
  onStop,
}: DirectionButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={direction}
      onPressIn={() => onMove(direction)}
      onPressOut={onStop}
      style={({ pressed }) => [
        styles.directionButton,
        {
          width: buttonSize,
          height: buttonSize,
          borderRadius: buttonSize * 0.18,
        },
        pressed && styles.activeButton,
      ]}
    >
      <Text
        style={[
          styles.directionIcon,
          { fontSize: buttonSize * 0.4 },
        ]}
      >
        {icon}
      </Text>
    </Pressable>
  );
}

type MovementPanelProps = {
  buttonSize: number;
  movement: Movement;
  onMove: (direction: Direction) => void;
  onStop: () => void;
};

function MovementPanel({
  buttonSize,
  movement,
  onMove,
  onStop,
}: MovementPanelProps) {
  const EmptyButton = () => (
    <View
      style={{
        width: buttonSize,
        height: buttonSize,
      }}
    />
  );

  return (
    <View style={styles.controllerPanel}>
      

      {/* D-PAD */}
      <View style={styles.dpad}>
        {/* TOP */}
        <View style={styles.dpadRow}>
          <EmptyButton />

          <DirectionButton
            icon="▲"
            direction="Forward"
            buttonSize={buttonSize}
            onMove={onMove}
            onStop={onStop}
          />

          <EmptyButton />
        </View>

        {/* MIDDLE */}
        <View style={styles.dpadRow}>
          <DirectionButton
            icon="◀"
            direction="Left"
            buttonSize={buttonSize}
            onMove={onMove}
            onStop={onStop}
          />

          <View
            style={[
              styles.dpadCenter,
              {
                width: buttonSize,
                height: buttonSize,
                borderRadius: buttonSize * 0.25,
              },
            ]}
          />

          <DirectionButton
            icon="▶"
            direction="Right"
            buttonSize={buttonSize}
            onMove={onMove}
            onStop={onStop}
          />
        </View>

        {/* BOTTOM */}
        <View style={styles.dpadRow}>
          <EmptyButton />

          <DirectionButton
            icon="▼"
            direction="Backward"
            buttonSize={buttonSize}
            onMove={onMove}
            onStop={onStop}
          />

          <EmptyButton />
        </View>
      </View>
    </View>
  );
}

export default function HomeScreen() {
  const { width, height } = useWindowDimensions();

  const [movement, setMovement] = useState<Movement>('Stopped');

  const horizontalPadding = width < 400 ? 8 : 12;
  const panelGap = 12;

  // Calculate each panel's available width
  const panelWidth =
    (width - horizontalPadding * 2 - panelGap) / 2;

  // Calculate responsive D-pad button size
  const buttonSize = Math.max(
    1,
    Math.min(
      120,
      (height - 155) / 3,
      (panelWidth - 55) / 3
    )
  );

  const handleMove = (direction: Direction) => {
    setMovement(direction);
  };

  const stopRobot = () => {
    setMovement('Stopped');
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        { paddingHorizontal: horizontalPadding },
      ]}
    >
      <StatusBar
        barStyle="light-content"
        backgroundColor={COLORS.background}
      />

      {/* HEADER */}
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={styles.appTitle}>
            ROBOT CONTROL
          </Text>

          <Text style={styles.subtitle}>
            ESP32 REMOTE CONTROLLER
          </Text>
        </View>

        {/* CONNECTION BUTTONS */}
        <View style={styles.connectionButtons}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Bluetooth"
            style={({ pressed }) => [
              styles.connectionButton,
              pressed && styles.connectionButtonPressed,
            ]}
          >
            <Ionicons
              name="bluetooth"
              size={18}
              color={COLORS.primary}
            />

            <Text style={styles.connectionButtonText}>
              BT
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Wi-Fi"
            style={({ pressed }) => [
              styles.connectionButton,
              pressed && styles.connectionButtonPressed,
            ]}
          >
            <Ionicons
              name="wifi"
              size={18}
              color={COLORS.success}
            />

            <Text style={styles.connectionButtonText}>
              WI-FI
            </Text>
          </Pressable>
        </View>
      </View>

      {/* TWO MOVEMENT CONTROL PANELS */}
      <View style={styles.mainContent}>
        <MovementPanel
          buttonSize={buttonSize}
          movement={movement}
          onMove={handleMove}
          onStop={stopRobot}
        />

        <MovementPanel
          buttonSize={buttonSize}
          movement={movement}
          onMove={handleMove}
          onStop={stopRobot}
        />
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  // HEADER
  header: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: '#263A48',
    paddingVertical: 5,
  },

  headerText: {
    flexShrink: 1,
  },

  appTitle: {
    color: COLORS.text,
    fontSize: 17,
    fontWeight: '900',
    letterSpacing: 1.5,
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 8,
    letterSpacing: 1.3,
    marginTop: 2,
  },

  // CONNECTION BUTTONS
  connectionButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginLeft: 8,
  },

  connectionButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingHorizontal: 12,
    paddingVertical: 8,
    backgroundColor: 'rgba(40, 62, 77, 0.78)',
    borderWidth: 1,
    borderColor: 'rgba(180, 220, 235, 0.25)',
    borderRadius: 13,
    elevation: 5,
    shadowColor: '#00D4FF',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },

  connectionButtonPressed: {
    backgroundColor: '#123C4B',
    borderColor: COLORS.primary,
    transform: [{ scale: 0.95 }],
  },

  connectionButtonText: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
  },

  // MAIN CONTENT
  mainContent: {
    flex: 1,
    minHeight: 0,
    flexDirection: 'row',
    alignItems: 'stretch',
    justifyContent: 'center',
    gap: 12,
    paddingVertical: 8,
  },

  // CONTROLLER PANEL
  controllerPanel: {
    flex: 1,
    minWidth: 0,
    minHeight: 0,
    backgroundColor: COLORS.panel,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: '#344B5B',
    padding: 10,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },

  panelHeader: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  panelTitle: {
    color: COLORS.text,
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 0.7,
    flexShrink: 1,
  },

  movementStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
  },

  panelSubtitle: {
    color: COLORS.primary,
    fontSize: 8,
    fontWeight: '800',
  },

  // D-PAD
  dpad: {
    alignItems: 'center',
    gap: 5,
  },

  dpadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },

  directionButton: {
    backgroundColor: COLORS.button,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 3,
    borderColor: COLORS.buttonBorder,
    elevation: 7,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.4,
    shadowRadius: 5,
  },

  directionIcon: {
    color: COLORS.primary,
    fontWeight: '900',
    textAlign: 'center',
  },

  activeButton: {
    backgroundColor: '#006D86',
    borderColor: COLORS.primary,
    transform: [{ scale: 0.94 }],
  },

  dpadCenter: {
    backgroundColor: COLORS.background,
    borderWidth: 2,
    borderColor: '#344B5B',
    alignItems: 'center',
    justifyContent: 'center',
  },

  instruction: {
    color: COLORS.muted,
    fontSize: 7,
    fontWeight: '700',
    letterSpacing: 0.4,
    marginTop: 12,
    textAlign: 'center',
  },

  // EMERGENCY STOP
  emergencyButton: {
    width: '85%',
    maxWidth: 300,
    minHeight: 36,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: COLORS.danger,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 8,
    alignSelf: 'center',
    borderWidth: 2,
    borderColor: COLORS.dangerBorder,
    elevation: 5,
    gap: 7,
  },

  emergencyPressed: {
    backgroundColor: '#8F1515',
    transform: [{ scale: 0.97 }],
  },

  emergencyText: {
    color: COLORS.text,
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 0.8,
  },

  // FOOTER
  footer: {
    minHeight: 28,
    borderTopWidth: 1,
    borderTopColor: '#263A48',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  footerItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },

  footerDot: {
    width: 6,
    height: 6,
    borderRadius: 5,
    backgroundColor: COLORS.primary,
    marginRight: 7,
  },

  footerText: {
    color: COLORS.muted,
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1,
  },
});
