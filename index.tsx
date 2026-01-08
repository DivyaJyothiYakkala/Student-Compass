import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, SafeAreaView } from 'react-native';
import { useRouter } from 'expo-router';
import { useDispatch, useSelector } from 'react-redux';
import { updateProfile, setIsOnboarded } from '@/store/userSlice';
import { doc, setDoc } from 'firebase/firestore';
import { db, auth } from '@/config/firebase';
import { Interest, Stage, TimeAvailable, PressureLevel, EnergyPattern, UserProfile } from '@/types';
import { StatusBar } from 'expo-status-bar';

const STEPS = 6;

export default function OnboardingScreen() {
    const router = useRouter();
    const dispatch = useDispatch();
    const [step, setStep] = useState(1);
    const [profile, setProfile] = useState<Partial<UserProfile>>({
        interests: [],
        stage: 'early',
        goal: 'Unsure',
        time: 'medium',
        pressure: 'medium',
        energy: 'steady',
    });

    const handleNext = async () => {
        if (step < STEPS) {
            setStep(step + 1);
        } else {
            await handleFinish();
        }
    };

    const handleBack = () => {
        if (step > 1) setStep(step - 1);
    };

    const handleFinish = async () => {
        try {
            // Save to Firestore
            const user = auth.currentUser;
            if (user) {
                await setDoc(doc(db, 'users', user.uid), {
                    profile: profile,
                    email: user.email,
                    name: user.displayName,
                    clarityHistory: [],
                    personal: {
                        ahaMoments: [],
                        treeState: {},
                        reflections: [],
                        focusSessions: []
                    }
                }, { merge: true });
            }

            // Save to Redux
            dispatch(updateProfile(profile));
            dispatch(setIsOnboarded(true));

            router.replace('/(tabs)');
        } catch (error) {
            console.error('Error saving profile:', error);
        }
    };

    const toggleInterest = (interest: Interest) => {
        setProfile(prev => {
            const interests = prev.interests || [];
            if (interests.includes(interest)) {
                return { ...prev, interests: interests.filter(i => i !== interest) };
            }
            return { ...prev, interests: [...interests, interest] };
        });
    };

    const updateField = (field: keyof UserProfile, value: any) => {
        setProfile(prev => ({ ...prev, [field]: value }));
    };

    const renderStep1 = () => (
        <View className="space-y-6">
            <Text className="text-3xl font-bold text-gray-800 text-center mb-4">Which naturally pull you?</Text>
            <View className="flex-row flex-wrap justify-center gap-3">
                {['Problem-solving', 'Building things', 'Deep understanding', 'Explaining/teaching', 'Creative work', 'Business/action', 'Still exploring'].map((item) => (
                    <TouchableOpacity
                        key={item}
                        onPress={() => toggleInterest(item as Interest)}
                        className={`px-5 py-3 rounded-full border-2 ${(profile.interests || []).includes(item as Interest)
                            ? 'bg-kp-blue border-kp-blue'
                            : 'bg-white border-gray-200'
                            }`}
                    >
                        <Text className={`${(profile.interests || []).includes(item as Interest) ? 'text-white' : 'text-gray-600'} font-medium`}>
                            {item}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderStep2 = () => (
        <View className="space-y-6">
            <Text className="text-3xl font-bold text-gray-800 text-center mb-4">What's your current stage?</Text>
            <View className="space-y-3">
                {[
                    { id: 'early', label: 'Early (Exploring)', desc: 'Just looking around, gathering info' },
                    { id: 'mid', label: 'Mid (Building)', desc: 'Learning specific skills, making things' },
                    { id: 'final', label: 'Final (Executing)', desc: 'Job hunting, launching, polishing' }
                ].map((option) => (
                    <TouchableOpacity
                        key={option.id}
                        onPress={() => updateField('stage', option.id as Stage)}
                        className={`p-5 rounded-xl border-2 ${profile.stage === option.id ? 'bg-kp-blue/10 border-kp-blue' : 'bg-white border-gray-200'
                            }`}
                    >
                        <Text className="text-xl font-semibold text-gray-800">{option.label}</Text>
                        <Text className="text-gray-500 mt-1">{option.desc}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderStep3 = () => (
        <View className="space-y-6">
            <Text className="text-3xl font-bold text-gray-800 text-center mb-4">What is your main goal?</Text>
            <View className="flex-row flex-wrap justify-center gap-3">
                {['Job', 'Higher Studies', 'Skill Exploration', 'Build Startup', 'Unsure'].map((item) => (
                    <TouchableOpacity
                        key={item}
                        onPress={() => updateField('goal', item)}
                        className={`px-6 py-4 rounded-xl border-2 w-full ${profile.goal === item ? 'bg-kp-blue/10 border-kp-blue' : 'bg-white border-gray-200'
                            }`}
                    >
                        <Text className="text-lg text-center font-medium text-gray-700">{item}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderStep4 = () => (
        <View className="space-y-6">
            <Text className="text-3xl font-bold text-gray-800 text-center mb-4">Time Available?</Text>
            <View className="space-y-4">
                {[
                    { id: 'low', label: 'Low', sub: 'Few hrs/week' },
                    { id: 'medium', label: 'Medium', sub: 'Part-time' },
                    { id: 'high', label: 'High', sub: 'Full-time study' }
                ].map((option) => (
                    <TouchableOpacity
                        key={option.id}
                        onPress={() => updateField('time', option.id as TimeAvailable)}
                        className={`p-5 rounded-xl border-2 flex-row justify-between items-center ${profile.time === option.id ? 'bg-kp-blue/10 border-kp-blue' : 'bg-white border-gray-200'
                            }`}
                    >
                        <Text className="text-xl font-semibold text-gray-800">{option.label}</Text>
                        <Text className="text-gray-500">{option.sub}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderStep5 = () => (
        <View className="space-y-6">
            <Text className="text-3xl font-bold text-gray-800 text-center mb-4">Pressure Level?</Text>
            <View className="space-y-4">
                {[
                    { id: 'low', label: 'Low', sub: 'No rush, just learning' },
                    { id: 'medium', label: 'Medium', sub: 'Some deadlines' },
                    { id: 'high', label: 'High', sub: 'Urgent needs' }
                ].map((option) => (
                    <TouchableOpacity
                        key={option.id}
                        onPress={() => updateField('pressure', option.id as PressureLevel)}
                        className={`p-5 rounded-xl border-2 flex-row justify-between items-center ${profile.pressure === option.id ? 'bg-kp-blue/10 border-kp-blue' : 'bg-white border-gray-200'
                            }`}
                    >
                        <Text className="text-xl font-semibold text-gray-800">{option.label}</Text>
                        <Text className="text-gray-500">{option.sub}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    const renderStep6 = () => (
        <View className="space-y-6">
            <Text className="text-3xl font-bold text-gray-800 text-center mb-4">Typical energy for study?</Text>
            <View className="space-y-4">
                {[
                    { id: 'morning', label: 'High morning', sub: 'Early bird' },
                    { id: 'evening', label: 'High evening', sub: 'Night owl' },
                    { id: 'steady', label: 'Steady', sub: 'Consistent throughout' },
                    { id: 'variable', label: 'Variable', sub: 'Changes daily' }
                ].map((option) => (
                    <TouchableOpacity
                        key={option.id}
                        onPress={() => updateField('energy', option.id as EnergyPattern)}
                        className={`p-5 rounded-xl border-2 flex-row justify-between items-center ${profile.energy === option.id ? 'bg-kp-blue/10 border-kp-blue' : 'bg-white border-gray-200'
                            }`}
                    >
                        <Text className="text-xl font-semibold text-gray-800">{option.label}</Text>
                        <Text className="text-gray-500">{option.sub}</Text>
                    </TouchableOpacity>
                ))}
            </View>
        </View>
    );

    return (
        <SafeAreaView className="flex-1 bg-kp-neutral">
            <StatusBar style="dark" />
            <View className="flex-1 px-6 py-8">
                {/* Progress Bar */}
                <View className="h-2 bg-gray-200 rounded-full mb-8 overflow-hidden">
                    <View
                        className="h-full bg-kp-blue transition-all duration-300"
                        style={{ width: `${(step / STEPS) * 100}%` }}
                    />
                </View>

                <ScrollView contentContainerClassName="flex-grow justify-center pb-20">
                    {step === 1 && renderStep1()}
                    {step === 2 && renderStep2()}
                    {step === 3 && renderStep3()}
                    {step === 4 && renderStep4()}
                    {step === 5 && renderStep5()}
                    {step === 6 && renderStep6()}
                </ScrollView>

                <View className="absolute bottom-8 left-6 right-6 flex-row justify-between">
                    {step > 1 ? (
                        <TouchableOpacity onPress={handleBack} className="bg-gray-200 py-4 px-8 rounded-xl">
                            <Text className="font-semibold text-gray-700">Back</Text>
                        </TouchableOpacity>
                    ) : <View />}

                    <TouchableOpacity onPress={handleNext} className="bg-kp-blue py-4 px-8 rounded-xl shadow-lg">
                        <Text className="font-semibold text-white">
                            {step === STEPS ? 'Finish' : 'Next'}
                        </Text>
                    </TouchableOpacity>
                </View>
            </View>
        </SafeAreaView>
    );
}
