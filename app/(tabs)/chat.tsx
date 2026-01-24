import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  Keyboard,
} from "react-native";
import { useState, useRef, useEffect, useCallback } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import { trpc } from "@/lib/trpc";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { ConversationsSidebar } from "@/components/conversations-sidebar";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

export default function ChatScreen() {
  const colors = useColors();
  const { isAuthenticated } = useAuth();
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState("");
  const [inputHeight, setInputHeight] = useState(40);
  const [isLoading, setIsLoading] = useState(false);
  const [currentConversationId, setCurrentConversationId] = useState<number | null>(null);
  const [useWebSearch, setUseWebSearch] = useState(false);
  const [showSidebar, setShowSidebar] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const textInputRef = useRef<TextInput>(null);

  // tRPC queries
  const conversationsQuery = trpc.conversations.list.useQuery(undefined, {
    enabled: isAuthenticated,
    retry: 1,
    staleTime: 30000,
  });

  const messagesQuery = trpc.messages.list.useQuery(
    { conversationId: currentConversationId || 0 },
    { 
      enabled: isAuthenticated && currentConversationId !== null,
      retry: 1,
      staleTime: 10000,
    }
  );

  const sendMessageMutation = trpc.messages.send.useMutation({
    onSuccess: () => {
      messagesQuery.refetch();
    },
    onError: (error: any) => {
      const errorMessage = error?.message || "فشل إرسال الرسالة";
      Alert.alert("خطأ", errorMessage);
    },
  });

  const createConversationMutation = trpc.conversations.create.useMutation({
    onSuccess: (id) => {
      setCurrentConversationId(id);
      conversationsQuery.refetch();
    },
    onError: (error: any) => {
      Alert.alert("خطأ", "فشل إنشاء محادثة جديدة");
    },
  });

  // Initialize conversation
  useEffect(() => {
    if (
      conversationsQuery.data &&
      conversationsQuery.data.length > 0 &&
      !currentConversationId
    ) {
      setCurrentConversationId(conversationsQuery.data[0].id);
    } else if (
      conversationsQuery.data &&
      conversationsQuery.data.length === 0 &&
      isAuthenticated &&
      !currentConversationId
    ) {
      // Create first conversation if none exist
      createConversationMutation.mutate({
        title: "محادثة جديدة",
        description: undefined,
      });
    }
  }, [conversationsQuery.data, isAuthenticated, currentConversationId]);

  // Update messages
  useEffect(() => {
    if (messagesQuery.data) {
      const formattedMessages = messagesQuery.data.map((msg) => ({
        id: msg.id.toString(),
        text: msg.content,
        sender: msg.sender as "user" | "ai",
        timestamp: new Date(msg.createdAt),
      }));
      setMessages(formattedMessages);
      scrollToBottom();
    }
  }, [messagesQuery.data]);

  const scrollToBottom = useCallback(() => {
    setTimeout(() => {
      flatListRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, []);

  const handleContentSizeChange = (contentWidth: number, contentHeight: number) => {
    const maxHeight = 40 * 5;
    const newHeight = Math.min(Math.max(contentHeight, 40), maxHeight);
    setInputHeight(newHeight);
  };

  const handleNewConversation = async () => {
    try {
      await createConversationMutation.mutateAsync({
        title: "محادثة جديدة",
        description: undefined,
      });
      setMessages([]);
      setInputText("");
      setInputHeight(40);
    } catch (error) {
      Alert.alert("خطأ", "فشل إنشاء محادثة جديدة");
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim() || !currentConversationId || isLoading) return;

    const userMessage = inputText.trim();
    setInputText("");
    setInputHeight(40);
    setIsLoading(true);
    Keyboard.dismiss();

    try {
      await sendMessageMutation.mutateAsync({
        conversationId: currentConversationId,
        content: userMessage,
        useWebSearch,
      });
      setUseWebSearch(false);
    } catch (error: any) {
      const errorMessage = error?.message || "فشل إرسال الرسالة";
      let displayMessage = "فشل إرسال الرسالة";

      if (errorMessage.includes("timeout") || errorMessage.includes("Timeout")) {
        displayMessage = "انتهت مهلة الانتظار. تأكد من اتصالك بالإنترنت وحاول مرة أخرى";
      } else if (
        errorMessage.includes("network") ||
        errorMessage.includes("Network")
      ) {
        displayMessage = "خطأ في الاتصال. تحقق من اتصالك بالإنترنت";
      } else if (
        errorMessage.includes("401") ||
        errorMessage.includes("403")
      ) {
        displayMessage = "انتهت جلستك. يرجى تسجيل الدخول مرة أخرى";
      }

      Alert.alert("خطأ", displayMessage);
      setInputText(userMessage);
    } finally {
      setIsLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <ScreenContainer className="items-center justify-center">
        <ActivityIndicator size="large" color={colors.primary} />
      </ScreenContainer>
    );
  }

  const renderMessage = ({ item }: { item: Message }) => {
    const isUser = item.sender === "user";

    return (
      <View
        className={`flex-row ${isUser ? "justify-end" : "justify-start"} px-4 py-2`}
        key={item.id}
      >
        <View
          className={`max-w-xs rounded-2xl px-4 py-3 ${
            isUser
              ? "bg-primary rounded-br-none"
              : "bg-surface rounded-bl-none border border-border"
          }`}
        >
          <Text
            className={`text-base leading-relaxed ${
              isUser ? "text-background" : "text-foreground"
            }`}
          >
            {item.text}
          </Text>
          <Text
            className={`text-xs mt-1 ${
              isUser ? "text-background opacity-70" : "text-muted"
            }`}
          >
            {item.timestamp.toLocaleTimeString("ar-EG", {
              hour: "2-digit",
              minute: "2-digit",
            })}
          </Text>
        </View>
      </View>
    );
  };

  return (
    <View className="flex-1 flex-row bg-background">
      {/* Sidebar */}
      {showSidebar && (
        <View className="w-64 border-r border-border">
          <ConversationsSidebar
            conversations={conversationsQuery.data || []}
            currentConversationId={currentConversationId}
            onSelectConversation={(id) => {
              setCurrentConversationId(id);
              setShowSidebar(false);
            }}
            onNewConversation={handleNewConversation}
            onDeleteConversation={(id) => {
              if (currentConversationId === id) {
                setCurrentConversationId(null);
              }
            }}
            isLoading={conversationsQuery.isLoading}
          />
        </View>
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        <View className="flex-1 flex-col bg-background">
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-border bg-surface">
            <TouchableOpacity
              onPress={() => setShowSidebar(!showSidebar)}
              className="p-2 active:opacity-70"
            >
              <MaterialIcons name="menu" size={24} color={colors.primary} />
            </TouchableOpacity>
            <View className="flex-1">
              <Text className="text-lg font-bold text-foreground">
                سيف AI
              </Text>
              <Text className="text-xs text-muted">متصل الآن</Text>
            </View>
            <TouchableOpacity
              onPress={handleNewConversation}
              className="p-2 active:opacity-70"
            >
              <MaterialIcons name="add" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>

          {/* Messages List */}
          {messages.length > 0 ? (
            <FlatList
              ref={flatListRef}
              data={messages}
              renderItem={renderMessage}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ paddingVertical: 12 }}
              scrollEnabled={true}
              onEndReachedThreshold={0.1}
            />
          ) : (
            <View className="flex-1 items-center justify-center px-4">
              <MaterialIcons name="chat" size={64} color={colors.muted} />
              <Text className="text-lg font-semibold text-foreground mt-4">
                ابدأ محادثة جديدة
              </Text>
              <Text className="text-sm text-muted text-center mt-2">
                تحدث مع سيف AI عن أي شيء يخطر ببالك
              </Text>
            </View>
          )}

          {/* Loading Indicator - Typing */}
          {isLoading && (
            <View className="flex-row justify-start px-4 py-2">
              <View className="bg-surface rounded-2xl rounded-bl-none px-4 py-3 border border-border flex-row items-center gap-1">
                <Text className="text-muted text-sm">سيف يكتب</Text>
                <View className="flex-row gap-1">
                  <View className="w-2 h-2 rounded-full bg-primary opacity-100" />
                  <View className="w-2 h-2 rounded-full bg-primary opacity-60" />
                  <View className="w-2 h-2 rounded-full bg-primary opacity-30" />
                </View>
              </View>
            </View>
          )}

          {/* Input Area */}
          <View className="bg-surface border-t border-border px-3 py-2">
            <View className="flex-row items-end gap-2">
              {/* Search Button */}
              <TouchableOpacity
                onPress={() => setUseWebSearch(!useWebSearch)}
                className={`p-2 rounded-lg active:opacity-70 ${
                  useWebSearch ? "bg-primary" : "bg-background border border-border"
                }`}
              >
                <MaterialIcons
                  name="search"
                  size={20}
                  color={useWebSearch ? colors.background : colors.primary}
                />
              </TouchableOpacity>

              {/* Text Input */}
              <View className="flex-1 bg-background border border-border rounded-2xl">
                <TextInput
                  ref={textInputRef}
                  value={inputText}
                  onChangeText={setInputText}
                  onContentSizeChange={(e) =>
                    handleContentSizeChange(
                      e.nativeEvent.contentSize.width,
                      e.nativeEvent.contentSize.height
                    )
                  }
                  placeholder="اكتب رسالتك..."
                  placeholderTextColor={colors.muted}
                  className="px-4 py-3 text-foreground text-sm"
                  multiline
                  maxLength={500}
                  editable={!isLoading}
                  scrollEnabled={false}
                  style={{
                    height: inputHeight,
                    maxHeight: 40 * 5,
                    textAlignVertical: "center",
                  }}
                />
              </View>

              {/* Send Button */}
              <TouchableOpacity
                onPress={handleSendMessage}
                disabled={!inputText.trim() || isLoading}
                className={`p-2 rounded-lg active:opacity-70 ${
                  inputText.trim() && !isLoading
                    ? "bg-primary"
                    : "bg-muted opacity-50"
                }`}
              >
                {isLoading ? (
                  <ActivityIndicator size={20} color={colors.background} />
                ) : (
                  <MaterialIcons name="send" size={20} color={colors.background} />
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}
