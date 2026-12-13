import { useState } from 'react';
import { Alert, View, Text, TextInput, ScrollView, Pressable, StyleSheet, RefreshControl } from 'react-native';
import { Link } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useCourses } from '../context/CourseContext';
import BottomNav from '../components/BottomNav';

export default function HomeScreen() {
  const {courses, isLoading, error, deleteCourse, refreshData } = useCourses();
  const [query, setQuery] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const [actionError, setActionError] = useState('');

  const filtered = courses.filter(
    (c) => c.title.toLowerCase().includes(query.toLowerCase()) || c.code.toLowerCase().includes(query.toLowerCase())
  );

  async function handleRefresh() {
    setRefreshing(true);
    await refreshData();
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
      { text: 'Cancel', style: 'cancel' },
      { text: 'Move to Trash', style: 'destructive', onPress: () => void handleDelete(id) },
    ]);
  }

  return (
    <View style={styles.screen}>
      <View style={styles.searchArea}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={20} color="#5B6B8C" />
          <TextInput style={styles.searchInput} placeholder="Search courses..." placeholderTextColor="#7A8AA8" value={query} onChangeText={setQuery}/>
        </View>
      </View>

      <Text style={styles.heading}>My Courses</Text>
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
            <View key={course.id} style={styles.card}>
              <Link href={{ pathname: '/details', params: { id: course.id } }} asChild>
                <Pressable style={styles.cardLink}>
                  <View style={[styles.badge, { backgroundColor: course.color }]}>
                    <Text style={styles.badgeText}>{course.code}</Text>
                  </View>
                  <View style={styles.cardBody}>
                    <Text style={styles.cardTitle}>{course.title}</Text>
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
    backgroundColor: '#F6F9FF' 
  },
  searchArea: { 
    backgroundColor: '#EAF2FF', 
    paddingTop: 60, 
    paddingBottom: 16, 
    paddingHorizontal: 16 
  },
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
    paddingVertical: 20 
  },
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
