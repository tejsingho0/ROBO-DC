import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { mmkvStorage } from './mmkvStorage';

export interface ControllerButton {
  id: string;
  title: string;
  command: string;
}

interface ControllerState {
  buttons: ControllerButton[];

  addButton: (title: string, command: string) => void;

  updateButton: (
    id: string,
    title: string,
    command: string
  ) => void;

  deleteButton: (id: string) => void;
}

export const useControllerStore = create<ControllerState>()(
  persist(
    (set) => ({
      buttons: [],

      addButton: (title, command) =>
        set((state) => ({
          buttons: [
            ...state.buttons,
            {
              id: `${Date.now()}-${Math.random()}`,
              title,
              command,
            },
          ],
        })),

      updateButton: (id, title, command) =>
        set((state) => ({
          buttons: state.buttons.map((item) =>
            item.id === id
              ? { ...item, title, command }
              : item
          ),
        })),

      deleteButton: (id) =>
        set((state) => ({
          buttons: state.buttons.filter(
            (item) => item.id !== id
          ),
        })),
    }),
    {
      name: 'controller-buttons',
      storage: createJSONStorage(() => mmkvStorage),
    }
  )
);