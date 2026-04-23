import React, { useEffect, useMemo, useState } from 'react';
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
import { useLocalSearchParams, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { getPatient, newEditLogId, upsertPatient } from '../../../src/storage';
import { Patient } from '../../../src/types';

const C = {
  bg: '#FBFBF9',
  surface: '#FFFFFF',
  surface2: '#F2F2EF',
  border: '#E2E2DE',
  text: '#1C1C1A',
  textSecondary: '#5C5C58',
  textMuted: '#8A8A85',
  accent: '#6F8E7C',
  destructive: '#D95D5D',
};

const EDITABLE: { key: keyof Patient; label: string; multiline?: boolean; keyboard?: 'default' | 'phone-pad' }[] = [
  { key: 'name', label: 'Full name' },
  { key: 'phone', label: 'Phone', keyboard: 'phone-pad' },
  { key: 'address', label: 'Address', multiline: true },
  { key: 'clinic', label: 'Clinic' },
  { key: 'complaint', label: 'Chief complaint', multiline: true },
  { key: 'treatmentPlan', label: 'Treatment plan', multiline: true },
  { key: 'notes', label: 'Notes', multiline: true },
];

export default function EditPatientScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [original, setOriginal] = useState<Patient | null>(null);
  const [draft, setDraft] = useState<Patient | null>(null);
  const [showDate, setShowDate] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    (async () => {
      if (!id) return;
      const p = await getPatient(id);
      setOriginal(p);
      setDraft(p ? { ...p, photos: [...p.photos] } : null);
    })();
  }, [id]);

  const isDirty = useMemo(() => {
    if (!original || !draft) return false;
    return JSON.stringify({ ...original, updatedAt: '' }) !== JSON.stringify({ ...draft, updatedAt: '' });
  }, [original, draft]);

  const handleClose = () => {
    if (!isDirty) {
      router.back();
      return;
    }
    Alert.alert('Discard changes?', 'You have unsaved edits. Going back will lose them.', [
      { text: 'Keep editing', style: 'cancel' },
      { text: 'Discard', style: 'destructive', onPress: () => router.back() },
    ]);
  };

  const pickPhoto = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission needed', 'Please allow photo library access.');
      return;
    }
    const res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.7,
      base64: true,
    });
    if (res.canceled || !draft) return;
    const newPhotos = res.assets.filter((a) => a.base64).map((a) => `data:image/jpeg;base64,${a.base64}`);
    setDraft({ ...draft, photos: [...draft.photos, ...newPhotos] });
  };

  const removePhoto = (idx: number) => {
    if (!draft) return;
    setDraft({ ...draft, photos: draft.photos.filter((_, i) => i !== idx) });
  };

  const onSave = async () => {
    if (!original || !draft) return;
    if (!draft.name.trim()) {
      Alert.alert('Name required', 'Please enter the patient name.');
      return;
    }
    setSaving(true);
    try {
      const now = new Date().toISOString();
      const newHistory = [...draft.editHistory];

      EDITABLE.forEach(({ key, label }) => {
        const a = (original[key] ?? '') as string;
        const b = (draft[key] ?? '') as string;
        if (a !== b) {
          newHistory.push({
            id: newEditLogId(),
            timestamp: now,
            field: label,
            oldValue: String(a),
            newValue: String(b),
          });
        }
      });

      if (original.startDate !== draft.startDate) {
        newHistory.push({
          id: newEditLogId(),
          timestamp: now,
          field: 'Start date',
          oldValue: original.startDate,
          newValue: draft.startDate,
        });
      }
      if (original.photos.length !== draft.photos.length) {
        newHistory.push({
          id: newEditLogId(),
          timestamp: now,
          field: 'Initial photos',
          oldValue: `${original.photos.length} photo(s)`,
          newValue: `${draft.photos.length} photo(s)`,
        });
      }

      await upsertPatient({
        ...draft,
        name: draft.name.trim(),
        editHistory: newHistory,
        updatedAt: now,
      });
      router.back();
    } catch (e) {
      console.warn(e);
      Alert.alert('Could not save', 'Please try again.');
    } finally {
      setSaving(false);
    }
  };

  if (!draft) {
    return (
      <SafeAreaView style={styles.safe}>
        <ActivityIndicator color={C.accent} style={{ marginTop: 60 }} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={handleClose} testID="edit-back-btn">
          <Ionicons name="chevron-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerOverline}>EDIT PATIENT</Text>
          <Text style={styles.headerTitle} numberOfLines={1}>{draft.name}</Text>
        </View>
      </View>

      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 140 }} showsVerticalScrollIndicator={false}>
          {EDITABLE.map(({ key, label, multiline, keyboard }) => (
            <View key={String(key)} style={styles.fieldWrap}>
              <Text style={styles.label}>{label}</Text>
              <TextInput
                testID={`edit-input-${String(key)}`}
                value={(draft[key] ?? '') as string}
                onChangeText={(v) => setDraft({ ...draft, [key]: v } as Patient)}
                placeholder={label}
                placeholderTextColor={C.textMuted}
                style={[styles.input, multiline && styles.inputMulti]}
                multiline={multiline}
                keyboardType={keyboard || 'default'}
              />
            </View>
          ))}

          <View style={styles.fieldWrap}>
            <Text style={styles.label}>Start date</Text>
            <TouchableOpacity style={[styles.input, styles.dateRow]} onPress={() => setShowDate(true)}>
              <Text style={{ color: C.text, fontSize: 15 }}>{draft.startDate}</Text>
              <Ionicons name="calendar-outline" size={18} color={C.textSecondary} />
            </TouchableOpacity>
            {showDate && (
              <DateTimePicker
                value={new Date(draft.startDate)}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={(_, d) => {
                  setShowDate(Platform.OS === 'ios');
                  if (d) setDraft({ ...draft, startDate: d.toISOString().slice(0, 10) });
                }}
              />
            )}
          </View>

          <Text style={[styles.sectionOverline, { marginTop: 16 }]}>INITIAL PHOTOS</Text>
          <View style={styles.photoRow}>
            {draft.photos.map((uri, idx) => (
              <View key={idx} style={styles.photoWrap}>
                <Image source={{ uri }} style={styles.photo} />
                <TouchableOpacity style={styles.photoRemove} onPress={() => removePhoto(idx)}>
                  <Ionicons name="close" size={14} color="#fff" />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addPhotoBox} onPress={pickPhoto}>
              <Ionicons name="add" size={22} color={C.textSecondary} />
              <Text style={styles.addPhotoText}>Add</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <View style={[styles.saveBar, { paddingBottom: 16 + insets.bottom }]}>
        <TouchableOpacity
          style={[styles.saveBtn, saving && { opacity: 0.6 }]}
          onPress={onSave}
          disabled={saving}
          testID="edit-save-btn"
        >
          {saving ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <>
              <Ionicons name="checkmark" size={20} color="#fff" />
              <Text style={styles.saveTxt}>Save Changes</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  headerOverline: { fontSize: 11, letterSpacing: 2.5, color: C.textMuted, fontWeight: '700' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: C.text, letterSpacing: -0.3 },
  sectionOverline: { fontSize: 11, letterSpacing: 2.5, color: C.accent, fontWeight: '700', marginBottom: 14 },
  fieldWrap: { marginBottom: 16 },
  label: { fontSize: 13, color: C.textSecondary, fontWeight: '500', marginBottom: 8 },
  input: { backgroundColor: C.surface, borderWidth: 1, borderColor: C.border, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 12, fontSize: 15, color: C.text },
  inputMulti: { minHeight: 72, textAlignVertical: 'top' },
  dateRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  photoRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  photoWrap: { width: 96, height: 96, position: 'relative' },
  photo: { width: 96, height: 96, borderRadius: 14, backgroundColor: C.surface2 },
  photoRemove: { position: 'absolute', top: 6, right: 6, width: 22, height: 22, borderRadius: 11, backgroundColor: 'rgba(28,28,26,0.85)', alignItems: 'center', justifyContent: 'center' },
  addPhotoBox: { width: 96, height: 96, borderRadius: 14, borderWidth: 1.5, borderColor: C.border, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center', backgroundColor: C.surface2 },
  addPhotoText: { fontSize: 12, color: C.textSecondary, marginTop: 4 },
  saveBar: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: C.bg, paddingHorizontal: 20, paddingTop: 12, borderTopWidth: 1, borderTopColor: C.border },
  saveBtn: { backgroundColor: C.accent, paddingVertical: 16, borderRadius: 14, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  saveTxt: { color: '#fff', fontSize: 16, fontWeight: '700', letterSpacing: 0.2 },
});
