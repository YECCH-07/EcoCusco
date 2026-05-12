import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Application from 'expo-application';
import { Platform } from 'react-native';

const STORAGE_KEY = '@ecocusco:device_id';

const generateId = () => {
  const rand = () => Math.random().toString(36).slice(2, 10);
  return `dev-${rand()}${rand()}`;
};

export const getOrCreateDeviceId = async () => {
  let id = await AsyncStorage.getItem(STORAGE_KEY);
  if (id) return id;

  if (Platform.OS === 'android') {
    try {
      const native = Application.getAndroidId();
      if (native) {
        id = `and-${native}`;
      }
    } catch {}
  } else if (Platform.OS === 'ios') {
    try {
      const native = await Application.getIosIdForVendorAsync();
      if (native) id = `ios-${native}`;
    } catch {}
  }

  if (!id) id = generateId();
  await AsyncStorage.setItem(STORAGE_KEY, id);
  return id;
};
