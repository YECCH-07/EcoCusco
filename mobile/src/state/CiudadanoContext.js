import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getOrCreateDeviceId } from '../utils/device';
import { getCiudadano, upsertCiudadano } from '../api/public';

const PROFILE_CACHE_KEY = '@ecocusco:profile';
const CiudadanoContext = createContext(null);

export const CiudadanoProvider = ({ children }) => {
  const [deviceId, setDeviceId] = useState(null);
  const [ciudadano, setCiudadano] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const refresh = useCallback(async (id) => {
    const did = id || deviceId;
    if (!did) return;
    try {
      const remote = await getCiudadano(did);
      if (remote) {
        setCiudadano(remote);
        await AsyncStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(remote));
      }
    } catch (err) {
      // Si falla red, ya tenemos el cache local
    }
  }, [deviceId]);

  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const id = await getOrCreateDeviceId();
        if (!mounted) return;
        setDeviceId(id);

        const cached = await AsyncStorage.getItem(PROFILE_CACHE_KEY);
        if (cached && mounted) {
          try { setCiudadano(JSON.parse(cached)); } catch {}
        }
        await refresh(id);
      } catch (err) {
        if (mounted) setError(err.message || 'Error al iniciar el dispositivo');
      } finally {
        if (mounted) setLoading(false);
      }
    })();
    return () => { mounted = false; };
  }, []);

  const save = useCallback(async (patch) => {
    if (!deviceId) throw new Error('Sin device_id');
    const payload = { device_id: deviceId, ...patch };
    const updated = await upsertCiudadano(payload);
    setCiudadano(updated);
    await AsyncStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(updated));
    return updated;
  }, [deviceId]);

  const value = useMemo(
    () => ({ deviceId, ciudadano, loading, error, refresh, save }),
    [deviceId, ciudadano, loading, error, refresh, save]
  );

  return <CiudadanoContext.Provider value={value}>{children}</CiudadanoContext.Provider>;
};

export const useCiudadano = () => {
  const ctx = useContext(CiudadanoContext);
  if (!ctx) throw new Error('useCiudadano fuera del provider');
  return ctx;
};
