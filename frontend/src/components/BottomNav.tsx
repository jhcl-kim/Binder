import { View, Pressable, StyleSheet, Text } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

type NavItem = {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconActive: keyof typeof Ionicons.glyphMap;
    route: '/' | '/add_course' | '/trash' | '/profile';
};

const NAV_ITEMS: NavItem[] = [
    { 
        label: 'Home', 
        icon: 'home-outline', 
        iconActive: 'home', 
        route: '/' 
    },
    { 
        label: 'Add Course', 
        icon: 'add-circle-outline', 
        iconActive: 'add-circle', 
        route: '/add_course' 
    },
    { 
        label: 'Trash', 
        icon: 'trash-outline', 
        iconActive: 'trash', 
        route: '/trash' 
    },
    { 
        label: 'Profile', 
        icon: 'person-outline', 
        iconActive: 'person', 
        route: '/profile' 
    },
];

export default function BottomNav() {
    const router = useRouter();
    const pathname = usePathname();
    const { darkMode } = useTheme();

    return (
        <View style={[styles.bar, darkMode && styles.barDark]}>
            {NAV_ITEMS.map((item) => {
                const active = pathname === item.route;

                return (
                    <Pressable style={styles.item} key={item.route} onPress={() => router.push(item.route)} accessibilityLabel={item.label}>
                        <Ionicons name={active ? item.iconActive : item.icon} size={26} color={active ? '#0072fe' : darkMode ? '#A8B5CE' : '#5B6B8C'}/>
                        <Text style={[styles.label, darkMode && styles.labelDark, active && styles.labelActive]}>{item.label}</Text>
                    </Pressable>
                );
            })}
        </View>
    );
}

const styles = StyleSheet.create({
    bar: {
        flexDirection: 'row',
        backgroundColor: '#fff',
        borderTopWidth: 1,
        borderTopColor: '#DCE7F8',
        paddingBottom: 24,
        paddingTop: 10
    },
    barDark: { 
        backgroundColor: '#000', 
        borderTopColor: '#2D3D58' 
    },
    item: {
        flex: 1,
        alignItems: 'center',
        gap: 4
    },
    label: {
        fontSize: 11,
        color: '#5B6B8C'
    },
    labelActive: {
        color: '#0072fe',
        fontWeight: '600'
    },
    labelDark: { 
        color: '#A8B5CE' 
    },
});
