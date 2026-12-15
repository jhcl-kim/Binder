import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, StyleSheet, ActivityIndicator, Modal } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import ColorPicker, { BrightnessSlider, Panel3, PreviewText } from 'reanimated-color-picker';
import { router } from 'expo-router';
import { useCourses } from '../context/CourseContext';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../context/ThemeContext';

export default function AddCourseScreen() {
  const { addCourse } = useCourses();
  const { darkMode } = useTheme();
  const [code, setCode] = useState('');
  const [title, setTitle] = useState('');
  const [units, setUnits] = useState('3');
  const [year, setYear] = useState('1st Year');
  const [instructor, setInstructor] = useState('');
  const [schedule, setSchedule] = useState('');
  const [room, setRoom] = useState('');
  const [color, setColor] = useState('#2563EB');
  const [pickerColor, setPickerColor] = useState(color);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function changeUnits(amount: number) {
    const next = Math.min(30, Math.max(1, (Number(units) || 1) + amount));
    setUnits(String(next));
  }

  async function handleSave() {
    if (!code.trim() || !title.trim()) {
      setError('Course code and title are required.');
      return;
    }

    const unitsNumber = Number(units);
    if (!Number.isInteger(unitsNumber) || unitsNumber < 1 || unitsNumber > 30) {
      setError('Units must be a whole number from 1 to 30.');
      return;
    }

    setLoading(true);
    setError('');
    try {
      await addCourse({
        code: code.trim().toUpperCase(),
        title: title.trim(),
        units: unitsNumber,
        year: year.trim() || '1st Year',
        instructor: instructor.trim() || 'TBA',
        schedule: schedule.trim() || 'TBA',
        room: room.trim() || 'TBA',
        color,
      });
      router.replace('/');
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Could not save course.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <View style={[styles.screen, darkMode && styles.screenDark]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.labelRow}>
          <Text style={styles.label}>Course code *</Text>
          <Text style={styles.label}>Course color</Text>
        </View>
        <View style={styles.codeRow}>
          <TextInput style={[styles.codeInput, darkMode && styles.inputDark]} value={code} onChangeText={setCode} placeholder="IT104" placeholderTextColor="#7A8AA8" autoCapitalize="characters" />
          <Pressable style={styles.colorButton} onPress={() => setShowColorPicker(true)} accessibilityLabel="Choose course color">
            <View style={[styles.colorPreview, { backgroundColor: color }]} />
            <Ionicons name="color-palette-outline" size={21} color="#0F2A5C" />
          </Pressable>
        </View>

        <Field label="Course title *" value={title} onChangeText={setTitle} placeholder="Data Structures" />

        <View style={styles.row}>
          <View style={styles.half}>
            <Text style={styles.label}>Units</Text>
            <View style={[styles.stepperBox, darkMode && styles.inputDark]}>
              <TextInput style={[styles.unitsInput, darkMode && styles.textLight]} value={units} onChangeText={setUnits} placeholder="3" placeholderTextColor="#7A8AA8" keyboardType="numeric" />
              <View style={styles.stepperButtons}>
                <Pressable onPress={() => changeUnits(1)} hitSlop={8} accessibilityLabel="Increase units"><Ionicons name="chevron-up" size={19} color="#1D4ED8" /></Pressable>
                <Pressable onPress={() => changeUnits(-1)} hitSlop={8} accessibilityLabel="Decrease units"><Ionicons name="chevron-down" size={19} color="#1D4ED8" /></Pressable>
              </View>
            </View>
          </View>
          <View style={styles.half}><Field label="Year" value={year} onChangeText={setYear} placeholder="1st Year" /></View>
        </View>

        <Field label="Instructor" value={instructor} onChangeText={setInstructor} placeholder="Prof. Garcia" />
        <Field label="Schedule" value={schedule} onChangeText={setSchedule} placeholder="Mon/Wed 9:00–10:30 AM" />
        <Field label="Room" value={room} onChangeText={setRoom} placeholder="Room 305" />

        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <Pressable style={styles.saveButton} onPress={() => void handleSave()} disabled={loading}>
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.saveButtonText}>Save course</Text>}
        </Pressable>
      </ScrollView>

      <Modal visible={showColorPicker} transparent animationType="fade" onRequestClose={() => setShowColorPicker(false)}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Choose course color</Text>
            <ColorPicker value={pickerColor} onCompleteJS={(colors) => setPickerColor(colors.hex)}>
              <Panel3 style={styles.colorWheel} centerChannel="saturation" />
              <BrightnessSlider style={styles.brightnessSlider} />
              <PreviewText style={styles.hexText} colorFormat="hex" />
            </ColorPicker>
            <View style={styles.modalActions}>
              <Pressable style={styles.cancelButton} onPress={() => { setPickerColor(color); setShowColorPicker(false); }}><Text style={styles.cancelText}>Cancel</Text></Pressable>
              <Pressable style={styles.applyButton} onPress={() => { setColor(pickerColor); setShowColorPicker(false); }}><Text style={styles.applyText}>Use color</Text></Pressable>
            </View>
          </View>
        </View>
      </Modal>

      <BottomNav />
    </View>
  );
}

function Field({ label, value, onChangeText, placeholder }: { label: string; value: string; onChangeText: (text: string) => void; placeholder?: string }) {
  const { darkMode } = useTheme();
  return <View style={styles.field}><Text style={styles.label}>{label}</Text><TextInput style={[styles.input, darkMode && styles.inputDark]} value={value} onChangeText={onChangeText} placeholder={placeholder} placeholderTextColor="#7A8AA8" /></View>;
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#fff' }, content: { padding: 16, paddingBottom: 40 }, row: { flexDirection: 'row', gap: 12 }, half: { flex: 1 }, field: { marginBottom: 14 },
  screenDark: { backgroundColor: '#000' }, textLight: { color: '#E6EEFF' },
  labelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }, label: { fontSize: 14, color: '#6B7A99', marginBottom: 6 },
  codeRow: { flexDirection: 'row', gap: 12, marginBottom: 14 }, codeInput: { flex: 1, backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, paddingHorizontal: 12, height: 46, fontSize: 16, color: '#0F2A5C' },
  colorButton: { width: 82, height: 46, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, backgroundColor: '#fff' }, colorPreview: { width: 21, height: 21, borderRadius: 11, borderWidth: 1, borderColor: '#0F2A5C' },
  input: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, paddingHorizontal: 12, height: 46, fontSize: 16, color: '#0F2A5C' },
  inputDark: { backgroundColor: '#000', borderColor: '#38527B', color: '#E6EEFF' },
  stepperBox: { flexDirection: 'row', height: 46, backgroundColor: '#fff', borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, overflow: 'hidden' }, unitsInput: { flex: 1, paddingHorizontal: 12, fontSize: 16, color: '#0F2A5C' }, stepperButtons: { width: 34, borderLeftWidth: 1, borderLeftColor: '#BFD6F6', alignItems: 'center', justifyContent: 'center', gap: 1 },
  error: { color: '#C0392B', fontSize: 14, marginBottom: 12 }, saveButton: { backgroundColor: '#1D4ED8', borderRadius: 10, height: 48, alignItems: 'center', justifyContent: 'center', marginTop: 4 }, saveButtonText: { color: '#fff', fontWeight: '700', fontSize: 16 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.4)', justifyContent: 'center', padding: 24 }, modalCard: { backgroundColor: '#fff', borderRadius: 16, padding: 20 }, modalTitle: { fontSize: 18, fontWeight: '700', color: '#0F2A5C', textAlign: 'center', marginBottom: 16 }, colorWheel: { width: 230, height: 230, alignSelf: 'center' }, brightnessSlider: { marginTop: 20, height: 28 }, hexText: { color: '#0F2A5C', fontSize: 16, fontWeight: '700', textAlign: 'center', marginTop: 14 }, modalActions: { flexDirection: 'row', gap: 12, marginTop: 20 }, cancelButton: { flex: 1, height: 44, borderWidth: 1, borderColor: '#BFD6F6', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, cancelText: { color: '#5B6B8C', fontWeight: '700' }, applyButton: { flex: 1, height: 44, backgroundColor: '#1D4ED8', borderRadius: 10, alignItems: 'center', justifyContent: 'center' }, applyText: { color: '#fff', fontWeight: '700' },
});
