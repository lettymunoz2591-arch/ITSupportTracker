
import { useLocalSearchParams, useRouter } from 'expo-router';
import {
    deleteDoc,
    doc,
    getDoc,
    updateDoc,
} from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth, db } from '../config/firebaseConfig';

type Incident = {
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  createdAt: string;
  createdBy: string;
};

export default function IncidentDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();

  const [incident, setIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('success');

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Software');
  const [priority, setPriority] = useState('Media');
  const [status, setStatus] = useState('Pendiente');

  useEffect(() => {
    const loadIncident = async () => {
      try {
        setLoading(true);
        setMessage('');

        if (!id) {
          throw new Error('No se recibió el identificador.');
        }

        const currentUser = auth.currentUser;

        if (!currentUser) {
          throw new Error('Debes iniciar sesión para consultar este incidente.');
        }

        const incidentRef = doc(db, 'incidents', id);
        const snapshot = await getDoc(incidentRef);

        if (!snapshot.exists()) {
          throw new Error('El incidente no fue encontrado.');
        }

        const data = snapshot.data() as Incident;

        if (data.createdBy !== currentUser.uid) {
          throw new Error('No tienes permiso para consultar este incidente.');
        }

        setIncident(data);
        setTitle(data.title || '');
        setDescription(data.description || '');
        setCategory(data.category || 'Software');
        setPriority(data.priority || 'Media');
        setStatus(data.status || 'Pendiente');

      } catch (err: any) {
        console.error('Error al consultar:', err);
        setMessageType('error');
        setMessage(err.message || 'No fue posible cargar el incidente.');
      } finally {
        setLoading(false);
      }
    };

    loadIncident();
  }, [id]);

  const saveChanges = async () => {
    if (!title.trim() || !description.trim()) {
      setMessageType('error');
      setMessage('Completa el título y la descripción.');
      return;
    }

    try {
      setSaving(true);
      setMessage('');

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error('Debes iniciar sesión para modificar incidentes.');
      }

      if (!id) {
        throw new Error('No se recibió el identificador del incidente.');
      }

      const incidentRef = doc(db, 'incidents', id);
      const snapshot = await getDoc(incidentRef);

      if (!snapshot.exists()) {
        throw new Error('El incidente ya no existe.');
      }

      const existingIncident = snapshot.data();

      if (existingIncident.createdBy !== currentUser.uid) {
        throw new Error('No tienes permiso para modificar este incidente.');
      }

      const updatedIncident = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status,
      };

      await updateDoc(incidentRef, updatedIncident);

      setIncident({
        ...existingIncident,
        ...updatedIncident,
      } as Incident);

      setEditing(false);
      setMessageType('success');
      setMessage('¡Incidente actualizado correctamente!');

    } catch (err: any) {
      console.error('Error al actualizar:', err);
      setMessageType('error');
      setMessage(err.message || 'No fue posible actualizar el incidente.');
    } finally {
      setSaving(false);
    }
  };

  const deleteIncident = async () => {
    try {
      setSaving(true);
      setMessage('');

      const currentUser = auth.currentUser;

      if (!currentUser) {
        throw new Error('Debes iniciar sesión para eliminar incidentes.');
      }

      if (!id) {
        throw new Error('No se recibió el identificador del incidente.');
      }

      const incidentRef = doc(db, 'incidents', id);
      const snapshot = await getDoc(incidentRef);

      if (!snapshot.exists()) {
        throw new Error('El incidente ya no existe.');
      }

      const existingIncident = snapshot.data();

      if (existingIncident.createdBy !== currentUser.uid) {
        throw new Error('No tienes permiso para eliminar este incidente.');
      }

      await deleteDoc(incidentRef);

      router.replace('/incidents');

    } catch (err: any) {
      console.error('Error al eliminar:', err);
      setMessageType('error');
      setMessage(err.message || 'No fue posible eliminar el incidente.');
    } finally {
      setSaving(false);
    }
  };

  const confirmDelete = () => {
    if (Platform.OS === 'web') {
      const confirmed = window.confirm(
        '¿Estás seguro de que deseas eliminar este incidente? Esta acción no se puede deshacer.'
      );

      if (confirmed) {
        deleteIncident();
      }
    } else {
      Alert.alert(
        'Eliminar incidente',
        '¿Estás seguro de que deseas eliminar este incidente? Esta acción no se puede deshacer.',
        [
          { text: 'Cancelar', style: 'cancel' },
          {
            text: 'Eliminar',
            style: 'destructive',
            onPress: deleteIncident,
          },
        ]
      );
    }
  };

  const renderOptions = (
    options: string[],
    selected: string,
    onSelect: (value: string) => void
  ) => (
    <View style={styles.optionsContainer}>
      {options.map((option) => (
        <TouchableOpacity
          key={option}
          style={[
            styles.option,
            selected === option && styles.selectedOption,
          ]}
          onPress={() => onSelect(option)}
        >
          <Text
            style={[
              styles.optionText,
              selected === option && styles.selectedOptionText,
            ]}
          >
            {option}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#2563EB" />
        <Text style={styles.message}>Cargando incidente...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Detalle del incidente</Text>

      {incident ? (
        <View style={styles.card}>
          {editing ? (
            <>
              <Text style={styles.label}>Título</Text>
              <TextInput
                style={styles.input}
                value={title}
                onChangeText={setTitle}
              />

              <Text style={styles.label}>Descripción</Text>
              <TextInput
                style={[styles.input, styles.descriptionInput]}
                value={description}
                onChangeText={setDescription}
                multiline
                textAlignVertical="top"
              />

              <Text style={styles.label}>Categoría</Text>
              {renderOptions(
                ['Hardware', 'Software', 'Red', 'Otro'],
                category,
                setCategory
              )}

              <Text style={styles.label}>Prioridad</Text>
              {renderOptions(
                ['Baja', 'Media', 'Alta'],
                priority,
                setPriority
              )}

              <Text style={styles.label}>Estado</Text>
              {renderOptions(
                ['Pendiente', 'En proceso', 'Resuelta'],
                status,
                setStatus
              )}

              <TouchableOpacity
                style={styles.button}
                onPress={saveChanges}
                disabled={saving}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Guardar cambios</Text>
                )}
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setTitle(incident.title);
                  setDescription(incident.description);
                  setCategory(incident.category);
                  setPriority(incident.priority);
                  setStatus(incident.status);
                  setEditing(false);
                  setMessage('');
                }}
                disabled={saving}
              >
                <Text style={styles.cancelText}>Cancelar edición</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <Text style={styles.incidentTitle}>{incident.title}</Text>

              <Text style={styles.label}>Descripción</Text>
              <Text style={styles.value}>{incident.description}</Text>

              <Text style={styles.label}>Categoría</Text>
              <Text style={styles.value}>{incident.category}</Text>

              <Text style={styles.label}>Prioridad</Text>
              <Text style={styles.value}>{incident.priority}</Text>

              <Text style={styles.label}>Estado</Text>
              <Text style={styles.value}>{incident.status}</Text>

              <Text style={styles.label}>Fecha de creación</Text>
              <Text style={styles.value}>{incident.createdAt}</Text>

              <TouchableOpacity
                style={styles.button}
                onPress={() => {
                  setMessage('');
                  setEditing(true);
                }}
                disabled={saving}
              >
                <Text style={styles.buttonText}>Editar incidente</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.deleteButton}
                onPress={confirmDelete}
                disabled={saving}
              >
                <Text style={styles.buttonText}>Eliminar incidente</Text>
              </TouchableOpacity>
            </>
          )}

          {message !== '' && (
            <Text
              style={[
                styles.message,
                messageType === 'error' && styles.error,
              ]}
            >
              {message}
            </Text>
          )}
        </View>
      ) : (
        <View style={styles.card}>
          <Text style={styles.error}>
            {message || 'No fue posible cargar el incidente.'}
          </Text>
        </View>
      )}

      <TouchableOpacity
        style={styles.backButton}
        onPress={() => router.replace('/incidents')}
      >
        <Text style={styles.backText}>Volver a incidentes</Text>
      </TouchableOpacity>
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
    marginBottom: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  incidentTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#6B7280',
    marginTop: 15,
    marginBottom: 5,
  },
  value: {
    fontSize: 16,
    color: '#374151',
  },
  input: {
    backgroundColor: '#F9FAFB',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
  },
  descriptionInput: {
    height: 100,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#D1D5DB',
    backgroundColor: '#FFFFFF',
  },
  selectedOption: {
    backgroundColor: '#2563EB',
    borderColor: '#2563EB',
  },
  optionText: {
    color: '#374151',
    fontSize: 13,
  },
  selectedOptionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  button: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 25,
  },
  deleteButton: {
    backgroundColor: '#DC2626',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 12,
    alignItems: 'center',
  },
  cancelText: {
    color: '#6B7280',
  },
  message: {
    color: '#166534',
    marginTop: 15,
    fontWeight: '600',
  },
  error: {
    color: '#DC2626',
  },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 25,
  },
  backButton: {
    padding: 15,
    alignItems: 'center',
    marginVertical: 15,
  },
  backText: {
    color: '#2563EB',
    fontWeight: '600',
  },
});
