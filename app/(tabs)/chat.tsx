import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  TextInput,
  FlatList,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { useState, useRef, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
  isLoading?: boolean;
}

export default function ChatScreen() {
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "السلام عليكم ورحمة الله وبركاته! أنا سيف AI، صديقك الذكي. كيف أساعدك اليوم؟",
      sender: "ai",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const scrollToBottom = () => {
    flatListRef.current?.scrollToEnd({ animated: true });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    // Simulate AI response (replace with actual API call)
    setTimeout(() => {
      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        text: `رد ذكي على: "${inputText.substring(0, 30)}..."`,
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiMessage]);
      setIsLoading(false);
    }, 1000);
  };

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
              isUser ? "text-foreground" : "text-foreground"
            }`}
          >
            {item.text}
          </Text>
          <Text
            className={`text-xs mt-1 ${
              isUser ? "text-foreground opacity-70" : "text-muted"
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
    <ScreenContainer className="flex-1 bg-background">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        className="flex-1"
        keyboardVerticalOffset={100}
      >
        <View className="flex-1 flex-col">
          {/* Header */}
          <View className="flex-row items-center justify-between px-4 py-3 border-b border-border bg-surface">
            <View className="flex-1">
              <Text className="text-lg font-bold text-foreground">
                سيف AI
              </Text>
              <Text className="text-xs text-muted">متصل الآن</Text>
            </View>
            <TouchableOpacity className="p-2 active:opacity-70">
              <MaterialIcons name="more-vert" size={24} color={colors.foreground} />
            </TouchableOpacity>
          </View>

          {/* Messages List */}
          <FlatList
            ref={flatListRef}
            data={messages}
            renderItem={renderMessage}
            keyExtractor={(item) => item.id}
            contentContainerStyle={{ paddingVertical: 12 }}
            onContentSizeChange={scrollToBottom}
            scrollEnabled={true}
          />

          {/* Loading Indicator */}
          {isLoading && (
            <View className="flex-row justify-start px-4 py-2">
              <View className="bg-surface rounded-2xl rounded-bl-none px-4 py-3 border border-border">
                <View className="flex-row gap-1">
                  <View className="w-2 h-2 rounded-full bg-muted animate-pulse" />
                  <View className="w-2 h-2 rounded-full bg-muted animate-pulse" />
                  <View className="w-2 h-2 rounded-full bg-muted animate-pulse" />
                </View>
              </View>
            </View>
          )}

          {/* Input Area */}
          <View className="flex-row items-end gap-2 px-4 py-3 bg-surface border-t border-border">
            <TouchableOpacity className="p-2 active:opacity-70">
              <MaterialIcons name="add" size={24} color={colors.primary} />
            </TouchableOpacity>

            <TextInput
              value={inputText}
              onChangeText={setInputText}
              placeholder="اكتب رسالتك..."
              placeholderTextColor={colors.muted}
              className="flex-1 bg-background border border-border rounded-2xl px-4 py-3 text-foreground"
              multiline
              maxLength={500}
              editable={!isLoading}
              textAlignVertical="center"
            />

            <TouchableOpacity
              onPress={handleSendMessage}
              disabled={!inputText.trim() || isLoading}
              className={`p-2 rounded-full ${
                inputText.trim() && !isLoading ? "bg-primary" : "bg-border"
              } active:opacity-70`}
            >
              <MaterialIcons
                name="send"
                size={20}
                color={inputText.trim() && !isLoading ? "#0A0E27" : colors.muted}
              />
            </TouchableOpacity>

            <TouchableOpacity className="p-2 active:opacity-70">
              <MaterialIcons name="mic" size={24} color={colors.primary} />
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}
