
import { Ionicons } from '@expo/vector-icons';
import { Tabs } from 'expo-router';
import { type ComponentProps } from 'react';
import { StyleSheet, View } from 'react-native';

const COLORS = {
  background: '#101820',
  primary: '#00D4FF',
  muted: '#8FA3B5',
};

type IconName = ComponentProps<typeof Ionicons>['name'];

type TabIconProps = {
  name: IconName;
  focused: boolean;
};

function TabIcon({ name, focused }: TabIconProps) {
  return (
    <View style={styles.iconWrapper}>
      <Ionicons
        name={name}
        size={25}
        color={focused ? COLORS.primary : COLORS.muted}
      />

      {focused && <View style={styles.activeIndicator} />}
    </View>
  );
}

export default function AppTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,

        tabBarShowLabel: true,
        tabBarLabelPosition: 'below-icon',

        // Active and inactive colors
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.muted,

        // Tab bar styling
        tabBarStyle: styles.tabBar,
        tabBarItemStyle: styles.tabItem,
        tabBarLabelStyle: styles.label,

        // Tab bar background
        tabBarBackground: () => (
          <View style={styles.tabBackground} />
        ),
      }}
    >
      {/* HOME */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name="home-outline"
              focused={focused}
            />
          ),
        }}
      />

      {/* CONTROLLER */}
      <Tabs.Screen
        name="controller"
        options={{
          title: 'Control',
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name="game-controller-outline"
              focused={focused}
            />
          ),
        }}
      />

      {/* SETTINGS */}
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ focused }) => (
            <TabIcon
              name="settings-outline"
              focused={focused}
            />
          ),
        }}
      />

      {/* HIDDEN ROUTES */}
      <Tabs.Screen
        name="bluetooth"
        options={{
          href: null,
          headerShown: false,
        }}
      />

      <Tabs.Screen
        name="wifi"
        options={{ href: null }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 65,
    backgroundColor: COLORS.background,
    borderTopWidth: 0,
    elevation: 0,
    shadowOpacity: 0,
  },

  tabBackground: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  tabItem: {
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 2,
  },

  iconWrapper: {
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },

  activeIndicator: {
    position: 'absolute',
    bottom: -1,
    width: 18,
    height: 3,
    borderRadius: 3,
    backgroundColor: COLORS.primary,
  },

  label: {
    fontSize: 11,
    fontWeight: '700',
    lineHeight: 16,
    marginTop: 4,
    marginBottom: 0,
    textAlign: 'center',
  },
});
