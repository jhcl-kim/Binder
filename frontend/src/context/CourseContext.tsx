import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiGetCourses, apiGetTrashedCourses, apiGetTrashedNotes, apiCreateCourse, apiDeleteCourse, apiRestoreCourse, apiForceDeleteCourse, apiCreateNote, apiUpdateNote, apiDeleteNote, apiRestoreNote, apiForceDeleteNote,} from '../services/api';
import { useAuth } from './AuthContext';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export type CourseNote = {
    id: number;
    text: string;
    created_at: string;
};

export type Course = {
    id: number;
    code: string;
    title: string;
    units: number;
    year: string;
    instructor: string;
    schedule: string;
    room: string;
    color: string;
    notes: CourseNote[];
};

export type TrashedNote = {
    id: number;
    text: string;
    created_at: string;
    course_id: number;
    course_code: string;
    course_title: string;
};

type NewCourse = {
    code: string;
    title: string;
    units: number;
    year?: string;
    instructor?: string;
    schedule?: string;
    room?: string;
    color?: string;
};

type CourseContextValue = {
    courses: Course[];
    trashedCourses: Course[];
    trashedNotes: TrashedNote[];
    isLoading: boolean;
    error: string | null;
    refreshData: () => Promise<void>;
    addCourse: (course: NewCourse) => Promise<void>;
    deleteCourse: (courseId: number) => Promise<void>;
    restoreCourse: (courseId: number) => Promise<void>;
    permanentlyDeleteCourse: (courseId: number) => Promise<void>;
    addNote: (courseId: number, text: string) => Promise<void>;
    updateNote: (noteId: number, text: string) => Promise<void>;
    deleteNote: (noteId: number) => Promise<void>;
    restoreNote: (noteId: number) => Promise<void>;
    permanentlyDeleteNote: (noteId: number) => Promise<void>;
};

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

const CourseContext = createContext<CourseContextValue | undefined>(undefined);

async function fetchAll() {
    const [coursesRes, trashedCoursesRes, trashedNotesRes] = await Promise.all([
        apiGetCourses(),
        apiGetTrashedCourses(),
        apiGetTrashedNotes(),
    ]);

    return {
        courses: coursesRes.data as Course[],
        trashedCourses: trashedCoursesRes.data as Course[],
        trashedNotes: trashedNotesRes.data as TrashedNote[],
    };
}

export function CourseProvider({ children }: { children: ReactNode }) {
    const { user, isLoading: authLoading } = useAuth();
    const [courses, setCourses] = useState<Course[]>([]);
    const [trashedCourses, setTrashedCourses] = useState<Course[]>([]);
    const [trashedNotes, setTrashedNotes] = useState<TrashedNote[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const refreshData = useCallback(async () => {
        if (!user) {
            setCourses([]);
            setTrashedCourses([]);
            setTrashedNotes([]);
            return;
        }

        try {
            const data = await fetchAll();
            setCourses(data.courses);
            setTrashedCourses(data.trashedCourses);
            setTrashedNotes(data.trashedNotes);
            setError(null);
        } 
        catch {
            setError('Could not load courses. Check your connection.');
        }
    }, [user]);

    useEffect(() => {
        async function load() {
            if (authLoading) return;

            setIsLoading(true);
            await refreshData();
            setIsLoading(false);
        }
        void load();
    }, [user, authLoading, refreshData]);

    const value: CourseContextValue = {
        courses,
        trashedCourses,
        trashedNotes,
        isLoading,
        error,
        refreshData,

        addCourse: async (course) => {
            await apiCreateCourse(course);
            await refreshData();
        },

        deleteCourse: async (courseId) => {
            await apiDeleteCourse(courseId);
            await refreshData();
        },

        restoreCourse: async (courseId) => {
            await apiRestoreCourse(courseId);
            await refreshData();
        },

        permanentlyDeleteCourse: async (courseId) => {
            await apiForceDeleteCourse(courseId);
            await refreshData();
        },

        addNote: async (courseId, text) => {
            await apiCreateNote(courseId, text);
            await refreshData();
        },

        updateNote: async (noteId, text) => {
            await apiUpdateNote(noteId, text);
            await refreshData();
        },

        deleteNote: async (noteId) => {
            await apiDeleteNote(noteId);
            await refreshData();
        },

        restoreNote: async (noteId) => {
            await apiRestoreNote(noteId);
            await refreshData();
        },

        permanentlyDeleteNote: async (noteId) => {
            await apiForceDeleteNote(noteId);
            await refreshData();
        },
    };

    return <CourseContext.Provider value={value}>{children}</CourseContext.Provider>;
}

export function useCourses() {
    const ctx = useContext(CourseContext);
    if (!ctx) 
        throw new Error('useCourses must be used within CourseProvider');
    return ctx;
}
