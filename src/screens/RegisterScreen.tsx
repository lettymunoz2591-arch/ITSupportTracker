
import { useRouter } from 'expo-router';
import { addDoc, collection } from 'firebase/firestore';
import { useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth, db } from '../config/firebaseConfig';

export default function RegisterScreen() {
  const router = useRouter();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Software');
  const [priority, setPriority] = useState('Media');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [messageType, setMessageType] = useState('');

  const saveIncident = async () => {
    setMessage('');

    if (!title.trim() || !description.trim()) {
      setMessageType('error');
      setMessage('Por favor, completa el título y la descripción.');
      return;
    }

    try {
      setSaving(true);

      const currentUser = auth.currentUser;

      if (!currentUser) {
        setMessageType('error');
        setMessage('Debes iniciar sesión para registrar un incidente.');
        return;
      }

      const incident = {
        title: title.trim(),
        description: description.trim(),
        category,
        priority,
        status: 'Pendiente',
        createdAt: new Date().toLocaleDateString('es-MX'),
        createdBy: currentUser.uid,
      };

      await addDoc(collection(db, 'incidents'), incident);

      setTitle('');
      setDescription('');
      setCategory('Software');
      setPriority('Media');

      setMessageType('success');
      setMessage(
        '¡Incidente registrado correctamente! Ya está guardado en Firebase.'
      );

    } catch (error: any) {
      console.error('Error al guardar incidente:', error);

      setMessageType('error');
      setMessage(
        error.message || 'No fue posible guardar el incidente. Inténtalo nuevamente.'
      );
    } finally {
      setSaving(false);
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

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Registrar incidente</Text>

      <Text style={styles.subtitle}>
        Completa la información del nuevo incidente.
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

          {messageType === 'success' && (
            <TouchableOpacity
              style={styles.viewButton}
              onPress={() => router.replace('/incidents')}
            >
              <Text style={styles.viewButtonText}>
                Ver lista de incidentes
              </Text>
            </TouchableOpacity>
          )}
        </View>
      )}

      <Text style={styles.label}>Título del incidente</Text>
      <TextInput
        style={styles.input}
        placeholder="Ej. Error al iniciar sesión"
        value={title}
        onChangeText={setTitle}
      />

      <Text style={styles.label}>Descripción</Text>
      <TextInput
        style={[styles.input, styles.descriptionInput]}
        placeholder="Describe el problema..."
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

      <TouchableOpacity
        style={[
          styles.saveButton,
          saving && styles.disabledButton,
        ]}
        onPress={saveIncident}
        disabled={saving}
      >
        {saving ? (
          <ActivityIndicator color="#FFFFFF" />
        ) : (
          <Text style={styles.saveButtonText}>
            Guardar incidente
          </Text>
        )}
      </TouchableOpacity>

      <TouchableOpacity
        style={styles.cancelButton}
        onPress={() => router.back()}
        disabled={saving}
      >
        <Text style={styles.cancelButtonText}>Cancelar</Text>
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
  },
  subtitle: {
    fontSize: 15,
    color: '#6B7280',
    marginTop: 5,
    marginBottom: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
    marginTop: 15,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#D1D5DB',
    borderRadius: 10,
    padding: 13,
    fontSize: 15,
  },
  descriptionInput: {
    height: 110,
  },
  optionsContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 15,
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
    fontSize: 14,
  },
  selectedOptionText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  messageBox: {
    padding: 15,
    borderRadius: 10,
    marginBottom: 15,
  },
  successBox: {
    backgroundColor: '#DCFCE7',
    borderWidth: 1,
    borderColor: '#86EFAC',
  },
  errorBox: {
    backgroundColor: '#FEE2E2',
    borderWidth: 1,
    borderColor: '#FCA5A5',
  },
  messageText: {
    fontSize: 14,
    fontWeight: '600',
  },
  successText: {
    color: '#166534',
  },
  errorText: {
    color: '#991B1B',
  },
  viewButton: {
    backgroundColor: '#16A34A',
    padding: 11,
    borderRadius: 8,
    marginTop: 12,
    alignItems: 'center',
  },
  viewButtonText: {
    color: '#FFFFFF',
    fontWeight: 'bold',
  },
  saveButton: {
    backgroundColor: '#2563EB',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 30,
  },
  disabledButton: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
  cancelButton: {
    padding: 15,
    alignItems: 'center',
    marginBottom: 30,
  },
  cancelButtonText: {
    color: '#6B7280',
    fontSize: 15,
  },
});
