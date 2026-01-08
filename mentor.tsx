import { View, Text, TextInput, TouchableOpacity, ScrollView, SafeAreaView, ActivityIndicator, KeyboardAvoidingView, Platform, FlatList } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { useState, useRef, useEffect } from 'react';
import { getClarification, getPracticeQuestions, getMindMap, evaluateAnswer } from '@/utils/ai';
import { useSelector, useDispatch } from 'react-redux';
import { RootState } from '@/store';
import { addAssessmentResult } from '@/store/userSlice';
import { Ionicons } from '@expo/vector-icons';

type Mode = 'chat' | 'practice' | 'mindmap';

interface Message {
    id: string;
    role: 'user' | 'assistant';
    type: Mode;
    content: string;
    data?: any; // For practice questions or other structured data
}

export default function MentorScreen() {
    const user = useSelector((state: RootState) => state.user.data);
    const dispatch = useDispatch();
    const [topic, setTopic] = useState(user?.activeCourse?.title || '');
    const [messages, setMessages] = useState<Message[]>([]);
    const [loading, setLoading] = useState(false);
    const [mode, setMode] = useState<Mode>('chat');
    const scrollViewRef = useRef<ScrollView>(null);

    const userInterests = user?.profile?.interests?.join(", ") || "learning";

    const handleAsk = async () => {
        if (!topic.trim()) return;

        // Add user message
        const userMsg: Message = {
            id: Date.now().toString(),
            role: 'user',
            type: mode,
            content: topic
        };

        setMessages(prev => [...prev, userMsg]);
        setTopic('');
        setLoading(true);

        try {
            let content = '';
            let data = undefined;

            if (mode === 'chat') {
                content = await getClarification(topic, userInterests);
            } else if (mode === 'mindmap') {
                content = await getMindMap(topic);
            } else if (mode === 'practice') {
                // Pass user interests for personalized context
                const res = await getPracticeQuestions(topic, userInterests ? userInterests.split(', ') : []);
                if (Array.isArray(res)) {
                    content = "Here are some gentle questions to help you practice. Try answering them!";
                    data = res.map(q => ({ ...q, topic: topic }));
                } else {
                    content = "Couldn't generate specific questions, but here's a thought: " + JSON.stringify(res);
                }
            }

            const aiMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                type: mode,
                content: content,
                data: data
            };

            setMessages(prev => [...prev, aiMsg]);

        } catch (e) {
            setMessages(prev => [...prev, {
                id: Date.now().toString(),
                role: 'assistant',
                type: mode,
                content: "I'm having a little trouble connecting to the stars right now. Please try again."
            }]);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Scroll to bottom when messages change
        setTimeout(() => {
            scrollViewRef.current?.scrollToEnd({ animated: true });
        }, 100);
    }, [messages]);

    const renderMessage = (msg: Message) => {
        const isUser = msg.role === 'user';
        return (
            <View key={msg.id} className={`mb-6 ${isUser ? 'items-end' : 'items-start'}`}>
                <View className={`max-w-[90%] rounded-2xl p-4 ${isUser ? 'bg-kp-blue rounded-tr-none' : 'bg-white shadow-sm rounded-tl-none border-l-4 border-kp-green'}`}>
                    <Text className={`${isUser ? 'text-white' : 'text-gray-800'} text-base leading-6`}>
                        {msg.content}
                    </Text>

                    {msg.type === 'practice' && msg.data && (
                        <View className="mt-4 space-y-4">
                            {msg.data.map((q: any, idx: number) => (
                                <PracticeCard key={idx} question={q} dispatch={dispatch} />
                            ))}
                        </View>
                    )}
                </View>
            </View>
        );
    };

    const suggestions = [
        `Explain ${userInterests.split(',')[0]} simply`,
        `Practice questions for ${userInterests.split(',')[0]}`,
        `Mindmap for ${userInterests.split(',')[0]}`
    ];

    return (
        <SafeAreaView className="flex-1 bg-kp-neutral">
            <StatusBar style="dark" />
            <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} className="flex-1">
                <View className="flex-1">
                    <View className="p-6 pb-2 border-b border-gray-100 bg-white/50">
                        <Text className="text-3xl font-bold text-gray-800">Mentor</Text>
                        <Text className="text-gray-500">Ask me anything. I'll explain it simply.</Text>

                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mt-4 mb-2">
                            {(['chat', 'practice', 'mindmap'] as const).map(m => (
                                <TouchableOpacity
                                    key={m}
                                    onPress={() => setMode(m)}
                                    className={`mr-2 px-4 py-2 rounded-full border ${mode === m ? 'bg-kp-blue border-kp-blue' : 'bg-white border-gray-300'}`}
                                >
                                    <Text className={`capitalize ${mode === m ? 'text-white' : 'text-gray-600'}`}>{m}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>

                    <ScrollView
                        ref={scrollViewRef}
                        className="flex-1 px-4 pt-4"
                        contentContainerStyle={{ paddingBottom: 20 }}
                    >
                        {messages.length === 0 && (
                            <View className="items-center justify-center mt-10">
                                <Ionicons name="sparkles-outline" size={48} color="#9CA3AF" />
                                <Text className="text-gray-400 mt-2 text-center mb-6">Start a conversation...</Text>

                                <Text className="text-gray-500 font-medium mb-3">Try asking:</Text>
                                <View className="flex-row flex-wrap justify-center gap-2">
                                    {suggestions.map((s, i) => (
                                        <TouchableOpacity
                                            key={i}
                                            onPress={() => setTopic(s)}
                                            className="bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm"
                                        >
                                            <Text className="text-kp-blue">{s}</Text>
                                        </TouchableOpacity>
                                    ))}
                                </View>
                            </View>
                        )}
                        {messages.map(renderMessage)}
                        {loading && (
                            <View className="self-start bg-white p-4 rounded-2xl rounded-tl-none shadow-sm mb-4 w-16 items-center">
                                <ActivityIndicator color="#4F9DE7" />
                            </View>
                        )}
                    </ScrollView>

                    <View className="p-4 bg-white border-t border-gray-100">
                        <View className="flex-row items-end gap-2">
                            <TextInput
                                placeholder={`Ask for ${mode === 'chat' ? 'advice' : mode}...`}
                                value={topic}
                                onChangeText={setTopic}
                                className="flex-1 bg-gray-50 p-3 rounded-xl text-lg text-gray-800 max-h-[100px]"
                                multiline
                            />
                            <TouchableOpacity
                                onPress={handleAsk}
                                disabled={loading || !topic.trim()}
                                className={`p - 3 rounded - xl ${loading || !topic.trim() ? 'bg-gray-300' : 'bg-kp-blue'} `}
                            >
                                <Ionicons name="arrow-up" size={24} color="white" />
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

function PracticeCard({ question, dispatch }: { question: any, dispatch: any }) {
    const [userAnswer, setUserAnswer] = useState('');
    const [feedback, setFeedback] = useState<any>(null);
    const [checking, setChecking] = useState(false);
    const [revealed, setRevealed] = useState(false);

    const handleCheck = async () => {
        if (!userAnswer.trim()) return;
        setChecking(true);
        const result = await evaluateAnswer(question.topic || "General", question.q, userAnswer);
        setFeedback(result);
        setChecking(false);

        // Save result
        dispatch(addAssessmentResult({
            id: Date.now().toString(),
            topic: question.topic || "General",
            score: result.isCorrect ? 100 : 50,
            weakPoints: result.weakPoints,
            strengths: result.strengths,
            timestamp: Date.now()
        }));
    };

    return (
        <View className="bg-gray-50 p-4 rounded-xl border border-gray-200">
            <Text className="font-semibold text-gray-800 mb-3">{question.q}</Text>

            {!feedback && !revealed ? (
                <View>
                    <TextInput
                        placeholder="Type your answer..."
                        value={userAnswer}
                        onChangeText={setUserAnswer}
                        className="bg-white p-3 rounded-lg border border-gray-300 mb-3 text-gray-800"
                        multiline
                    />
                    <View className="flex-row gap-2">
                        <TouchableOpacity
                            onPress={handleCheck}
                            disabled={checking}
                            className="bg-kp-green px-4 py-2 rounded-lg flex-1"
                        >
                            <Text className="text-white text-center font-semibold">{checking ? 'Checking...' : 'Check'}</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                            onPress={() => setRevealed(true)}
                            className="bg-gray-200 px-4 py-2 rounded-lg"
                        >
                            <Text className="text-gray-600 font-semibold">Peek</Text>
                        </TouchableOpacity>
                    </View>
                </View>
            ) : (
                <View>
                    {feedback && (
                        <View className={`p - 3 rounded - lg mb - 3 ${feedback.isCorrect ? 'bg-green-100' : 'bg-amber-100'} `}>
                            <Text className={`font - bold ${feedback.isCorrect ? 'text-green-800' : 'text-amber-800'} `}>
                                {feedback.isCorrect ? 'Correct!' : 'Almost there...'}
                            </Text>
                            <Text className="text-gray-700 mt-1">{feedback.feedback}</Text>
                        </View>
                    )}

                    {(revealed || feedback) && (
                        <View className="bg-white p-3 rounded-lg border border-gray-200 mt-2">
                            <Text className="text-gray-500 text-xs uppercase font-bold mb-1">Our Answer</Text>
                            <Text className="text-gray-700">{question.a}</Text>
                        </View>
                    )}
                </View>
            )}
        </View>
    );
}
