'use client';

import React, { useState, useRef } from 'react';
import { ScrollView, View, TextInput, Pressable, Text, ActivityIndicator } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';

export default function ChatScreen() {
  const colors = useColors();
  const [messages, setMessages] = useState<Array<{ id: string; sender: 'user' | 'ai'; content: string; timestamp: string }>>([
    {
      id: '1',
      sender: 'ai',
      content: 'السلام عليكم ورحمة الله وبركاته! أنا سيف AI، مساعدك الذكي الشخصي. كيف يمكنني مساعدتك اليوم؟',
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    },
  ]);
  const [inputText, setInputText] = useState('');
  const scrollViewRef = useRef<ScrollView>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    // Add user message
    const userMsg = {
      id: Date.now().toString(),
      sender: 'user' as const,
      content: inputText,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };
    setMessages(prev => [...prev, userMsg]);
    const messageContent = inputText;
    setInputText('');
    setIsLoading(true);

    try {
      // استخدام الرابط الديناميكي - يتم الحصول عليه من البيئة أو استخدام الرابط الافتراضي
      const apiUrl = process.env.EXPO_PUBLIC_API_URL 
        ? `${process.env.EXPO_PUBLIC_API_URL}/api/chat`
        : 'https://3000-iedn8i3sdmq9kchknoeyv-35851712.sg1.manus.computer/api/chat';
      
      console.log('Sending message to:', apiUrl);
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          content: messageContent,
        }),
      });

      console.log('Response status:', response.status);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      // Add AI response
      const aiMsg = {
        id: Date.now().toString(),
        sender: 'ai' as const,
        content: data.content || 'معذرة، لم أستطع الرد على رسالتك.',
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMsg = {
        id: Date.now().toString(),
        sender: 'ai' as const,
        content: `معذرة، حدث خطأ في الاتصال: ${error instanceof Error ? error.message : 'خطأ غير معروف'}`,
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ScreenContainer className="flex-1 bg-background">
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={{ flexGrow: 1, padding: 16 }}
        onContentSizeChange={() => scrollViewRef.current?.scrollToEnd({ animated: true })}
      >
        <View className="gap-4">
          {messages.map((msg) => (
            <View
              key={msg.id}
              className={`flex-row ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
            >
              <View
                className={`max-w-xs rounded-2xl p-3 ${
                  msg.sender === 'user'
                    ? 'bg-primary'
                    : 'bg-surface border border-border'
                }`}
              >
                <Text
                  className={`text-base ${
                    msg.sender === 'user' ? 'text-background' : 'text-foreground'
                  }`}
                >
                  {msg.content}
                </Text>
                <Text
                  className={`text-xs mt-1 ${
                    msg.sender === 'user' ? 'text-background/70' : 'text-muted'
                  }`}
                >
                  {msg.timestamp}
                </Text>
              </View>
            </View>
          ))}
          {isLoading && (
            <View className="flex-row justify-start">
              <View className="bg-surface border border-border rounded-2xl p-3">
                <ActivityIndicator color={colors.primary} />
                <Text className="text-muted text-xs mt-2">يكتب...</Text>
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      {/* Input Area */}
      <View className="border-t border-border bg-background p-4 gap-3">
        <TextInput
          value={inputText}
          onChangeText={setInputText}
          placeholder="اكتب رسالتك..."
          placeholderTextColor={colors.muted}
          multiline
          maxLength={5000}
          style={{
            borderWidth: 1,
            borderColor: colors.border,
            borderRadius: 24,
            paddingHorizontal: 16,
            paddingVertical: 12,
            color: colors.foreground,
            backgroundColor: colors.surface,
            minHeight: 48,
            maxHeight: 120,
            textAlignVertical: 'center',
            fontFamily: 'System',
          }}
          editable={!isLoading}
        />
        <Pressable
          onPress={handleSendMessage}
          disabled={!inputText.trim() || isLoading}
          style={({ pressed }) => [
            {
              backgroundColor: !inputText.trim() || isLoading ? colors.border : colors.primary,
              opacity: pressed && (inputText.trim() && !isLoading) ? 0.8 : 1,
              paddingHorizontal: 16,
              paddingVertical: 12,
              borderRadius: 24,
              alignItems: 'center',
            },
          ]}
        >
          <Text className="text-background font-semibold">إرسال</Text>
        </Pressable>
      </View>
    </ScreenContainer>
  );
}
