
import { Stack, useRouter, useSegments } from 'expo-router';
import { onAuthStateChanged, User } from 'firebase/auth';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { auth } from '../config/firebaseConfig';

export default function RootLayout() {
  const router = useRouter();
  const segments = useSegments();

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);

  // Detectar si existe una sesión activa en Firebase
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });

    return unsubscribe;
  }, []);

  // Proteger las pantallas de la aplicación
  useEffect(() => {
    if (!authReady) {
      return;
    }

    const currentRoute = segments.join('/');

    const isLoginScreen =
      currentRoute === '' || currentRoute === 'index';

    // Si no hay sesión, regresar al Login
    if (!user && !isLoginScreen) {
      router.replace('/');
    }

    // Si ya hay sesión, evitar que vuelva al Login
    if (user && isLoginScreen) {
      router.replace('/dashboard');
    }
  }, [user, authReady, segments, router]);

  // Mostrar indicador mientras Firebase verifica la sesión
  if (!authReady) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#F3F4F6',
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
      </View>
    );
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="dashboard" />
      <Stack.Screen name="register" />
      <Stack.Screen name="incidents" />
      <Stack.Screen name="detail" />
      <Stack.Screen name="explore" />
    </Stack>
  );
}
