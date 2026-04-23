import React, { useCallback, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  FlatList,
  TouchableOpacity,
  Image,
  StatusBar,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { getAllPatients } from '../src/storage';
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
  dark: '#1C1C1A',
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [patients, setPatients] = useState<Patient[]>([]);
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);

  const load = useCallback(async () => {
    const list = await getAllPatients();
    setPatients(list);
  }, []);

  useFocusEffect(
    useCallback(() => {
      load();
    }, [load])
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return patients;
    return patients.filter((p) => p.name.toLowerCase().includes(q));
  }, [patients, query]);

  const suggestions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return patients.filter((p) => p.name.toLowerCase().includes(q)).slice(0, 5);
  }, [patients, query]);

  const initials = (name: string) =>
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((n) => n[0]?.toUpperCase() ?? '')
      .join('') || '?';

  const lastVisitText = (p: Patient) => {
    if (p.reviews?.length) {
      const last = [...p.reviews].sort((a, b) => (a.date < b.date ? 1 : -1))[0];
      return `Last visit · ${last.date}`;
    }
    return `Started · ${p.startDate}`;
  };

  const renderHeader = () => (
    <View>
      <View style={styles.topbar}>
        <View>
          <Text style={styles.overline}>ORTHODONTIC</Text>
          <Text style={styles.title}>Patient Tracker</Text>
        </View>
        <TouchableOpacity
          testID="home-about-icon-btn"
          style={styles.iconBtn}
          onPress={() => router.push('/about')}
          accessibilityLabel="About"
        >
          <Ionicons name="information-circle-outline" size={22} color={C.text} />
        </TouchableOpacity>
      </View>

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={C.textMuted} style={{ marginRight: 8 }} />
        <TextInput
          testID="search-patient-input"
          value={query}
          onChangeText={setQuery}
          placeholder="Search patients by name..."
          placeholderTextColor={C.textMuted}
          style={styles.searchInput}
          onFocus={() => setFocused(true)}
          onBlur={() => setTimeout(() => setFocused(false), 150)}
          returnKeyType="search"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')} testID="search-clear-btn">
            <Ionicons name="close-circle" size={18} color={C.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {focused && suggestions.length > 0 && (
        <View style={styles.suggestBox} testID="search-suggestions">
          {suggestions.map((s) => (
            <TouchableOpacity
              key={s.id}
              style={styles.suggestRow}
              onPress={() => {
                setQuery('');
                setFocused(false);
                router.push(`/patient/${s.id}`);
              }}
              testID={`suggest-${s.id}`}
            >
              <Ionicons name="person-circle-outline" size={18} color={C.accent} />
              <Text style={styles.suggestText}>{s.name}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      <View style={styles.quickRow}>
        <TouchableOpacity
          style={styles.quickCard}
          onPress={() => router.push('/import-export')}
          testID="home-import-export-card"
        >
          <View style={[styles.quickIcon, { backgroundColor: C.accentLight }]}>
            <Ionicons name="swap-vertical" size={18} color={C.accent} />
          </View>
          <Text style={styles.quickTitle}>Import / Export</Text>
          <Text style={styles.quickSub}>Backup all patient data</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.quickCard}
          onPress={() => router.push('/about')}
          testID="home-about-card"
        >
          <View style={[styles.quickIcon, { backgroundColor: '#F2F2EF' }]}>
            <Ionicons name="sparkles-outline" size={18} color={C.text} />
          </View>
          <Text style={styles.quickTitle}>About</Text>
          <Text style={styles.quickSub}>Creator & credits</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.sectionHead}>
        <Text style={styles.sectionOverline}>ALL PATIENTS</Text>
        <Text style={styles.sectionCount}>{patients.length} total</Text>
      </View>
    </View>
  );

  const renderEmpty = () => (
    <View style={styles.emptyWrap} testID="home-empty-state">
      <Image
        source={{
          uri: 'https://images.unsplash.com/photo-1759818291335-bbc89ee510e6?crop=entropy&cs=srgb&fm=jpg&ixid=M3w4NjA4Mzl8MHwxfHNlYXJjaHwxfHxtaW5pbWFsJTIwYWJzdHJhY3QlMjBjYWxtJTIwd2hpdGV8ZW58MHx8fHwxNzc2OTY3NzQ4fDA&ixlib=rb-4.1.0&q=85',
        }}
        style={styles.emptyImg}
      />
      <Text style={styles.emptyTitle}>No patients yet</Text>
      <Text style={styles.emptySub}>
        Tap the + button to add your first orthodontic patient. All data stays on this device.
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'left', 'right']}>
      <StatusBar barStyle="dark-content" backgroundColor={C.bg} />
      <FlatList
        testID="patient-list"
        data={filtered}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={renderHeader}
        ListEmptyComponent={!query && patients.length === 0 ? renderEmpty : (
          <View style={styles.noMatchWrap}>
            <Text style={styles.emptySub}>No patients match &quot;{query}&quot;.</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/patient/${item.id}`)}
            testID={`patient-card-${item.id}`}
          >
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{initials(item.name)}</Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.cardName} numberOfLines={1}>
                {item.name || 'Unnamed'}
              </Text>
              <Text style={styles.cardMeta} numberOfLines={1}>
                {lastVisitText(item)}
              </Text>
            </View>
            <View style={styles.statusDot} />
            <Ionicons name="chevron-forward" size={18} color={C.textMuted} />
          </TouchableOpacity>
        )}
      />

      <TouchableOpacity
        testID="home-add-patient-fab"
        style={[styles.fab, { bottom: 24 + insets.bottom }]}
        onPress={() => router.push('/add-patient')}
        accessibilityLabel="Add patient"
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.bg },
  topbar: {
    paddingTop: 8,
    paddingBottom: 16,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
  },
  overline: {
    fontSize: 11,
    letterSpacing: 3,
    color: C.textMuted,
    fontWeight: '700',
    marginBottom: 2,
  },
  title: { fontSize: 32, fontWeight: '700', color: C.text, letterSpacing: -0.5 },
  iconBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: C.surface2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchWrap: {
    backgroundColor: C.surface2,
    borderRadius: 14,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginTop: 8,
  },
  searchInput: { flex: 1, fontSize: 15, color: C.text, padding: 0 },
  suggestBox: {
    backgroundColor: C.surface,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.border,
    marginTop: 8,
    paddingVertical: 4,
  },
  suggestRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  suggestText: { fontSize: 15, color: C.text, marginLeft: 10 },
  quickRow: { flexDirection: 'row', gap: 12, marginTop: 20 },
  quickCard: {
    flex: 1,
    backgroundColor: C.surface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: C.border,
    padding: 16,
  },
  quickIcon: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  quickTitle: { fontSize: 15, fontWeight: '700', color: C.text },
  quickSub: { fontSize: 12, color: C.textSecondary, marginTop: 2 },
  sectionHead: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginTop: 28,
    marginBottom: 12,
  },
  sectionOverline: {
    fontSize: 11,
    letterSpacing: 2.5,
    color: C.textSecondary,
    fontWeight: '700',
  },
  sectionCount: { fontSize: 12, color: C.textMuted },
  card: {
    backgroundColor: C.surface,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 10,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: C.accentLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 4,
  },
  avatarText: { color: C.accent, fontWeight: '700', fontSize: 15 },
  cardName: { color: C.text, fontSize: 16, fontWeight: '600' },
  cardMeta: { color: C.textMuted, fontSize: 12, marginTop: 2 },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: C.accent,
    marginRight: 8,
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: C.dark,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.15,
    shadowRadius: 16,
    elevation: 8,
  },
  emptyWrap: { alignItems: 'center', paddingVertical: 40 },
  emptyImg: {
    width: 180,
    height: 180,
    borderRadius: 20,
    marginBottom: 20,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: C.text,
    marginBottom: 8,
    letterSpacing: -0.3,
  },
  emptySub: {
    fontSize: 14,
    color: C.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 20,
  },
  noMatchWrap: { alignItems: 'center', paddingVertical: 40 },
});
