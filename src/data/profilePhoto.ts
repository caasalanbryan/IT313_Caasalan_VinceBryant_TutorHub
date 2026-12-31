
import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

type ProfilePhotoState = {
  userId: string | null;
  avatarUrl: string | null;
  setProfilePhoto: (userId: string, avatarUrl: string) => void;
  clearProfilePhoto: (userId: string) => void;
};

export const useProfilePhotoStore = create<ProfilePhotoState>()(
  persist(
    (set) => ({
      userId: null,
      avatarUrl: null,

      setProfilePhoto: (userId, avatarUrl) =>
        set({ userId, avatarUrl }),

      clearProfilePhoto: (userId) =>
        set((state) =>
          state.userId === userId
            ? { userId: null, avatarUrl: null }
            : state,
        ),
    }),
    {
      name: 'tutorhub:profile-photo:v1',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        userId: state.userId,
        avatarUrl: state.avatarUrl,
      }),
    },
  ),
);
