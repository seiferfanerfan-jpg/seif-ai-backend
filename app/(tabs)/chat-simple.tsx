import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useState, useRef, useEffect } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { islamicSystemPrompt } from "@/lib/islamic-prompt";

interface Message {
  id: string;
  text: string;
  sender: "user" | "ai";
  timestamp: Date;
}

export default function ChatScreen() {
  const colors = useColors();
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      text: "السلام عليكم! أنا سيف AI، مساعدك الذكي الشخصي. كيف يمكنني مساعدتك اليوم؟",
      sender: "ai",
      timestamp: new Date(),
    },
  ]);
  const [inputText, setInputText] = useState("");
  const [inputHeight, setInputHeight] = useState(40);
  const [isLoading, setIsLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);

  const handleSendMessage = async () => {
    if (!inputText.trim() || isLoading) return;

    const userMessage = inputText.trim();
    setInputText("");
    setInputHeight(40);
    setIsLoading(true);

    // Add user message
    const newUserMessage: Message = {
      id: Date.now().toString(),
      text: userMessage,
      sender: "user",
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, newUserMessage]);

    try {
      // Call LLM API to get AI response
      const response = await fetch("http://127.0.0.1:3000/trpc/messages.send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          json: {
            conversationId: 1,
            content: userMessage,
            useSearch: false,
            systemPrompt: islamicSystemPrompt,
          },
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to get response");
      }

      const data = await response.json();
      const aiText = data.result?.data?.aiMessage?.content || "عذراً، لم أتمكن من الرد على رسالتك.";
      
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: aiText,
        sender: "ai",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, aiResponse]);
      flatListRef.current?.scrollToEnd({ animated: true });
    } catch (error) {
      console.error("Error:", error);
      // Fallback to simple response if API fails
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        text: "عذراً، حدث خطأ في الاتصال. يرجى محاولة لاحقاً.",
        sender: "ai",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
      flatListRef.current?.scrollToEnd({ animated: true });
    } finally {
      setIsLoading(false);
    }
  };

  const renderMessage = ({ item }: { item: Message }) => (
    <View
      className={`flex-row mb-3 ${item.sender === "user" ? "justify-end" : "justify-start"}`}
    >
      <View
        className={`max-w-xs rounded-lg px-4 py-2 ${
          item.sender === "user"
            ? "bg-primary"
            : "bg-surface border border-border"
        }`}
      >
        <Text
          className={`text-base ${
            item.sender === "user" ? "text-background" : "text-foreground"
          }`}
        >
          {item.text}
        </Text>
        <Text
          className={`text-xs mt-1 ${
            item.sender === "user" ? "text-background opacity-70" : "text-muted"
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

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      className="flex-1"
    >
      <ScreenContainer className="flex-1 justify-between p-0">
        {/* Messages List */}
        <FlatList
          ref={flatListRef}
          data={messages}
          renderItem={renderMessage}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ padding: 16, flexGrow: 1 }}
          onContentSizeChange={() =>
            flatListRef.current?.scrollToEnd({ animated: true })
          }
        />

        {/* Input Area */}
        <View className="border-t border-border p-4 bg-background">
          <View className="flex-row items-flex-end gap-2">
            <TextInput
              value={inputText}
              onChangeText={setInputText}
              onContentSizeChange={(e) => {
                const height = Math.min(
                  Math.max(e.nativeEvent.contentSize.height, 40),
                  120
                );
                setInputHeight(height);
              }}
              placeholder="اكتب رسالتك..."
              placeholderTextColor={colors.muted}
              className="flex-1 rounded-full px-4 py-2 bg-surface text-foreground border border-border"
              style={{ height: inputHeight, maxHeight: 120 }}
              multiline
              editable={!isLoading}
            />
            <TouchableOpacity
              onPress={handleSendMessage}
              disabled={isLoading || !inputText.trim()}
              className={`p-2 rounded-full ${
                isLoading || !inputText.trim()
                  ? "bg-muted opacity-50"
                  : "bg-primary"
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.background} size={24} />
              ) : (
                <MaterialIcons name="send" size={24} color={colors.background} />
              )}
            </TouchableOpacity>
          </View>
        </View>
      </ScreenContainer>
    </KeyboardAvoidingView>
  );
}
