import { View, Pressable, StyleSheet, Text } from 'react-native';
import { useRouter, usePathname } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';

type NavItem = {
    label: string;
    icon: keyof typeof Ionicons.glyphMap;
    iconActive: keyof typeof Ionicons.glyphMap;
    route: '/(app)' | '/(app)/add_course' | '/(app)/trash' | '/(app)/profile';
};

const NAV_ITEMS: NavItem[] = [
    { 
        label: 'Home', 
        icon: 'home-outline', 
        iconActive: 'home', 
        route: '/(app)' 
    },
    { 
        label: 'Add', 
        icon: 'add-circle-outline', 
        iconActive: 'add-circle', 
        route: '/(app)/add_course' 
    },
    { 
        label: 'Trash', 
        icon: 'trash-outline', 
        iconActive: 'trash', 
        route: '/(app)/trash' 
    },
    { 
        label: 'Profile', 
        icon: 'person-outline', 
        iconActive: 'person', 
        route: '/(app)/profile' 
    },
];

export default function BottomNav() {
    const router = useRouter();
    const pathname = usePathname();

    return (
        <View style={styles.bar}>
            {NAV_ITEMS.map((item) => {
                const active = pathname === item.route || (item.route === '/(app)' && pathname === '/');
                return (
                    <Pressable key={item.route} style={styles.item} onPress={() => router.push(item.route)} accessibilityLabel={item.label}>
                        <Ionicons name={active ? item.iconActive : item.icon} size={26} color={active ? '#1D4ED8' : '#5B6B8C'}/>
                        <Text style={[styles.label, active && styles.labelActive]}>{item.label}</Text>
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
        paddingTop: 10,
    },
    item: {
        flex: 1,
        alignItems: 'center',
        gap: 4,
    },
    label: {
        fontSize: 11,
        color: '#5B6B8C',
    },
    labelActive: {
        color: '#1D4ED8',
        fontWeight: '600',
    },
});
