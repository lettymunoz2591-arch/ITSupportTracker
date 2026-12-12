
import { useRouter } from 'expo-router';
import {
    collection,
    getDocs,
    orderBy,
    query,
    where,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth, db } from '../config/firebaseConfig';

type Incident = {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  createdBy: string;
};

export default function IncidentListScreen() {
  const router = useRouter();

  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadIncidents = async () => {
      try {
        setLoading(true);
        setError('');

        const currentUser = auth.currentUser;

        console.log('USUARIO ACTUAL:', currentUser?.uid);
        console.log('CORREO ACTUAL:', currentUser?.email);

        if (!currentUser) {
          setError('Debes iniciar sesión para consultar los incidentes.');
          return;
        }

        const incidentsQuery = query(
          collection(db, 'incidents'),
          where('createdBy', '==', currentUser.uid),
          orderBy('createdAt', 'desc')
        );

        console.log('CONSULTANDO INCIDENTES DEL UID:', currentUser.uid);

        const snapshot = await getDocs(incidentsQuery);

        console.log('INCIDENTES ENCONTRADOS:', snapshot.size);

        const data = snapshot.docs.map((document) => ({
          id: document.id,
          ...document.data(),
        })) as Incident[];

        setIncidents(data);

      } catch (err: any) {
        console.error('ERROR AL CONSULTAR FIREBASE:', err);
        console.log('CODIGO DEL ERROR:', err.code);
        console.log('MENSAJE DEL ERROR:', err.message);

        setError(
          err.message || 'No fue posible cargar los incidentes.'
        );
      } finally {
        setLoading(false);
      }
    };

    loadIncidents();
  }, []);

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Incidentes</Text>

      <Text style={styles.subtitle}>
        Consulta los incidentes registrados
      </Text>

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.push('/dashboard')}
      >
        <Text style={styles.backButtonText}>← Volver al inicio</Text>
      </TouchableOpacity>

      {loading ? (
        <View style={styles.messageContainer}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.message}>
            Cargando incidentes...
          </Text>
        </View>
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : incidents.length === 0 ? (
        <Text style={styles.message}>
          No hay incidentes registrados por este usuario.
        </Text>
      ) : (
        incidents.map((incident) => (
          <TouchableOpacity
            key={incident.id}
            style={styles.card}
            onPress={() =>
              router.push({
                pathname: '/detail',
                params: { id: incident.id },
              })
            }
          >
            <Text style={styles.incidentTitle}>
              {incident.title || 'Sin título'}
            </Text>

            <Text style={styles.info}>
              Categoría: {incident.category}
            </Text>

            <Text style={styles.info}>
              Prioridad: {incident.priority}
            </Text>

            <Text style={styles.info}>
              Estado: {incident.status}
            </Text>

            <Text style={styles.date}>
              Fecha: {incident.createdAt}
            </Text>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#1F2937',
    marginTop: 25,
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 5,
    marginBottom: 20,
  },
  backButton: {
    marginBottom: 20,
  },
  backButtonText: {
    color: '#2563EB',
    fontSize: 15,
    fontWeight: '600',
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 12,
    marginBottom: 15,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  incidentTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 10,
  },
  info: {
    fontSize: 14,
    color: '#4B5563',
    marginBottom: 6,
  },
  date: {
    fontSize: 13,
    color: '#9CA3AF',
    marginTop: 5,
  },
  messageContainer: {
    alignItems: 'center',
    padding: 30,
  },
  message: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 12,
    textAlign: 'center',
  },
  error: {
    color: '#DC2626',
    textAlign: 'center',
    padding: 20,
  },
});
