import axios from 'axios';
import { Platform } from 'react-native';
import Constants from 'expo-constants';

const guessHostFromExpo = () => {
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoClient?.hostUri ||
    Constants.manifest?.hostUri ||
    '';
  if (!hostUri) return null;
  const host = hostUri.split(':')[0];
  return host;
};

const resolveBaseURL = () => {
  const fromExtra = Constants.expoConfig?.extra?.apiUrl;
  if (fromExtra) return fromExtra;

  if (Platform.OS === 'web') return 'http://localhost:5000';

  const host = guessHostFromExpo() || 'localhost';
  if (Platform.OS === 'android' && host === 'localhost') return 'http://10.0.2.2:5000';
  return `http://${host}:5000`;
};

const client = axios.create({
  baseURL: resolveBaseURL(),
  timeout: 8000,
});

export default client;
