import { View, Text, ScrollView, SafeAreaView } from 'react-native';
import { StatusBar } from 'expo-status-bar';

export default function PatternsScreen() {
    return (
        <SafeAreaView className="flex-1 bg-kp-neutral">
            <StatusBar style="dark" />
            <ScrollView contentContainerClassName="p-6">
                <Text className="text-3xl font-bold text-gray-800 mb-6">Patterns</Text>

                <View className="bg-white p-6 rounded-2xl shadow-sm mb-6">
                    <Text className="text-gray-500 font-medium mb-4 uppercase text-xs">Energy & Focus</Text>
                    <View className="flex-row flex-wrap gap-2">
                        {/* Mock Heatmap */}
                        {Array.from({ length: 28 }).map((_, i) => (
                            <View
                                key={i}
                                className={`w-8 h-8 rounded-md ${Math.random() > 0.5 ? 'bg-kp-green' : 'bg-gray-100'
                                    } opacity-${Math.floor(Math.random() * 100)}`}
                            />
                        ))}
                    </View>
                    <Text className="text-gray-600 mt-4 text-sm">
                        You tend to explore more on high-energy days.
                    </Text>
                </View>

                <View className="bg-white p-6 rounded-2xl shadow-sm">
                    <Text className="text-gray-500 font-medium mb-4 uppercase text-xs">Insights</Text>
                    <Text className="text-lg text-gray-700">
                        You consolidate best on steady-energy evenings.
                    </Text>
                </View>

            </ScrollView>
        </SafeAreaView>
    );
}
