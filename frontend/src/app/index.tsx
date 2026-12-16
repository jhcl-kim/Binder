import { useEffect, useState } from 'react';
import { Alert, View, Text, TextInput, ScrollView, Pressable, StyleSheet, RefreshControl } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCourses } from '../context/CourseContext';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../context/ThemeContext';

export default function HomeScreen() {
  const {courses, isLoading, error, deleteCourse, refreshData } = useCourses();
  const { darkMode } = useTheme();
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState('');
  const [thought, setThought] = useState('Small progress every day becomes big progress over time.');
  const [thoughtLoading, setThoughtLoading] = useState(true);

  const filtered = courses.filter(
    (c) => c.title.toLowerCase().includes(query.toLowerCase()) || c.code.toLowerCase().includes(query.toLowerCase())
  );

  async function loadThought() {
    try {
      const response = await fetch(`https://api.adviceslip.com/advice?time=${Date.now()}`);
      if (!response.ok) 
        throw new Error('Could not load thought.');

      const data = await response.json();
      setThought(data.slip.advice);
    } 
    catch {
    } 
    finally {
      setThoughtLoading(false);
    }
  }

  useEffect(() => {
    const timer = setTimeout(() => void loadThought(), 0);
    return () => clearTimeout(timer);
  }, []);

  async function handleRefresh() {
    setRefreshing(true);
    await Promise.all([refreshData(), loadThought()]);
    setRefreshing(false);
  }

  async function handleDelete(id: number) {
    try {
      await deleteCourse(id);
      setActionError('');
    } 
    catch {
      setActionError('Could not move course to trash. Try again.');
    }
  }

  function confirmDelete(id: number) {
    Alert.alert('Move course to Trash?', 'You can restore it later from Trash.', [
      { 
        text: 'Cancel', style: 'cancel' 
      },
      { 
        text: 'Move to Trash', style: 'destructive', onPress: () => void handleDelete(id) 
      },
    ]);
  }

  return (
    <View style={[styles.screen, darkMode && styles.screenDark]}>
      <View style={[styles.searchArea, darkMode && styles.searchAreaDark]}>
        <View style={[styles.searchBox, darkMode && styles.cardDark]}>
          <Ionicons name="search" size={20} color="#5B6B8C" />
          <TextInput style={[styles.searchInput, darkMode && styles.textLight]} placeholder="Search courses..." placeholderTextColor="#7A8AA8" value={query} onChangeText={setQuery}/>
        </View>
      </View>

      <Text style={[styles.heading, darkMode && styles.textLight]}>My Courses</Text>
      <View style={[styles.thoughtCard, darkMode && styles.thoughtCardDark]}>
        <Text style={[styles.thoughtTitle, darkMode && styles.thoughtTitleDark]}>Thought and Advice</Text>
        <Text style={[styles.thoughtText, darkMode && styles.thoughtTextDark]}>{thoughtLoading ? 'Loading a study thought...' : `“${thought}”`}</Text>
      </View>

      {actionError !== '' && <Text style={styles.error}>{actionError}</Text>}

      <ScrollView contentContainerStyle={styles.list} refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => void handleRefresh()} tintColor="#1D4ED8" />}>
        {isLoading ? (
          <Text style={styles.empty}>Loading courses...</Text>
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : filtered.length === 0 ? (
          <Text style={styles.empty}>No courses found.</Text>
        ) : (
          filtered.map((course) => (
            <View key={course.id} style={[styles.card, darkMode && styles.cardDark]}>
              <Link href={{ pathname: '/details', params: { id: course.id } }} asChild>
                <Pressable style={styles.cardLink}>
                  <View style={[styles.badge, { backgroundColor: course.color }]}>
                    <Text style={styles.badgeText}>{course.code}</Text>
                  </View>
                  <View style={styles.cardBody}>
                    <Text style={[styles.cardTitle, darkMode && styles.textLight]}>{course.title}</Text>
                    <Text style={styles.cardMeta}>{course.units} Units • {course.year}</Text>
                  </View>
                  <Ionicons name="chevron-forward" size={22} color="#5B6B8C" />
                </Pressable>
              </Link>
              <Pressable onPress={() => confirmDelete(course.id)} hitSlop={8}>
                <Ionicons name="trash-outline" size={21} color="#C0392B" />
              </Pressable>
            </View>
          ))
        )}
      </ScrollView>

      <BottomNav />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { 
    flex: 1, 
    backgroundColor: '#fff' 
  },
  screenDark: { backgroundColor: '#000' },
  searchArea: { 
    backgroundColor: '#fff', 
    paddingTop: 60, 
    paddingBottom: 16, 
    paddingHorizontal: 16 
  },
  searchAreaDark: { backgroundColor: '#000' },
  searchBox: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    borderWidth: 1, 
    borderColor: '#BFD6F6', 
    borderRadius: 10, 
    paddingHorizontal: 12, 
    height: 46 
  },
  cardDark: { backgroundColor: '#000', borderColor: '#2D3D58' },
  textLight: { color: '#E6EEFF' },
  searchInput: { 
    flex: 1, 
    marginLeft: 10, 
    fontSize: 16, 
    color: '#0F2A5C' 
  },
  heading: { 
    fontSize: 28, 
    fontWeight: '700', 
    color: '#0F2A5C', 
    paddingHorizontal: 16, 
    paddingTop: 20,
    paddingBottom: 10,
  },
  thoughtCard: {
    backgroundColor: 'rgba(209, 250, 229, 0.72)',
    borderWidth: 1,
    borderColor: 'rgba(5, 150, 105, 0.35)',
    borderRadius: 14,
    marginHorizontal: 16,
    marginBottom: 16,
    padding: 14,
    shadowColor: '#059669',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  thoughtCardDark: { backgroundColor: '#15382F', borderColor: '#28745D' },
  thoughtTitle: { fontSize: 14, fontWeight: '700', color: '#047857', marginBottom: 6 },
  thoughtTitleDark: { 
    color: '#d7d8da' 
  },
  thoughtText: { fontSize: 15, lineHeight: 21, color: '#064E3B' },
  thoughtTextDark: { 
    color: '#b7b8b9' 
  },
  thoughtAuthor: { fontSize: 13, color: '#047857', marginTop: 8, textAlign: 'right' },
  list: { 
    paddingHorizontal: 16, 
    gap: 12, 
    paddingBottom: 100  
  },
  card: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    backgroundColor: '#fff', 
    borderWidth: 1, 
    borderColor: '#DCE7F8', 
    borderRadius: 10, 
    padding: 12 
  },
  cardLink: { 
    flex: 1, 
    flexDirection: 'row', 
    alignItems: 'center' 
  },
  badge: { 
    width: 72, 
    height: 72, 
    borderRadius: 12, 
    alignItems: 'center', 
    justifyContent: 'center' 
  },
  badgeText: { 
    color: '#fff', 
    fontWeight: '700', 
    fontSize: 15 
  },
  cardBody: { 
    flex: 1, 
    marginLeft: 16 
  },
  cardTitle: { 
    fontSize: 17, 
    fontWeight: '600', 
    color: '#0F2A5C' 
  },
  cardMeta: { 
    marginTop: 4, 
    fontSize: 14, 
    color: '#6B7A99' 
  },
  empty: { 
    textAlign: 'center', 
    color: '#6B7A99', 
    marginTop: 20 
  },
  error: { 
    textAlign: 'center', 
    color: '#C0392B', 
    marginHorizontal: 16, 
    marginBottom: 8 
  },
});
