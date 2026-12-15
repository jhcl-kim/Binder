import { useState } from 'react';
import { Alert, View, Text, Pressable, ScrollView, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useCourses } from '../context/CourseContext';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../context/ThemeContext';

type Tab = 'courses' | 'notes';

export default function TrashScreen() {
  const { darkMode } = useTheme();
  const {
    trashedCourses,
    trashedNotes,
    restoreCourse,
    permanentlyDeleteCourse,
    restoreNote,
    permanentlyDeleteNote,
    refreshData,
  } = useCourses();

  const [tab, setTab] = useState<Tab>('courses');
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  async function handleRefresh() {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  }

  async function run(action: () => Promise<void>) {
    try {
      await action();
      setError('');
    } catch {
      setError('Action failed. Try again.');
    }
  }

  function confirmPermanentDelete(action: () => Promise<void>) {
    Alert.alert('Delete permanently?', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => void run(action) },
    ]);
  }

  return (
    <View style={[styles.screen, darkMode && styles.screenDark]}>
      {/* Tab switcher */}
      <View style={[styles.switcher, darkMode && styles.switcherDark]}>
        <Pressable
          style={[styles.tabBtn, tab === 'courses' && styles.tabBtnActive]}
          onPress={() => setTab('courses')}
        >
          <Text style={[styles.tabText, tab === 'courses' && styles.tabTextActive]}>Courses</Text>
        </Pressable>
        <Pressable
          style={[styles.tabBtn, tab === 'notes' && styles.tabBtnActive]}
          onPress={() => setTab('notes')}
        >
          <Text style={[styles.tabText, tab === 'notes' && styles.tabTextActive]}>Notes</Text>
        </Pressable>
      </View>

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <ScrollView
        contentContainerStyle={styles.list}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void handleRefresh()} tintColor="#1D4ED8" />}
      >
        {tab === 'courses' ? (
          trashedCourses.length === 0 ? (
            <Text style={styles.empty}>No deleted courses.</Text>
          ) : (
            trashedCourses.map((course) => (
              <View key={course.id} style={[styles.card, darkMode && styles.cardDark]}>
                <View style={[styles.badge, { backgroundColor: course.color }]}>
                  <Text style={styles.badgeText}>{course.code}</Text>
                </View>
                <View style={styles.cardBody}>
                  <Text style={[styles.cardTitle, darkMode && styles.textLight]}>{course.title}</Text>
                  <Text style={styles.cardMeta}>{course.units} Units • {course.year}</Text>
                </View>
                <Pressable onPress={() => void run(() => restoreCourse(course.id))} hitSlop={8}>
                  <Ionicons name="arrow-undo-outline" size={22} color="#1D4ED8" />
                </Pressable>
                <Pressable onPress={() => confirmPermanentDelete(() => permanentlyDeleteCourse(course.id))} hitSlop={8} style={{ marginLeft: 10 }}>
                  <Ionicons name="trash-outline" size={22} color="#C0392B" />
                </Pressable>
              </View>
            ))
          )
        ) : (
          trashedNotes.length === 0 ? (
            <Text style={styles.empty}>No deleted notes.</Text>
          ) : (
            trashedNotes.map((note) => (
              <View key={note.id} style={styles.noteCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.noteText}>{note.text}</Text>
                  <Text style={styles.cardMeta}>{note.course_code} • {note.course_title}</Text>
                </View>
                <Pressable onPress={() => void run(() => restoreNote(note.id))} hitSlop={8}>
                  <Ionicons name="arrow-undo-outline" size={22} color="#1D4ED8" />
                </Pressable>
                <Pressable onPress={() => confirmPermanentDelete(() => permanentlyDeleteNote(note.id))} hitSlop={8} style={{ marginLeft: 10 }}>
                  <Ionicons name="trash-outline" size={22} color="#C0392B" />
                </Pressable>
              </View>
            ))
          )
        )}
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  screenDark: { backgroundColor: '#000' },
  switcher: { flexDirection: 'row', margin: 16, padding: 4, borderRadius: 10, backgroundColor: '#EAF2FF' },
  switcherDark: { backgroundColor: '#000' },
  tabBtn: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 8 },
  tabBtnActive: { backgroundColor: '#1D4ED8' },
  tabText: { color: '#5B6B8C', fontWeight: '600' },
  tabTextActive: { color: '#fff' },
  list: { paddingHorizontal: 16, gap: 12, paddingBottom: 100 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderWidth: 1, borderColor: '#DCE7F8', borderRadius: 10, padding: 12 },
  cardDark: { backgroundColor: '#000', borderColor: '#2D3D58' },
  textLight: { color: '#E6EEFF' },
  noteCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFBE6', borderWidth: 1, borderColor: '#F3E7A6', borderRadius: 10, padding: 12 },
  badge: { width: 58, height: 58, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 13 },
  cardBody: { flex: 1, marginLeft: 12 },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#0F2A5C' },
  cardMeta: { marginTop: 4, fontSize: 13, color: '#6B7A99' },
  noteText: { fontSize: 15, color: '#3A3A2A' },
  empty: { textAlign: 'center', color: '#6B7A99', marginTop: 24 },
  error: { color: '#C0392B', textAlign: 'center', marginBottom: 8 },
});
