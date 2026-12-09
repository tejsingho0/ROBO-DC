
import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import {
    Alert,
    SafeAreaView,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { useControllerStore } from '../../store/controllerStore';

const COLORS = {
  background: '#101820',
  card: '#182631',
  primary: '#00D4FF',
  text: '#FFFFFF',
  muted: '#8FA3B5',
  danger: '#FF5C65',
  success: '#00E5A0',
  border: '#263B49',
};

export default function Controller() {
  // Replace this with your actual BLE/Wi-Fi connection state.
  const isConnected = false;

  const {
    buttons,
    addButton,
    updateButton,
    deleteButton,
  } = useControllerStore();

  const [modalVisible, setModalVisible] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [buttonTitle, setButtonTitle] = useState('');
  const [buttonCommand, setButtonCommand] = useState('');

  // Reset form
  const resetForm = () => {
    setButtonTitle('');
    setButtonCommand('');
    setEditingId(null);
  };

  // Open Add
  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  // Open Edit
  const openEditModal = (
    id: string,
    title: string,
    command: string
  ) => {
    setEditingId(id);
    setButtonTitle(title);
    setButtonCommand(command);
    setModalVisible(true);
  };

  // Close Overlay
  const closeModal = () => {
    setModalVisible(false);
    resetForm();
  };

  // Send Robot Command
  const sendCommand = (command: string) => {
    if (!isConnected) {
      Alert.alert(
        'Device Disconnected',
        'Please connect your ESP32 first.'
      );
      return;
    }

    // TODO: Send command using BLE or Wi-Fi.
    console.log('Robot command:', command);
  };

  // Save / Update
  const saveButton = () => {
    const title = buttonTitle.trim();
    const command = buttonCommand.trim();

    if (!title || !command) {
      Alert.alert(
        'Required Fields',
        'Please enter both button name and command.'
      );
      return;
    }

    try {
      if (editingId) {
        updateButton(editingId, title, command);
      } else {
        addButton(title, command);
      }

      closeModal();
    } catch (error) {
      console.error('Save command error:', error);
      Alert.alert('Error', 'Unable to save command.');
    }
  };

  // Delete
  const confirmDelete = (id: string, title: string) => {
    Alert.alert(
      'Delete Button',
      `Are you sure you want to delete "${title}"?`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteButton(id),
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.content}>

        {/* HEADER */}
        <View style={styles.header}>
         

          {/* <View style={styles.headerRight}> */}
            {/* CONNECTION STATUS */}
            <View
              style={[
                styles.connectionBadge,
                {
                  backgroundColor: isConnected
                    ? '#123D32'
                    : '#3B2529',
                },
              ]}
            >
              <View
                style={[
                  styles.statusDot,
                  {
                    backgroundColor: isConnected
                      ? COLORS.success
                      : COLORS.danger,
                  },
                ]}
              />

              <Text
                style={[
                  styles.connectionText,
                  {
                    color: isConnected
                      ? COLORS.success
                      : '#FF737B',
                  },
                ]}
              >
                {isConnected ? 'Connected' : 'Disconnected'}
              </Text>
            </View>

            {/* ADD BUTTON */}
            <TouchableOpacity
              style={styles.addButton}
              onPress={openAddModal}
              activeOpacity={0.7}
            >
              <Ionicons
                name="add"
                size={18}
                color={COLORS.background}
              />

              <Text style={styles.addButtonText}>
                ADD BUTTON
              </Text>
            </TouchableOpacity>
          </View>
        {/* </View> */}

        {/* CUSTOM COMMANDS */}
        <View style={styles.customSection}>

          {buttons.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Ionicons
                name="hardware-chip-outline"
                size={34}
                color={COLORS.muted}
              />

              <Text style={styles.emptyTitle}>
                No Custom Commands
              </Text>

              <Text style={styles.emptyText}>
                Add your first robot command.
              </Text>

              <TouchableOpacity
                style={styles.emptyAddButton}
                onPress={openAddModal}
              >
                <Ionicons
                  name="add"
                  size={18}
                  color={COLORS.background}
                />

                <Text style={styles.addButtonText}>
                  ADD COMMAND
                </Text>
              </TouchableOpacity>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.customButtons}
            >
              {buttons.map((item) => (
                <View
                  key={item.id}
                  style={styles.customButtonCard}
                >
                  <TouchableOpacity
                    style={styles.customCommand}
                    onPress={() => sendCommand(item.command)}
                    activeOpacity={0.7}
                  >
                   

                    <Text style={styles.customCommandTitle}>
                      {item.title}
                    </Text>

                    <Text style={styles.customCommandSubtitle}>
                      {item.command}
                    </Text>
                  </TouchableOpacity>

                  {/* EDIT / DELETE */}
                  <View style={styles.actionRow}>
                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() =>
                        openEditModal(
                          item.id,
                          item.title,
                          item.command
                        )
                      }
                    >
                      <Ionicons
                        name="create-outline"
                        size={19}
                        color={COLORS.primary}
                      />
                    </TouchableOpacity>

                    <TouchableOpacity
                      style={styles.actionButton}
                      onPress={() =>
                        confirmDelete(item.id, item.title)
                      }
                    >
                      <Ionicons
                        name="trash-outline"
                        size={19}
                        color={COLORS.danger}
                      />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          )}
        </View>

      </View>

      {/* CUSTOM IN-SCREEN OVERLAY */}
      {modalVisible && (
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>

            {/* MODAL HEADER */}
            <View style={styles.modalHeader}>
              <View>
                <Text style={styles.modalTitle}>
                  {editingId
                    ? 'Edit Command'
                    : 'Add Custom Command'}
                </Text>

                <Text style={styles.modalSubtitle}>
                  Configure your robot command
                </Text>
              </View>

              <TouchableOpacity
                style={styles.closeButton}
                onPress={closeModal}
              >
                <Ionicons
                  name="close"
                  size={24}
                  color={COLORS.muted}
                />
              </TouchableOpacity>
            </View>

            {/* BUTTON NAME */}
            <Text style={styles.inputLabel}>
              BUTTON NAME
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Example: Dance"
              placeholderTextColor={COLORS.muted}
              value={buttonTitle}
              onChangeText={setButtonTitle}
              autoCapitalize="words"
              returnKeyType="next"
            />

            {/* COMMAND */}
            <Text style={styles.inputLabel}>
              COMMAND
            </Text>

            <TextInput
              style={styles.input}
              placeholder="Example: DANCE"
              placeholderTextColor={COLORS.muted}
              value={buttonCommand}
              onChangeText={setButtonCommand}
              autoCapitalize="characters"
              autoCorrect={false}
              returnKeyType="done"
            />

            {/* SAVE */}
            <TouchableOpacity
              style={styles.saveButton}
              onPress={saveButton}
              activeOpacity={0.8}
            >
              <Ionicons
                name="checkmark-circle-outline"
                size={19}
                color={COLORS.background}
              />

              <Text style={styles.saveButtonText}>
                {editingId
                  ? 'UPDATE COMMAND'
                  : 'SAVE COMMAND'}
              </Text>
            </TouchableOpacity>

            {/* CANCEL */}
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={closeModal}
            >
              <Text style={styles.cancelButtonText}>
                CANCEL
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },

  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 14,
  },

  // HEADER
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  logo: {
    color: COLORS.text,
    fontSize: 22,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  subtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 3,
  },

  connectionBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 20,
    gap: 7,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },

  connectionText: {
    fontSize: 11,
    fontWeight: '700',
  },

  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },

  addButtonText: {
    color: COLORS.background,
    fontSize: 10,
    fontWeight: '900',
  },

  // CUSTOM COMMANDS
  customSection: {
    flex: 1,
    marginTop: 28,
  },

  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },

  sectionTitle: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  countText: {
    color: COLORS.primary,
    fontSize: 11,
    fontWeight: '700',
  },

  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    backgroundColor: COLORS.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    gap: 10,
  },

  emptyTitle: {
    color: COLORS.text,
    fontSize: 15,
    fontWeight: '800',
  },

  emptyText: {
    color: COLORS.muted,
    fontSize: 12,
  },

  emptyAddButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 8,
  },

  customButtons: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    paddingBottom: 20,
  },

  customButtonCard: {
    width: '48%',
    backgroundColor: COLORS.card,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 12,
  },

  customCommand: {
    alignItems: 'flex-start',
    paddingBottom: 12,
  },

  commandIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: '#103441',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },

  customCommandTitle: {
    color: COLORS.text,
    fontSize: 13,
    fontWeight: '700',
  },

  customCommandSubtitle: {
    color: COLORS.muted,
    fontSize: 10,
    marginTop: 5,
  },

  actionRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    paddingTop: 9,
  },

  actionButton: {
    padding: 3,
  },

  // IN-SCREEN OVERLAY
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    elevation: 20,
    backgroundColor: 'rgba(0,0,0,0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },

  modalContainer: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
  },

  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },

  modalTitle: {
    color: COLORS.text,
    fontSize: 18,
    fontWeight: '800',
  },

  modalSubtitle: {
    color: COLORS.muted,
    fontSize: 11,
    marginTop: 5,
  },

  closeButton: {
    padding: 5,
  },

  inputLabel: {
    color: COLORS.muted,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },

  input: {
    backgroundColor: COLORS.background,
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 9,
    paddingHorizontal: 13,
    paddingVertical: 12,
    color: COLORS.text,
    fontSize: 14,
    marginBottom: 18,
  },

  saveButton: {
    backgroundColor: COLORS.primary,
    padding: 14,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: 8,
    marginTop: 5,
  },

  saveButtonText: {
    color: COLORS.background,
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 1,
  },

  cancelButton: {
    alignItems: 'center',
    padding: 12,
    marginTop: 5,
  },

  cancelButtonText: {
    color: COLORS.muted,
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1,
  },
});
