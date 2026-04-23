import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { createEmptyPatient, upsertPatient } from '../src/storage';

const C = {
  bg: '#FBFBF9',
  surface: '#FFFFFF',
  surface2: '#F2F2EF',
  border: '#E2E2DE',
  text: '#1C1C1A',
  textSecondary: '#5C5C58',
  textMuted: '#8A8A85',
  accent: '#6F8E7C',
  accentLight: '#E9F0EC',
  destructive: '#D95D5D',
  dark: '#1C1C1A',
};

export default function AddPatientScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [p, setP] = useState(createEmptyPatient());
  const [saving, setSaving] = useState(false);
  const [showDate, setShowDate] = useState(false);

  const isDirty = useMemo(() => {
    return (
      p.name.trim() !== '' ||
      p.phone.trim() !== '' ||
      p.address.trim() !== '' ||
      p.clinic.trim() !== '' ||
      p.complaint.trim() !== '' ||
      p.treatmentPlan.trim() !== '' ||
      p.notes.trim() !== '' ||
      p.photos.length > 0
    );
  }, [p]);

  const handleClose = () => {
    if (!isDirty) {
      router.back();
      return;
    }
    Alert.alert(
      'Discard new patient?',
      'You have unsaved information. Going back will discard it.',
      [
        { text: 'Keep editing', style: 'cancel' },
        { text: 'Discard', style: 'destructive', onPress: () => router.back() },
      ]
    );
  };

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo library access to attach photos.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
      base64: true,
    });
    if (res.canceled) return;
    const newPhotos = res.assets
      .filter((a) => a.base64)
      .map((a) => `data:image/jpeg;base64,${a.base64}`);
    setP((prev) => ({ ...prev, photos: [...prev.photos, ...newPhotos] }));
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow camera access to take photos.');
      return;
    }
    const res = await ImagePicker.launchCameraAsync({
      quality: 0.7,
      base64: true,
    });
    if (res.canceled) return;
    const a = res.assets[0];
    if (a?.base64) {
      setP((prev) => ({
        ...prev,
        photos: [...prev.photos, `data:image/jpeg;base64,${a.base64}`],
      }));
    }
  };

  const removePhoto = (idx: number) => {
    setP((prev) => ({ ...prev, photos: prev.photos.filter((_, i) => i !== idx) }));
  };

  const onSave = async () => {
    if (!p.name.trim()) {
      Alert.alert('Name required', 'Please enter the patient name before saving.');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      await upsertPatient({ ...p, name: p.name.trim(), createdAt: now, updatedAt: now });
      router.replace(`/patient/${p.id}`);
    } catch (e) {
      Alert.alert('Could not save', 'Something went wrong. Please try again.');
      console.warn(e);
    } finally {
      setSaving(false);
    }
  };

  const Field = ({
    label,
    value,
    onChangeText,
    placeholder,
    multiline,
    keyboardType,
    testID,
  }: {
    label: string;
    value: string;
    onChangeText: (v: string) => void;
    placeholder?: string;
    multiline?: boolean;
    keyboardType?: 'default' | 'phone-pad';
    testID?: string;
  }) => (
    <View style={styles.fieldWrap}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        testID={testID}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor={C.textMuted}
        style={[styles.input, multiline && styles.inputMulti]}
        multiline={multiline}
        keyboardType={keyboardType || 'default'}
      />
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleClose} testID="add-patient-back-btn">
          <Ionicons name="chevron-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerOverline}>NEW PATIENT</Text>
          <Text style={styles.headerTitle}>Add Patient</Text>
        </View>
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={10}
      >
        <ScrollView
          contentContainerStyle={{ padding: 20, paddingBottom: 140 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.sectionOverline}>PERSONAL INFO</Text>
          <Field
            label="Full name *"
            value={p.name}
            onChangeText={(v) => setP({ ...p, name: v })}
            placeholder="e.g. Priya Sharma"
            testID="input-name"
          />
          <Field
            label="Phone"
            value={p.phone}
            onChangeText={(v) => setP({ ...p, phone: v })}
            placeholder="+91 98000 00000"
            keyboardType="phone-pad"
            testID="input-phone"
          />
          <Field
            label="Address"
            value={p.address}
            onChangeText={(v) => setP({ ...p, address: v })}
            placeholder="Street, City"
            multiline
            testID="input-address"
          />
          <Field
            label="Clinic"
            value={p.clinic}
            onChangeText={(v) => setP({ ...p, clinic: v })}
            placeholder="Clinic name / branch"
            testID="input-clinic"
          />

          <Text style={[styles.sectionOverline, { marginTop: 28 }]}>CLINICAL INFO</Text>
          <Field
            label="Chief complaint"
            value={p.complaint}
            onChangeText={(v) => setP({ ...p, complaint: v })}
            placeholder="e.g. Crowded upper teeth"
            multiline
            testID="input-complaint"
          />
          <Field
            label="Treatment plan"
            value={p.treatmentPlan}
            onChangeText={(v) => setP({ ...p, treatmentPlan: v })}
            placeholder="Braces 18mo, extractions 14/24..."
            multiline
            testID="input-treatment"
          />

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Start date</Text>
            <TouchableOpacity
              style={[styles.input, styles.dateRow]}
              onPress={() => setShowDate(true)}
              testID="input-start-date"
            >
              <Text style={{ color: C.text, fontSize: 15 }}>{p.startDate}</Text>
              <Ionicons name="calendar-outline" size={18} color={C.textSecondary} />
            </TouchableOpacity>
            {showDate && (
              <DateTimePicker
                value={new Date(p.startDate)}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, d) => {
                  setShowDate(Platform.OS === 'ios');
                  if (d) setP({ ...p, startDate: d.toISOString().slice(0, 10) });
                }}
              />
            )}
          </View>

          <Field
            label="Notes"
            value={p.notes}
            onChangeText={(v) => setP({ ...p, notes: v })}
            placeholder="Anything else worth remembering..."
            multiline
            testID="input-notes"
          />

          <Text style={[styles.sectionOverline, { marginTop: 28 }]}>PHOTOS</Text>
          <View style={styles.photoRow}>
            {p.photos.map((uri, idx) => (
              <View key={idx} style={styles.photoWrap}>
                <Image source={{ uri }} style={styles.photo} />
                <TouchableOpacity
                  style={styles.photoRemove}
                  onPress={() => removePhoto(idx)}
                  testID={`remove-photo-${idx}`}
                >
                  <Ionicons name="close" size={14} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addPhotoBox} onPress={pickPhoto} testID="add-photo-gallery-btn">
              <Ionicons name="images-outline" size={22} color={C.textSecondary} />
              <Text style={styles.addPhotoText}>Gallery</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.addPhotoBox} onPress={takePhoto} testID="add-photo-camera-btn">
              <Ionicons name="camera-outline" size={22} color={C.textSecondary} />
              <Text style={styles.addPhotoText}>Camera</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.saveBar, { paddingBottom: 16 + insets.bottom }]}>
        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.6 }]}
          onPress={onSave}
          disabled={saving}
          testID="save-patient-button"
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.saveTxt}>Save Patient</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.surface2,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  headerOverline: { fontSize: 11, letterSpacing: 2.5, color: C.textMuted, fontWeight: '700' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: C.text, letterSpacing: -0.3 },
  sectionOverline: {
    fontSize: 11,
    letterSpacing: 2.5,
    color: C.accent,
    fontWeight: '700',
    marginBottom: 14,
  },
  fieldWrap: { marginBottom: 16 },
  label: { fontSize: 13, color: C.textSecondary, fontWeight: '500', marginBottom: 8 },
  input: {
    backgroundColor: C.surface,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: C.text,
  },
  inputMulti: { minHeight: 72, textAlignVertical: 'top' },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoWrap: { width: 96, height: 96, position: 'relative' },
  photo: { width: 96, height: 96, borderRadius: 14, backgroundColor: C.surface2 },
  photoRemove: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: 'rgba(28,28,26,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addPhotoBox: {
    width: 96,
    height: 96,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: C.border,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: C.surface2,
    gap: 4,
  },
  addPhotoText: { fontSize: 12, color: C.textSecondary, marginTop: 4 },
  saveBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: C.bg,
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },
  saveBtn: {
    backgroundColor: C.accent,
    paddingVertical: 16,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  saveTxt: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
});
