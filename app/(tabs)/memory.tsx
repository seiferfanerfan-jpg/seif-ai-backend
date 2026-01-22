import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  Alert,
  FlatList,
} from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface MemoryItem {
  id: string;
  category: "شخصية" | "تفضيلات" | "ملاحظات" | "مهمة";
  title: string;
  content: string;
  createdAt: Date;
}

export default function MemoryScreen() {
  const colors = useColors();
  const [memories, setMemories] = useState<MemoryItem[]>([
    {
      id: "1",
      category: "شخصية",
      title: "اسمي أحمد",
      content: "أنا طالب في الجامعة",
      createdAt: new Date(),
    },
    {
      id: "2",
      category: "تفضيلات",
      title: "أحب البرمجة",
      content: "أفضل استخدام React و TypeScript",
      createdAt: new Date(Date.now() - 86400000),
    },
  ]);

  const [showAddModal, setShowAddModal] = useState(false);
  const [newMemory, setNewMemory] = useState<{
    category: "شخصية" | "تفضيلات" | "ملاحظات" | "مهمة";
    title: string;
    content: string;
  }>({
    category: "شخصية",
    title: "",
    content: "",
  });

  const handleAddMemory = () => {
    if (!newMemory.title.trim() || !newMemory.content.trim()) {
      Alert.alert("خطأ", "الرجاء ملء جميع الحقول");
      return;
    }

    const memory: MemoryItem = {
      id: Date.now().toString(),
      category: newMemory.category,
      title: newMemory.title,
      content: newMemory.content,
      createdAt: new Date(),
    };

    setMemories([memory, ...memories]);
    setNewMemory({ category: "شخصية", title: "", content: "" });
    setShowAddModal(false);
    Alert.alert("نجح", "تم حفظ المعلومة بنجاح");
  };

  const handleDeleteMemory = (id: string) => {
    Alert.alert("حذف", "هل أنت متأكد من حذف هذه المعلومة؟", [
      { text: "إلغاء", onPress: () => {} },
      {
        text: "حذف",
        onPress: () => {
          setMemories(memories.filter((m) => m.id !== id));
        },
      },
    ]);
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "شخصية":
        return "#FF6B6B";
      case "تفضيلات":
        return "#4ECDC4";
      case "ملاحظات":
        return "#FFE66D";
      case "مهمة":
        return "#95E1D3";
      default:
        return colors.primary;
    }
  };

  const renderMemoryItem = ({ item }: { item: MemoryItem }) => (
    <View className="px-4 py-2">
      <View className="bg-surface rounded-xl p-4 border border-border">
        <View className="flex-row items-start justify-between mb-2">
          <View className="flex-row items-center gap-2 flex-1">
            <View
              className="w-3 h-3 rounded-full"
              style={{ backgroundColor: getCategoryColor(item.category) }}
            />
            <Text className="text-sm font-semibold text-muted">
              {item.category}
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => handleDeleteMemory(item.id)}
            className="p-1 active:opacity-70"
          >
            <MaterialIcons name="close" size={20} color={colors.error} />
          </TouchableOpacity>
        </View>

        <Text className="text-base font-semibold text-foreground mb-1">
          {item.title}
        </Text>
        <Text className="text-sm text-muted leading-relaxed">
          {item.content}
        </Text>

        <Text className="text-xs text-muted mt-2 opacity-70">
          {item.createdAt.toLocaleDateString("ar-EG")}
        </Text>
      </View>
    </View>
  );

  return (
    <ScreenContainer className="bg-background">
      <View className="flex-1 flex-col">
        {/* Header */}
        <View className="flex-row items-center justify-between px-4 py-4 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">الذاكرة الذكية</Text>
          <TouchableOpacity
            onPress={() => setShowAddModal(true)}
            className="bg-primary rounded-full p-3 active:opacity-80"
          >
            <MaterialIcons name="add" size={24} color="#0A0E27" />
          </TouchableOpacity>
        </View>

        {/* Memory List */}
        {memories.length > 0 ? (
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
              ابدأ بحفظ المعلومات الشخصية لتحسين تجربتك مع سيف
            </Text>
          </View>
        )}

        {/* Add Memory Modal */}
        {showAddModal && (
          <View className="absolute inset-0 bg-black/50 flex-1 items-end">
            <View className="bg-surface w-full rounded-t-3xl p-6 border-t border-border">
              <View className="flex-row items-center justify-between mb-4">
                <Text className="text-xl font-bold text-foreground">
                  إضافة معلومة جديدة
                </Text>
                <TouchableOpacity
                  onPress={() => setShowAddModal(false)}
                  className="p-1 active:opacity-70"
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
                  {(["شخصية", "تفضيلات", "ملاحظات", "مهمة"] as const).map((cat) => (
                      <TouchableOpacity
                        key={cat}
                        onPress={() =>
                          setNewMemory({ ...newMemory, category: cat })
                        }
                        className={`px-3 py-2 rounded-full border ${
                          newMemory.category === cat
                            ? "bg-primary border-primary"
                            : "bg-background border-border"
                        }`}
                      >
                        <Text
                          className={`text-xs font-semibold ${
                            newMemory.category === cat
                              ? "text-background"
                              : "text-foreground"
                          }`}
                        >
                          {cat}
                        </Text>
                      </TouchableOpacity>
                    )
                  )}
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
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground mb-4"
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
                  className="bg-background border border-border rounded-lg px-4 py-3 text-foreground mb-4"
                  multiline
                  numberOfLines={4}
                  textAlignVertical="top"
                />

                {/* Action Buttons */}
                <View className="flex-row gap-3 mt-4">
                  <TouchableOpacity
                    onPress={() => setShowAddModal(false)}
                    className="flex-1 bg-border rounded-lg p-3 items-center active:opacity-70"
                  >
                    <Text className="text-foreground font-semibold">إلغاء</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={handleAddMemory}
                    className="flex-1 bg-primary rounded-lg p-3 items-center active:opacity-80"
                  >
                    <Text className="text-background font-semibold">حفظ</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        )}
      </View>
    </ScreenContainer>
  );
}
