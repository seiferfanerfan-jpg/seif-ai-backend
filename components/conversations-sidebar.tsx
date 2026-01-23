import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useState, useMemo } from "react";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface Conversation {
  id: number;
  title: string;
  description: string | null;
  updatedAt: Date;
}

interface ConversationsSidebarProps {
  conversations: Conversation[];
  currentConversationId: number | null;
  onSelectConversation: (id: number) => void;
  onNewConversation: () => void;
  onDeleteConversation: (id: number) => void;
  isLoading?: boolean;
}

export function ConversationsSidebar({
  conversations,
  currentConversationId,
  onSelectConversation,
  onNewConversation,
  onDeleteConversation,
  isLoading = false,
}: ConversationsSidebarProps) {
  const colors = useColors();
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedId, setExpandedId] = useState<number | null>(null);

  // Filter conversations based on search query
  const filteredConversations = useMemo(() => {
    if (!searchQuery.trim()) return conversations;

    return conversations.filter((conv) =>
      conv.title.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [conversations, searchQuery]);

  // Group conversations by date
  const groupedConversations = useMemo(() => {
    const groups: Record<string, Conversation[]> = {
      today: [],
      yesterday: [],
      thisWeek: [],
      older: [],
    };

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekAgo = new Date(today);
    weekAgo.setDate(weekAgo.getDate() - 7);

    conversations.forEach((conv) => {
      const convDate = new Date(conv.updatedAt);
      const convDateOnly = new Date(
        convDate.getFullYear(),
        convDate.getMonth(),
        convDate.getDate()
      );

      if (convDateOnly.getTime() === today.getTime()) {
        groups.today.push(conv);
      } else if (convDateOnly.getTime() === yesterday.getTime()) {
        groups.yesterday.push(conv);
      } else if (convDateOnly.getTime() >= weekAgo.getTime()) {
        groups.thisWeek.push(conv);
      } else {
        groups.older.push(conv);
      }
    });

    return groups;
  }, [conversations]);

  const handleDeleteConversation = (id: number, title: string) => {
    Alert.alert("حذف المحادثة", `هل تريد حذف "${title}"؟`, [
      { text: "إلغاء", style: "cancel" },
      {
        text: "حذف",
        style: "destructive",
        onPress: () => onDeleteConversation(id),
      },
    ]);
  };

  const renderConversationItem = (conv: Conversation) => {
    const isSelected = conv.id === currentConversationId;
    const isExpanded = expandedId === conv.id;

    return (
      <View key={conv.id} className="mb-1">
        <TouchableOpacity
          onPress={() => onSelectConversation(conv.id)}
          onLongPress={() => setExpandedId(isExpanded ? null : conv.id)}
          className={`flex-row items-center px-3 py-2 rounded-lg mx-2 ${
            isSelected ? "bg-primary" : "bg-surface"
          } active:opacity-70`}
        >
          <MaterialIcons
            name="chat"
            size={16}
            color={isSelected ? "#0A0E27" : colors.primary}
            style={{ marginRight: 8 }}
          />
          <Text
            numberOfLines={1}
            className={`flex-1 text-sm font-medium ${
              isSelected ? "text-foreground" : "text-foreground"
            }`}
          >
            {conv.title || "محادثة بدون عنوان"}
          </Text>

          {isExpanded && (
            <TouchableOpacity
              onPress={() => handleDeleteConversation(conv.id, conv.title)}
              className="p-1 active:opacity-70"
            >
              <MaterialIcons name="delete" size={16} color={colors.error} />
            </TouchableOpacity>
          )}
        </TouchableOpacity>

        {isExpanded && (
          <Text className="text-xs text-muted px-5 py-1">
            {new Date(conv.updatedAt).toLocaleDateString("ar-EG", {
              month: "short",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        )}
      </View>
    );
  };

  const renderGroupSection = (
    title: string,
    convs: Conversation[]
  ) => {
    if (convs.length === 0) return null;

    return (
      <View key={title} className="mb-3">
        <Text className="text-xs font-semibold text-muted px-4 py-2 uppercase">
          {title}
        </Text>
        {convs.map((conv) => renderConversationItem(conv))}
      </View>
    );
  };

  const renderContent = () => {
    if (searchQuery.length > 0) {
      // Show filtered results without grouping
      return (
        <FlatList
          data={filteredConversations}
          renderItem={({ item }) => renderConversationItem(item)}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingVertical: 8 }}
          scrollEnabled={true}
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center px-4 py-8">
              <MaterialIcons name="chat-bubble-outline" size={48} color={colors.muted} />
              <Text className="text-sm text-muted text-center mt-2">
                لم يتم العثور على محادثات
              </Text>
            </View>
          }
        />
      );
    }

    // Show grouped conversations
    return (
      <FlatList
        data={[
          { title: "اليوم", convs: groupedConversations.today },
          { title: "أمس", convs: groupedConversations.yesterday },
          { title: "هذا الأسبوع", convs: groupedConversations.thisWeek },
          { title: "أقدم", convs: groupedConversations.older },
        ]}
        renderItem={({ item }) => renderGroupSection(item.title, item.convs)}
        keyExtractor={(item) => item.title}
        contentContainerStyle={{ paddingVertical: 8 }}
        scrollEnabled={true}
        ListEmptyComponent={
          <View className="flex-1 items-center justify-center px-4 py-8">
            <MaterialIcons name="chat-bubble-outline" size={48} color={colors.muted} />
            <Text className="text-sm text-muted text-center mt-2">
              لا توجد محادثات سابقة
            </Text>
          </View>
        }
      />
    );
  };

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="px-3 py-3 border-b border-border">
        <TouchableOpacity
          onPress={onNewConversation}
          className="flex-row items-center gap-2 bg-primary rounded-lg px-3 py-2 active:opacity-70"
        >
          <MaterialIcons name="add" size={20} color="#0A0E27" />
          <Text className="flex-1 font-semibold text-foreground text-center">
            محادثة جديدة
          </Text>
        </TouchableOpacity>
      </View>

      {/* Search */}
      <View className="px-3 py-2">
        <View className="flex-row items-center bg-surface border border-border rounded-lg px-3">
          <MaterialIcons name="search" size={18} color={colors.muted} />
          <TextInput
            value={searchQuery}
            onChangeText={setSearchQuery}
            placeholder="ابحث عن محادثة..."
            placeholderTextColor={colors.muted}
            className="flex-1 py-2 px-2 text-foreground text-sm"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => setSearchQuery("")}>
              <MaterialIcons name="close" size={18} color={colors.muted} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* Conversations List */}
      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={colors.primary} />
        </View>
      ) : (
        renderContent()
      )}
    </View>
  );
}
