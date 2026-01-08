import { View, Text, ScrollView, TextInput, TouchableOpacity, SafeAreaView, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useSelector } from 'react-redux';
import { RootState } from '@/store';

// Mock Data for Community Wisdom
const COMMUNITY_QUOTES = [
    { id: '1', role: 'Senior', text: "Don't panic about the first semester. It gets easier once you find your rhythm.", author: "Alex, Year 4" },
    { id: '2', role: 'Faculty', text: "Ask questions early. We prefer curiosity over silence.", author: "Dr. Smith" },
    { id: '3', role: 'Alumni', text: "Focus on understanding concepts, not just memorizing syntax.", author: "Sarah, SDE @ Google" },
];

export default function ReflectionsScreen() {
    const user = useSelector((state: RootState) => state.user.data);
    const [thought, setThought] = useState('');
    const [feedback, setFeedback] = useState('');
    const [showFeedbackForm, setShowFeedbackForm] = useState(false);

    const handleSaveThought = () => {
        if (!thought.trim()) return;
        // In real app, dispatch to Redux/Firebase
        Alert.alert("Reflected", "Your thought has been saved to your journal.");
        setThought('');
    };

    const handleSubmitFeedback = () => {
        if (!feedback.trim()) return;
        // In real app, send to Firestore 'feedback' collection
        Alert.alert("Thank You", "Your feedback helps us improve the Mentor experience.");
        setFeedback('');
        setShowFeedbackForm(false);
    };

    return (
        <SafeAreaView className="flex-1 bg-kp-neutral">
            <StatusBar style="dark" />
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
                <ScrollView contentContainerClassName="p-6 pb-20">

                    {/* Header */}
                    <View className="mb-6">
                        <Text className="text-gray-500 font-medium tracking-widest text-xs uppercase">Journal</Text>
                        <Text className="text-3xl font-bold text-gray-800">Reflections</Text>
                    </View>

                    {/* Daily Prompt */}
                    <View className="bg-white p-6 rounded-2xl shadow-sm mb-8 border-l-4 border-kp-blue">
                        <Text className="text-kp-blue font-bold mb-2 uppercase text-xs">Daily Prompt</Text>
                        <Text className="text-xl font-medium text-gray-800 mb-4">What is one thing you learned about yourself today?</Text>

                        <TextInput
                            placeholder="Write your thoughts..."
                            value={thought}
                            onChangeText={setThought}
                            multiline
                            className="bg-gray-50 p-4 rounded-xl text-gray-700 min-h-[100px] mb-4 text-base"
                            style={{ textAlignVertical: 'top' }}
                        />
                        <TouchableOpacity
                            onPress={handleSaveThought}
                            className="self-end bg-kp-blue px-6 py-2 rounded-lg"
                        >
                            <Text className="text-white font-bold">Save</Text>
                        </TouchableOpacity>
                    </View>

                    {/* Community Wisdom Section */}
                    <View className="mb-8">
                        <Text className="text-2xl font-bold text-gray-800 mb-4">Community Wisdom</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="-mx-6 px-6">
                            {COMMUNITY_QUOTES.map((quote) => (
                                <View key={quote.id} className="bg-white p-5 rounded-xl shadow-sm mr-4 w-72 h-40 justify-between">
                                    <View>
                                        <View className="bg-gray-100 self-start px-2 py-1 rounded text-xs mb-2">
                                            <Text className="text-xs font-bold text-gray-500 uppercase">{quote.role}</Text>
                                        </View>
                                        <Text className="text-gray-800 text-base leading-6">"{quote.text}"</Text>
                                    </View>
                                    <Text className="text-gray-400 text-sm font-medium self-end">- {quote.author}</Text>
                                </View>
                            ))}
                        </ScrollView>
                    </View>

                    {/* Feedback Section */}
                    <View className="mb-8">
                        <View className="flex-row justify-between items-center mb-4">
                            <Text className="text-2xl font-bold text-gray-800">Feedback</Text>
                            <TouchableOpacity onPress={() => setShowFeedbackForm(!showFeedbackForm)}>
                                <Text className="text-kp-blue font-semibold">{showFeedbackForm ? 'Cancel' : 'Share Yours'}</Text>
                            </TouchableOpacity>
                        </View>

                        {showFeedbackForm ? (
                            <View className="bg-white p-5 rounded-xl shadow-sm">
                                <Text className="text-gray-600 mb-3">How is your experience with StudentCompass?</Text>
                                <TextInput
                                    placeholder="Tell us what you think..."
                                    value={feedback}
                                    onChangeText={setFeedback}
                                    multiline
                                    className="bg-gray-50 p-3 rounded-lg text-gray-800 min-h-[80px] mb-3"
                                />
                                <TouchableOpacity
                                    onPress={handleSubmitFeedback}
                                    className="bg-kp-green p-3 rounded-lg items-center"
                                >
                                    <Text className="text-white font-bold">Submit Feedback</Text>
                                </TouchableOpacity>
                            </View>
                        ) : (
                            <View className="bg-gray-50 p-6 rounded-xl items-center justify-center border-2 border-dashed border-gray-200">
                                <Ionicons name="chatbubbles-outline" size={32} color="#9CA3AF" />
                                <Text className="text-gray-500 mt-2 text-center">Help us build a better compass for everyone.</Text>
                            </View>
                        )}
                    </View>

                </ScrollView>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}
