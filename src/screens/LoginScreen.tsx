
import { useRouter } from 'expo-router';
import {
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
} from 'firebase/auth';
import { useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth } from '../config/firebaseConfig';

export default function LoginScreen() {
  const router = useRouter();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRegistering, setIsRegistering] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const handleAuthentication = async () => {
    setMessage('');

    if (!email.trim() || !password) {
      setMessageType('error');
      setMessage('Ingresa tu correo electrónico y contraseña.');
      return;
    }

    try {
      setLoading(true);

      if (isRegistering) {
        await createUserWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );

        setMessageType('success');
        setMessage('¡Cuenta creada correctamente!');
      } else {
        await signInWithEmailAndPassword(
          auth,
          email.trim(),
          password
        );
      }

      router.replace('/dashboard');

    } catch (error: any) {
      console.error('Error de autenticación:', error);

      setMessageType('error');

      if (error.code === 'auth/email-already-in-use') {
        setMessage('Este correo electrónico ya está registrado.');
      } else if (error.code === 'auth/invalid-email') {
        setMessage('El correo electrónico no es válido.');
      } else if (
        error.code === 'auth/invalid-credential' ||
        error.code === 'auth/wrong-password' ||
        error.code === 'auth/user-not-found'
      ) {
        setMessage('Correo o contraseña incorrectos.');
      } else if (error.code === 'auth/weak-password') {
        setMessage('La contraseña debe tener al menos 6 caracteres.');
      } else {
        setMessage(error.message || 'Ocurrió un error. Inténtalo nuevamente.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>IT Support Tracker</Text>

        <Text style={styles.subtitle}>
          {isRegistering
            ? 'Crea una cuenta para continuar'
            : 'Inicia sesión para continuar'}
        </Text>

        {message !== '' && (
          <View
            style={[
              styles.messageBox,
              messageType === 'success'
                ? styles.successBox
                : styles.errorBox,
            ]}
          >
            <Text
              style={[
                styles.messageText,
                messageType === 'success'
                  ? styles.successText
                  : styles.errorText,
              ]}
            >
              {message}
            </Text>
          </View>
        )}

        <TextInput
          style={styles.input}
          placeholder="Correo electrónico"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <TextInput
          style={styles.input}
          placeholder="Contraseña"
          value={password}
          onChangeText={setPassword}
          secureTextEntry
        />

        <TouchableOpacity
          style={styles.button}
          onPress={handleAuthentication}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              {isRegistering ? 'Crear cuenta' : 'Ingresar'}
            </Text>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.switchButton}
          onPress={() => {
            setIsRegistering(!isRegistering);
            setMessage('');
          }}
        >
          <Text style={styles.switchText}>
            {isRegistering
              ? '¿Ya tienes cuenta? Inicia sesión'
              : '¿No tienes cuenta? Regístrate'}
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 25,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  title: {
    fontSize: 27,
    fontWeight: 'bold',
    color: '#1F2937',
    textAlign: 'center',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    textAlign: 'center',
    marginBottom: 25,
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 14,
    fontSize: 15,
    marginBottom: 15,
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 10,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  switchButton: {
    marginTop: 20,
    alignItems: 'center',
  },
  switchText: {
    color: '#2563EB',
    fontSize: 14,
    fontWeight: '600',
  },
  messageBox: {
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  successBox: {
    backgroundColor: '#DCFCE7',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
  },
  messageText: {
    textAlign: 'center',
    fontSize: 14,
  },
  successText: {
    color: '#166534',
  },
  errorText: {
    color: '#991B1B',
  },
});
