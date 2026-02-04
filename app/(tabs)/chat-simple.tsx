'use client';

import React, { useState, useRef, useEffect } from 'react';
import { ScrollView, View, TextInput, Pressable, Text, ActivityIndicator, FlatList, Share } from 'react-native';
import { ScreenContainer } from '@/components/screen-container';
import { useColors } from '@/hooks/use-colors';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface Message {
  id: string;
  sender: 'user' | 'ai';
  content: string;
  timestamp: string;
}

interface Conversation {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  lastMessageAt: number;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  createdAt: number;
  read: boolean;
}

export default function ChatScreen() {
  const colors = useColors();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [currentConversationId, setCurrentConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([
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
  const [showSidebar, setShowSidebar] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState<any[]>([]);

  useEffect(() => {
    loadConversations();
  }, []);

  const loadConversations = async () => {
    try {
      const saved = await AsyncStorage.getItem('conversations');
      if (saved) {
        const convs = JSON.parse(saved) as Conversation[];
        setConversations(convs);
        if (convs.length > 0 && !currentConversationId) {
          setCurrentConversationId(convs[0].id);
          setMessages(convs[0].messages);
        }
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    }
  };

  const saveConversations = async (convs: Conversation[]) => {
    try {
      await AsyncStorage.setItem('conversations', JSON.stringify(convs));
    } catch (error) {
      console.error('Error saving conversations:', error);
    }
  };

  const generateConversationTitle = async (firstMessage: string): Promise<string> => {
    try {
      if (firstMessage.length <= 30) {
        return firstMessage;
      }
      return firstMessage.substring(0, 30) + '...';
    } catch {
      return 'محادثة جديدة';
    }
  };

  const createNewConversation = async () => {
    const newConvId = Date.now().toString();
    const newConv: Conversation = {
      id: newConvId,
      title: 'محادثة جديدة',
      messages: [
        {
          id: '1',
          sender: 'ai',
          content: 'السلام عليكم ورحمة الله وبركاته! أنا سيف AI، مساعدك الذكي الشخصي. كيف يمكنني مساعدتك اليوم؟',
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        },
      ],
      createdAt: Date.now(),
      lastMessageAt: Date.now(),
    };
    
    const updatedConvs = [newConv, ...conversations];
    setConversations(updatedConvs);
    setCurrentConversationId(newConvId);
    setMessages(newConv.messages);
    await saveConversations(updatedConvs);
    setShowSidebar(false);
  };

  const switchConversation = (convId: string) => {
    const conv = conversations.find(c => c.id === convId);
    if (conv) {
      setCurrentConversationId(convId);
      setMessages(conv.messages);
      setShowSidebar(false);
    }
  };

  const deleteConversation = async (convId: string) => {
    const updatedConvs = conversations.filter(c => c.id !== convId);
    setConversations(updatedConvs);
    await saveConversations(updatedConvs);
    
    if (currentConversationId === convId) {
      if (updatedConvs.length > 0) {
        switchConversation(updatedConvs[0].id);
      } else {
        await createNewConversation();
      }
    }
  };

  const performWebSearch = async (query: string) => {
    try {
      const searchUrl = process.env.EXPO_PUBLIC_API_URL 
        ? `${process.env.EXPO_PUBLIC_API_URL}/api/web-search`
        : 'https://3000-iedn8i3sdmq9kchknoeyv-35851712.sg1.manus.computer/api/web-search';
      
      const response = await fetch(searchUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query }),
      });

      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results);
        setShowSearchResults(true);
        
        // إضافة رسالة البحث
        const searchMsg: Message = {
          id: Date.now().toString(),
          sender: 'ai',
          content: `تم البحث عن: "${query}"\n\n${data.results.map((r: any) => `📌 ${r.title}\n${r.snippet}`).join('\n\n')}`,
          timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
        };
        setMessages(prev => [...prev, searchMsg]);
      }
    } catch (error) {
      console.error('Search error:', error);
    }
  };

  const exportMemory = async (format: 'text' | 'json') => {
    try {
      const savedMemories = await AsyncStorage.getItem('memories');
      const memories = savedMemories ? JSON.parse(savedMemories) : [];

      const exportUrl = process.env.EXPO_PUBLIC_API_URL 
        ? `${process.env.EXPO_PUBLIC_API_URL}/api/export-memory`
        : 'https://3000-iedn8i3sdmq9kchknoeyv-35851712.sg1.manus.computer/api/export-memory';
      
      const response = await fetch(exportUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ memories, format }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // مشاركة الملف
        await Share.share({
          message: data.content,
          title: 'تصدير الذاكرة الذكية',
        });

        // إضافة إشعار
        const notification: Notification = {
          id: Date.now().toString(),
          title: 'تم التصدير بنجاح',
          message: `تم تصدير الذاكرة بصيغة ${format === 'text' ? 'نصية' : 'JSON'}`,
          type: 'success',
          createdAt: Date.now(),
          read: false,
        };
        setNotifications(prev => [notification, ...prev]);
      }
    } catch (error) {
      console.error('Export error:', error);
    }
  };

  const extractAndSaveInfo = async (userMessage: string) => {
    try {
      const extractUrl = process.env.EXPO_PUBLIC_API_URL 
        ? `${process.env.EXPO_PUBLIC_API_URL}/api/extract-info`
        : 'https://3000-iedn8i3sdmq9kchknoeyv-35851712.sg1.manus.computer/api/extract-info';
      
      const extractResponse = await fetch(extractUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userMessage }),
      });
      
      if (extractResponse.ok) {
        const extractedData = await extractResponse.json();
        if (extractedData.data?.extractedInfo && extractedData.data.extractedInfo.length > 0) {
          const memories = extractedData.data.extractedInfo;
          const savedMemories = await AsyncStorage.getItem('memories');
          const existingMemories = savedMemories ? JSON.parse(savedMemories) : [];
          
          for (const info of memories) {
            const newMemory = {
              id: Date.now().toString() + Math.random(),
              title: info.title,
              content: info.content,
              category: info.category || 'personal',
              createdAt: Date.now(),
            };
            existingMemories.unshift(newMemory);
          }
          
          await AsyncStorage.setItem('memories', JSON.stringify(existingMemories));
        }
      }
    } catch (error) {
      console.error('Error extracting info:', error);
    }
  };

  const handleSendMessage = async () => {
    if (!inputText.trim()) return;

    if (!currentConversationId) {
      await createNewConversation();
    }

    const userMsg: Message = {
      id: Date.now().toString(),
      sender: 'user',
      content: inputText,
      timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    };
    
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    const messageContent = inputText;
    setInputText('');
    setIsLoading(true);

    try {
      const apiUrl = process.env.EXPO_PUBLIC_API_URL 
        ? `${process.env.EXPO_PUBLIC_API_URL}/api/chat`
        : 'https://3000-iedn8i3sdmq9kchknoeyv-35851712.sg1.manus.computer/api/chat';
      
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: messageContent }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      
      const aiMsg: Message = {
        id: Date.now().toString(),
        sender: 'ai',
        content: data.content || 'معذرة، لم أستطع الرد على رسالتك.',
        timestamp: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
      };
      
      const updatedMessages = [...newMessages, aiMsg];
      setMessages(updatedMessages);

      const updatedConvs = await Promise.all(conversations.map(async (conv) => {
        if (conv.id === currentConversationId) {
          const title = conv.messages.length === 1 
            ? await generateConversationTitle(messageContent)
            : conv.title;
          
          return {
            ...conv,
            messages: updatedMessages,
            title,
            lastMessageAt: Date.now(),
          };
        }
        return conv;
      }));
      
      setConversations(updatedConvs);
      await saveConversations(updatedConvs);

      extractAndSaveInfo(messageContent);
    } catch (error) {
      console.error('Chat error:', error);
      const errorMsg: Message = {
        id: Date.now().toString(),
        sender: 'ai',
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
      <View className="flex-1 flex-row">
        {showSidebar && (
          <View className="w-64 bg-surface border-r border-border">
            <View className="p-4 border-b border-border">
              <Pressable
                onPress={createNewConversation}
                className="bg-primary rounded-lg p-3 items-center"
              >
                <Text className="text-background font-semibold">محادثة جديدة</Text>
              </Pressable>
            </View>
            
            <FlatList
              data={conversations}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <Pressable
                  onPress={() => switchConversation(item.id)}
                  className={`p-3 border-b border-border ${
                    currentConversationId === item.id ? 'bg-primary/20' : ''
                  }`}
                >
                  <Text className="text-foreground font-semibold text-sm" numberOfLines={1}>
                    {item.title}
                  </Text>
                  <Text className="text-muted text-xs mt-1">
                    {new Date(item.lastMessageAt).toLocaleDateString('ar-EG')}
                  </Text>
                  <Pressable onPress={() => deleteConversation(item.id)} className="mt-2">
                    <Text className="text-error text-xs">حذف</Text>
                  </Pressable>
                </Pressable>
              )}
            />
          </View>
        )}

        <View className="flex-1">
          <View className="flex-row items-center justify-between p-4 border-b border-border gap-2">
            <Pressable onPress={() => setShowSidebar(!showSidebar)}>
              <Text className="text-2xl">☰</Text>
            </Pressable>
            <Text className="text-foreground font-semibold text-center flex-1 text-sm">
              {conversations.find(c => c.id === currentConversationId)?.title || 'محادثة جديدة'}
            </Text>
            <Pressable onPress={() => setShowNotifications(!showNotifications)}>
              <Text className="text-2xl">🔔</Text>
              {notifications.length > 0 && (
                <View className="absolute -top-1 -right-1 bg-error rounded-full w-5 h-5 items-center justify-center">
                  <Text className="text-white text-xs font-bold">{notifications.length}</Text>
                </View>
              )}
            </Pressable>
            <Pressable onPress={createNewConversation}>
              <Text className="text-2xl">+</Text>
            </Pressable>
          </View>

          {showNotifications && (
            <View className="bg-surface border-b border-border p-4 max-h-40">
              <FlatList
                data={notifications}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <View className="mb-2 p-2 bg-background rounded">
                    <Text className="text-foreground font-semibold text-sm">{item.title}</Text>
                    <Text className="text-muted text-xs">{item.message}</Text>
                  </View>
                )}
              />
            </View>
          )}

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

          <View className="border-t border-border bg-background p-4 gap-3">
            <View className="flex-row gap-2">
              <Pressable
                onPress={() => performWebSearch(inputText || 'معلومات عامة')}
                className="flex-1 bg-success/20 rounded-lg p-2 items-center"
              >
                <Text className="text-success font-semibold text-sm">🔍 بحث</Text>
              </Pressable>
              <Pressable
                onPress={() => exportMemory('text')}
                className="flex-1 bg-warning/20 rounded-lg p-2 items-center"
              >
                <Text className="text-warning font-semibold text-sm">📥 تصدير</Text>
              </Pressable>
            </View>
            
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
        </View>
      </View>
    </ScreenContainer>
  );
}
