import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator, RefreshControl, Modal } from 'react-native';
import { useLocalSearchParams, Redirect } from 'expo-router';
import { useCourses } from '../context/CourseContext';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../context/ThemeContext';

export default function DetailsScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { darkMode } = useTheme();
  const { courses, isLoading, addNote, updateNote, deleteNote, refreshData } = useCourses();
  const [draft, setDraft] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [editingNote, setEditingNote] = useState<{ id: number; text: string } | null>(null);
  const [editText, setEditText] = useState('');
  const [updating, setUpdating] = useState(false);

  const course = courses.find((c) => c.id === Number(id));

  if (isLoading) {
    return <View style={[styles.screen, darkMode && styles.screenDark]}><Text style={styles.meta}>Loading...</Text></View>;
  }

  if (!course) {
    return <Redirect href="/" />;
  }

  async function handleAddNote() {
    if (!draft.trim()) return;
    setSaving(true);
    setError('');
    try {
      await addNote(course!.id, draft.trim());
      setDraft('');
    } catch {
      setError('Could not save note. Try again.');
    } finally {
      setSaving(false);
    }
  }

  async function handleDeleteNote(noteId: number) {
    try {
      await deleteNote(noteId);
    } catch {
      setError('Could not delete note. Try again.');
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    await refreshData();
    setRefreshing(false);
  }

  function openEdit(note: { id: number; text: string }) {
    setEditingNote(note);
    setEditText(note.text);
  }

  async function handleSaveEdit() {
    if (!editingNote || !editText.trim()) return;
    setUpdating(true);
    setError('');
    try {
      await updateNote(editingNote.id, editText.trim());
      setEditingNote(null);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not update note. Try again.');
    } finally {
      setUpdating(false);
    }
  }

  return (
    <View style={[styles.screen, darkMode && styles.screenDark]}>
      <ScrollView
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void handleRefresh()} tintColor="#1D4ED8" />}
      >
        {/* Course banner */}
        <View style={styles.banner}>
          <View style={[styles.badge, { backgroundColor: course.color }]}>
            <Text style={styles.badgeText}>{course.code}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.title}>{course.title}</Text>
            <Text style={styles.meta}>{course.units} Units • {course.year}</Text>
          </View>
        </View>

        {/* Info rows */}
        <View style={[styles.infoCard, darkMode && styles.cardDark]}>
          <InfoRow label="Instructor" value={course.instructor} />
          <InfoRow label="Schedule" value={course.schedule} />
          <InfoRow label="Room" value={course.room} />
        </View>

        {/* Notes */}
        <Text style={styles.sectionTitle}>My Notes</Text>
        <TextInput
          style={[styles.noteInput, darkMode && styles.cardDark]}
          placeholder="Write a note..."
          placeholderTextColor="#7A8AA8"
          value={draft}
          onChangeText={setDraft}
          multiline
        />
        <Pressable style={styles.addBtn} onPress={() => void handleAddNote()} disabled={saving}>
          {saving ? <ActivityIndicator color="#fff" /> : <Text style={styles.addBtnText}>Add note</Text>}
        </Pressable>

        {error !== '' && <Text style={styles.error}>{error}</Text>}

        {course.notes.length === 0 ? (
          <Text style={styles.empty}>No notes yet.</Text>
        ) : (
          course.notes.map((note) => (
            <View key={note.id} style={[styles.noteCard, darkMode && styles.noteCardDark]}>
              <Text style={styles.noteText}>{note.text}</Text>
              <View style={styles.noteFooter}>
                <Text style={styles.noteDate}>{note.created_at}</Text>
                <View style={styles.noteActions}>
                  <Pressable onPress={() => openEdit(note)} style={styles.editBtn}>
                    <Text style={styles.editText}>Edit</Text>
                  </Pressable>
                  <Pressable onPress={() => void handleDeleteNote(note.id)}>
                    <Text style={styles.deleteText}>Move to trash</Text>
                  </Pressable>
                </View>
              </View>
            </View>
          ))
        )}
      </ScrollView>

      {/* Edit Note Modal */}
      <Modal visible={editingNote !== null} transparent animationType="fade" onRequestClose={() => setEditingNote(null)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Edit Note</Text>
            <TextInput
              style={styles.modalInput}
              value={editText}
              onChangeText={setEditText}
              multiline
              autoFocus
              placeholder="Note text..."
              placeholderTextColor="#7A8AA8"
            />
            {error !== '' && <Text style={styles.error}>{error}</Text>}
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelBtn} onPress={() => setEditingNote(null)} disabled={updating}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </Pressable>
              <Pressable style={styles.saveBtn} onPress={() => void handleSaveEdit()} disabled={updating}>
                {updating ? <ActivityIndicator color="#fff" size="small" /> : <Text style={styles.saveBtnText}>Save</Text>}
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <BottomNav />
    </View>
  );
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={styles.infoValue}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' },
  screenDark: { backgroundColor: '#000' },
  content: { padding: 16, paddingBottom: 100 },
  banner: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  badge: { width: 80, height: 80, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  badgeText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  title: { fontSize: 20, fontWeight: '700', color: '#0F2A5C' },
  meta: { fontSize: 15, color: '#6B7A99', marginTop: 4 },
  infoCard: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#DCE7F8', borderRadius: 10, padding: 12, marginBottom: 24 },
  cardDark: { backgroundColor: '#000', borderColor: '#2D3D58', color: '#E6EEFF' },
  infoRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  infoLabel: { color: '#6B7A99', fontSize: 15 },
  infoValue: { color: '#0F2A5C', fontSize: 15, fontWeight: '600', flexShrink: 1, textAlign: 'right', marginLeft: 12 },
  sectionTitle: { fontSize: 22, fontWeight: '700', color: '#0F2A5C', marginBottom: 10 },
  noteInput: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, padding: 12, minHeight: 90, textAlignVertical: 'top', fontSize: 16, color: '#0F2A5C' },
  addBtn: { backgroundColor: '#1D4ED8', borderRadius: 10, height: 46, alignItems: 'center', justifyContent: 'center', marginTop: 10, marginBottom: 16 },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  error: { color: '#C0392B', fontSize: 14, marginBottom: 8 },
  empty: { color: '#6B7A99', textAlign: 'center', marginTop: 8 },
  noteCard: { backgroundColor: '#FFFBE6', borderWidth: 1, borderColor: '#F3E7A6', borderRadius: 10, padding: 12, marginBottom: 10 },
  noteCardDark: { backgroundColor: '#2B2D20', borderColor: '#5C5736' },
  noteText: { fontSize: 16, color: '#3A3A2A' },
  noteFooter: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 8 },
  noteDate: { fontSize: 13, color: '#8A8460' },
  noteActions: { flexDirection: 'row', gap: 16 },
  editBtn: {},
  editText: { fontSize: 13, color: '#1D4ED8', fontWeight: '600' },
  deleteText: { fontSize: 13, color: '#C0392B' },
  // Modal
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 },
  modalCard: { backgroundColor: '#fff', borderRadius: 14, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '700', color: '#0F2A5C', marginBottom: 12 },
  modalInput: { borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, padding: 12, minHeight: 100, textAlignVertical: 'top', fontSize: 16, color: '#0F2A5C', marginBottom: 12 },
  modalActions: { flexDirection: 'row', gap: 12 },
  cancelBtn: { flex: 1, height: 44, borderRadius: 10, borderWidth: 1, borderColor: '#BFD6F6', alignItems: 'center', justifyContent: 'center' },
  cancelBtnText: { color: '#6B7A99', fontWeight: '600' },
  saveBtn: { flex: 1, height: 44, borderRadius: 10, backgroundColor: '#1D4ED8', alignItems: 'center', justifyContent: 'center' },
  saveBtnText: { color: '#fff', fontWeight: '700' },
});
