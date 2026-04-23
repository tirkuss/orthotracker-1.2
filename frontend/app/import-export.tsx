import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import * as FileSystem from 'expo-file-system/legacy';
import * as Sharing from 'expo-sharing';
import * as DocumentPicker from 'expo-document-picker';
import { getAllPatients, savePatients } from '../src/storage';
import { Patient } from '../src/types';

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
  warning: '#D99B5D',
};

export default function ImportExportScreen() {
  const router = useRouter();
  const [count, setCount] = useState(0);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    const list = await getAllPatients();
    setCount(list.length);
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const onExport = async () => {
    setBusy(true);
    try {
      const list = await getAllPatients();
      const payload = {
        app: 'ortho-patient-tracker',
        version: 1,
        exportedAt: new Date().toISOString(),
        patients: list,
      };
      const json = JSON.stringify(payload, null, 2);
      const fileName = `ortho-backup-${new Date().toISOString().slice(0, 10)}.json`;
      const uri = FileSystem.cacheDirectory + fileName;
      await FileSystem.writeAsStringAsync(uri, json, { encoding: FileSystem.EncodingType.UTF8 });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri, { mimeType: 'application/json', dialogTitle: fileName });
      } else {
        Alert.alert('Exported', `Saved to ${uri}`);
      }
    } catch (e) {
      console.warn(e);
      Alert.alert('Export failed', 'Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const onImport = async () => {
    try {
      const res = await DocumentPicker.getDocumentAsync({
        type: ['application/json', 'text/plain', '*/*'],
        copyToCacheDirectory: true,
        multiple: false,
      });
      if (res.canceled || !res.assets?.[0]) return;
      const file = res.assets[0];
      const text = await FileSystem.readAsStringAsync(file.uri, { encoding: FileSystem.EncodingType.UTF8 });
      const parsed = JSON.parse(text);
      const incoming = Array.isArray(parsed?.patients) ? (parsed.patients as Patient[]) : null;
      if (!incoming) {
        Alert.alert('Invalid file', 'This does not look like a valid backup file.');
        return;
      }
      Alert.alert(
        'Replace current data?',
        `This will REPLACE all ${count} existing patient records with ${incoming.length} from the backup. This cannot be undone.`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Replace',
            style: 'destructive',
            onPress: async () => {
              setBusy(true);
              try {
                await savePatients(incoming);
                await refresh();
                Alert.alert('Imported', `${incoming.length} patient record(s) restored.`);
              } catch (e) {
                console.warn(e);
                Alert.alert('Import failed', 'Please try again.');
              } finally {
                setBusy(false);
              }
            },
          },
        ]
      );
    } catch (e) {
      console.warn(e);
      Alert.alert('Import failed', 'Could not read the selected file.');
    }
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => router.back()} testID="ie-back-btn">
          <Ionicons name="chevron-back" size={22} color={C.text} />
        </TouchableOpacity>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerOverline}>BACKUP & RESTORE</Text>
          <Text style={styles.headerTitle}>Import / Export</Text>
        </View>
      </View>

      <ScrollView contentContainerStyle={{ padding: 20 }} showsVerticalScrollIndicator={false}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{count}</Text>
          <Text style={styles.statLabel}>patient record{count === 1 ? '' : 's'} currently stored</Text>
        </View>

        <TouchableOpacity
          style={[styles.card, { backgroundColor: C.accentLight, borderColor: C.accent }]}
          onPress={onExport}
          disabled={busy}
          testID="export-json-btn"
        >
          <View style={styles.cardIcon}>
            <Ionicons name="cloud-download-outline" size={22} color={C.accent} />
          </View>
          <Text style={styles.cardTitle}>Export JSON Backup</Text>
          <Text style={styles.cardSub}>
            Saves a single file containing every patient, photo, review, and edit history entry. Shareable via your
            preferred app.
          </Text>
          {busy && <ActivityIndicator color={C.accent} style={{ marginTop: 10 }} />}
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.card, { backgroundColor: C.surface, borderColor: C.border }]}
          onPress={onImport}
          disabled={busy}
          testID="import-json-btn"
        >
          <View style={[styles.cardIcon, { backgroundColor: C.surface2 }]}>
            <Ionicons name="cloud-upload-outline" size={22} color={C.text} />
          </View>
          <Text style={styles.cardTitle}>Import Backup</Text>
          <Text style={styles.cardSub}>
            Restore patient records from a previous JSON backup file. Your current data will be replaced.
          </Text>
        </TouchableOpacity>

        <View style={styles.warn}>
          <Ionicons name="warning-outline" size={16} color={C.warning} />
          <Text style={styles.warnTxt}>
            Importing will overwrite current data. Export a backup first if you want to keep it.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  header: { paddingHorizontal: 16, paddingVertical: 10, flexDirection: 'row', alignItems: 'center', gap: 8 },
  backBtn: { width: 40, height: 40, borderRadius: 12, backgroundColor: C.surface2, alignItems: 'center', justifyContent: 'center' },
  headerOverline: { fontSize: 11, letterSpacing: 2.5, color: C.textMuted, fontWeight: '700' },
  headerTitle: { fontSize: 22, fontWeight: '700', color: C.text, letterSpacing: -0.3 },
  stat: { alignItems: 'flex-start', marginBottom: 18 },
  statValue: { fontSize: 42, fontWeight: '700', color: C.text, letterSpacing: -1 },
  statLabel: { fontSize: 13, color: C.textMuted, marginTop: -2 },
  card: { borderWidth: 1, borderRadius: 22, padding: 22, marginBottom: 14 },
  cardIcon: { width: 44, height: 44, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  cardTitle: { fontSize: 18, fontWeight: '700', color: C.text, marginBottom: 6, letterSpacing: -0.2 },
  cardSub: { color: C.textSecondary, fontSize: 14, lineHeight: 20 },
  warn: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', backgroundColor: '#FCF3E6', padding: 14, borderRadius: 12, marginTop: 6 },
  warnTxt: { color: '#7A5A2A', fontSize: 13, flex: 1, lineHeight: 18 },
});
