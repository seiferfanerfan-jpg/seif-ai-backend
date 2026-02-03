import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface MemoryItem {
  id: string;
  title: string;
  content: string;
  category: "personal" | "preferences" | "notes" | "task";
  createdAt: number;
}

export default function MemoryScreen() {
  const colors = useColors();
  const [memories, setMemories] = useState<MemoryItem[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<"personal" | "preferences" | "notes" | "task">("personal");
  const [newMemory, setNewMemory] = useState({
    title: "",
    content: "",
  });
  const [isLoading, setIsLoading] = useState(true);

  // تحميل الذاكرة المحفوظة
  useEffect(() => {
    loadMemories();
  }, []);

  const loadMemories = async () => {
    try {
      setIsLoading(true);
      const saved = await AsyncStorage.getItem("memories");
      if (saved) {
        setMemories(JSON.parse(saved));
      }
    } catch (error) {
      console.error("Error loading memories:", error);
    } finally {
      setIsLoading(false);
    }
  };

  const saveMemories = async (items: MemoryItem[]) => {
    try {
      await AsyncStorage.setItem("memories", JSON.stringify(items));
    } catch (error) {
      console.error("Error saving memories:", error);
    }
  };

  const handleAddMemory = async () => {
    if (!newMemory.title.trim() || !newMemory.content.trim()) {
      Alert.alert("خطأ", "الرجاء ملء جميع الحقول");
      return;
    }

    try {
      const newItem: MemoryItem = {
        id: Date.now().toString(),
        title: newMemory.title,
        content: newMemory.content,
        category: selectedCategory,
        createdAt: Date.now(),
      };

      const updatedMemories = [newItem, ...memories];
      setMemories(updatedMemories);
      await saveMemories(updatedMemories);
      setShowAddModal(false);
      setNewMemory({ title: "", content: "" });
      Alert.alert("نجح", "تم حفظ المعلومة بنجاح");
    } catch (error) {
      Alert.alert("خطأ", "فشل حفظ المعلومة");
    }
  };

  const handleDeleteMemory = (id: string) => {
    Alert.alert("تأكيد", "هل تريد حذف هذه المعلومة؟", [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: async () => {
          try {
            const updatedMemories = memories.filter(m => m.id !== id);
            setMemories(updatedMemories);
            await saveMemories(updatedMemories);
          } catch (error) {
            Alert.alert("خطأ", "فشل حذف المعلومة");
          }
        },
      },
    ]);
  };

  const categoryLabels = {
    personal: "شخصية",
    preferences: "تفضيلات",
    notes: "ملاحظات",
    task: "مهمة",
  };

  const categoryColors = {
    personal: colors.primary,
    preferences: "#10B981",
    notes: "#F59E0B",
    task: "#EF4444",
  };

  const renderMemoryItem = ({ item }: { item: MemoryItem }) => (
    <View className="px-4 py-2">
      <View className="bg-surface rounded-xl p-4 border border-border">
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-1">
            <View className="flex-row items-center gap-2 mb-2">
              <View
                className="px-3 py-1 rounded-full"
                style={{ backgroundColor: categoryColors[item.category as keyof typeof categoryColors] }}
              >
                <Text className="text-xs font-semibold text-white">
                  {categoryLabels[item.category as keyof typeof categoryLabels]}
                </Text>
              </View>
            </View>
            <Text className="text-base font-semibold text-foreground">
              {item.title}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDeleteMemory(item.id)}
            className="p-2 active:opacity-70"
          >
            <MaterialIcons name="delete" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>

        <Text className="text-sm text-muted leading-relaxed">
          {item.content}
        </Text>

        <Text className="text-xs text-muted mt-2">
          {new Date(item.createdAt).toLocaleDateString("ar-EG")}
        </Text>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      {/* Header */}
      <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
        <Text className="text-2xl font-bold text-foreground">الذاكرة الذكية</Text>
        <TouchableOpacity
          onPress={() => setShowAddModal(true)}
          className="p-2 bg-primary rounded-full active:opacity-70"
        >
          <MaterialIcons name="add" size={24} color="#0A0E27" />
        </TouchableOpacity>
      </View>

      {/* Memory List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : memories && memories.length > 0 ? (
        <FlatList
          data={memories}
          renderItem={renderMemoryItem}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingVertical: 12 }}
          scrollEnabled={true}
        />
      ) : (
        <View className="flex-1 items-center justify-center px-4">
          <MaterialIcons name="memory" size={64} color={colors.muted} />
          <Text className="text-lg font-semibold text-foreground mt-4">
            لا توجد معلومات محفوظة
          </Text>
          <Text className="text-sm text-muted text-center mt-2">
            احفظ معلومات عنك لتساعد سيف على فهمك بشكل أفضل
          </Text>
        </View>
      )}

      {/* Add Memory Modal */}
      <Modal
        visible={showAddModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowAddModal(false)}
      >
        <View className="flex-1 bg-black/50 justify-end">
          <View className="bg-background rounded-t-3xl p-6 max-h-4/5">
            {/* Header */}
            <View className="flex-row items-center justify-between mb-6">
              <Text className="text-xl font-bold text-foreground">
                إضافة معلومة جديدة
              </Text>
              <TouchableOpacity
                onPress={() => setShowAddModal(false)}
                className="p-2 active:opacity-70"
              >
                <MaterialIcons name="close" size={24} color={colors.foreground} />
              </TouchableOpacity>
            </View>

            <ScrollView>
              {/* Category Selection */}
              <Text className="text-sm font-semibold text-muted mb-2">
                النوع
              </Text>
              <View className="flex-row gap-2 mb-4">
                {(["personal", "preferences", "notes", "task"] as const).map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    onPress={() => setSelectedCategory(cat)}
                    className={`px-3 py-2 rounded-full border ${
                      selectedCategory === cat
                        ? "bg-primary border-primary"
                        : "bg-background border-border"
                    } active:opacity-70`}
                  >
                    <Text
                      className={`text-sm font-semibold ${
                        selectedCategory === cat
                          ? "text-foreground"
                          : "text-muted"
                      }`}
                    >
                      {categoryLabels[cat]}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              {/* Title Input */}
              <Text className="text-sm font-semibold text-muted mb-2">
                العنوان
              </Text>
              <TextInput
                value={newMemory.title}
                onChangeText={(text) =>
                  setNewMemory({ ...newMemory, title: text })
                }
                placeholder="أدخل عنوان المعلومة"
                placeholderTextColor={colors.muted}
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  color: colors.foreground,
                  marginBottom: 16,
                }}
                maxLength={255}
              />

              {/* Content Input */}
              <Text className="text-sm font-semibold text-muted mb-2">
                التفاصيل
              </Text>
              <TextInput
                value={newMemory.content}
                onChangeText={(text) =>
                  setNewMemory({ ...newMemory, content: text })
                }
                placeholder="أدخل تفاصيل المعلومة"
                placeholderTextColor={colors.muted}
                style={{
                  backgroundColor: colors.surface,
                  borderColor: colors.border,
                  borderWidth: 1,
                  borderRadius: 8,
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  color: colors.foreground,
                  marginBottom: 24,
                  minHeight: 120,
                  textAlignVertical: 'top',
                }}
                multiline
                numberOfLines={5}
                maxLength={5000}
              />

              {/* Action Buttons */}
              <View className="flex-row gap-3">
                <TouchableOpacity
                  onPress={() => setShowAddModal(false)}
                  className="flex-1 bg-surface border border-border rounded-lg py-3 active:opacity-70"
                >
                  <Text className="text-center font-semibold text-foreground">
                    إلغاء
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  onPress={handleAddMemory}
                  className="flex-1 bg-primary rounded-lg py-3 active:opacity-70"
                >
                  <Text className="text-center font-semibold text-background">
                    حفظ
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>
    </ScreenContainer>
  );
}
