
import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth } from '../config/firebaseConfig';

export default function DashboardScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleLogout = async () => {
    try {
      setLoading(true);
      setErrorMessage('');

      await signOut(auth);

      router.replace('/');
    } catch (error: any) {
      console.error('Error al cerrar sesión:', error);
      setErrorMessage('No se pudo cerrar la sesión. Inténtalo nuevamente.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>IT Support Tracker</Text>
          <Text style={styles.subtitle}>Panel principal</Text>
        </View>

        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.logoutText}>Cerrar sesión</Text>
          )}
        </TouchableOpacity>
      </View>

      <Text style={styles.welcome}>¡Bienvenido!</Text>
      <Text style={styles.description}>
        Consulta y administra tus incidentes de soporte técnico.
      </Text>

      {errorMessage !== '' && (
        <Text style={styles.errorMessage}>{errorMessage}</Text>
      )}

      <Text style={styles.sectionTitle}>Resumen de incidentes</Text>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>24</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#D97706' }]}>8</Text>
          <Text style={styles.statLabel}>Pendientes</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#2563EB' }]}>10</Text>
          <Text style={styles.statLabel}>En proceso</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: '#16A34A' }]}>6</Text>
          <Text style={styles.statLabel}>Resueltos</Text>
        </View>
      </View>

      <Text style={styles.sectionTitle}>Acciones</Text>

      <TouchableOpacity
        style={styles.actionButton}
        onPress={() => router.push('/register')}
      >
        <Text style={styles.actionTitle}>Registrar incidente</Text>
        <Text style={styles.actionDescription}>
          Crear un nuevo reporte de soporte técnico.
        </Text>
      </TouchableOpacity>

      <TouchableOpacity
        style={[styles.actionButton, styles.secondaryButton]}
        onPress={() => router.push('/incidents')}
      >
        <Text style={styles.actionTitle}>Consultar incidentes</Text>
        <Text style={styles.actionDescription}>
          Ver, editar y eliminar incidentes registrados.
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F3F4F6',
    padding: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
    marginTop: 15,
  },
  title: {
    fontSize: 23,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  subtitle: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 4,
  },
  logoutButton: {
    backgroundColor: '#DC2626',
    paddingVertical: 10,
    paddingHorizontal: 13,
    borderRadius: 8,
  },
  logoutText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
    fontSize: 13,
  },
  welcome: {
    fontSize: 25,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 8,
  },
  description: {
    fontSize: 15,
    color: '#6B7280',
    marginBottom: 25,
  },
  errorMessage: {
    color: '#991B1B',
    backgroundColor: '#FEE2E2',
    padding: 12,
    borderRadius: 8,
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 15,
  },
  statsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  statCard: {
    width: '48%',
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    marginBottom: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  statNumber: {
    fontSize: 30,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  statLabel: {
    fontSize: 14,
    color: '#6B7280',
    marginTop: 5,
  },
  actionButton: {
    backgroundColor: '#2563EB',
    padding: 20,
    borderRadius: 12,
    marginBottom: 15,
  },
  secondaryButton: {
    backgroundColor: '#1F2937',
  },
  actionTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 6,
  },
  actionDescription: {
    color: '#E5E7EB',
    fontSize: 14,
  },
});
