import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { UserData, UserProfile, AssessmentResult, ActiveCourse, Stage, TimeAvailable, PressureLevel, EnergyPattern, Interest } from '@/types';

interface UserState {
    data: UserData | null;
    loading: boolean;
    error: string | null;
    isOnboarded: boolean;
}

const initialState: UserState = {
    data: null,
    loading: false,
    error: null,
    isOnboarded: false,
};

const userSlice = createSlice({
    name: 'user',
    initialState,
    reducers: {
        setUserData: (state, action: PayloadAction<UserData>) => {
            state.data = action.payload;
        },
        updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
            if (state.data && state.data.profile) {
                state.data.profile = { ...state.data.profile, ...action.payload };
            } else if (state.data) {
                state.data.profile = action.payload as UserProfile;
            }
        },
        setLoading: (state, action: PayloadAction<boolean>) => {
            state.loading = action.payload;
        },
        setError: (state, action: PayloadAction<string | null>) => {
            state.error = action.payload;
        },
        setIsOnboarded: (state, action: PayloadAction<boolean>) => {
            state.isOnboarded = action.payload;
        },
        addAssessmentResult: (state, action: PayloadAction<AssessmentResult>) => {
            if (state.data) {
                if (!state.data.assessments) state.data.assessments = [];
                state.data.assessments.push(action.payload);
            }
        },
        setActiveCourse: (state, action: PayloadAction<ActiveCourse>) => {
            if (state.data) state.data.activeCourse = action.payload;
        },
        setStudyPlanner: (state, action: PayloadAction<string[]>) => {
            if (state.data) state.data.studyPlanner = action.payload;
        },
        setSuggestedCourses: (state, action: PayloadAction<any[]>) => {
            if (state.data) state.data.suggestedCourses = action.payload;
        },
        logout: (state) => {
            state.data = null;
            state.isOnboarded = false;
            state.error = null;
        }
    },
});

export const { setUserData, updateProfile, setLoading, setError, setIsOnboarded, logout, addAssessmentResult, setActiveCourse, setStudyPlanner, setSuggestedCourses } = userSlice.actions;

export default userSlice.reducer;
