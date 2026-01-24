import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

export default function OTPVerifyScreen() {
  const router = useRouter();
  const colors = useColors();
  const params = useLocalSearchParams<{ phoneNumber: string; countryCode: string }>();
  
  const [code, setCode] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [timeLeft, setTimeLeft] = useState(120); // 2 minutes

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const handleVerifyOTP = async () => {
    if (code.length !== 6) {
      Alert.alert("خطأ", "يرجى إدخال كود من 6 أرقام");
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Call OTP verify API
      // await trpc.otp.verify.mutate({
      //   phoneNumber: params?.phoneNumber || "",
      //   code,
      //   countryCode: params?.countryCode || "+20",
      // });
      
      // For now, navigate to home
      Alert.alert("نجاح", "تم التحقق بنجاح!");
      router.replace("/(tabs)");
    } catch (error) {
      Alert.alert("خطأ", "فشل التحقق من الكود");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setTimeLeft(120);
    setCode("");
    Alert.alert("تم", "تم إرسال كود جديد إلى رقمك");
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        className="flex-1"
        showsVerticalScrollIndicator={false}
      >
        <View className="flex-1 justify-center px-6 py-8 gap-8">
          {/* Header */}
          <View className="items-center gap-3">
            <View className="w-16 h-16 rounded-full bg-primary items-center justify-center">
              <Text className="text-3xl">✓</Text>
            </View>
            <Text className="text-3xl font-bold text-foreground">التحقق من الكود</Text>
            <Text className="text-sm text-muted text-center">
              أدخل الكود المرسل إلى
            </Text>
            <Text className="text-sm font-semibold text-foreground">
              {params?.countryCode} {params?.phoneNumber}
            </Text>
          </View>

          {/* Form */}
          <View className="gap-6">
            {/* OTP Code Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                كود التحقق
              </Text>
              <TextInput
                placeholder="000000"
                placeholderTextColor={colors.muted}
                value={code}
                onChangeText={(text) => setCode(text.replace(/[^0-9]/g, "").slice(0, 6))}
                keyboardType="number-pad"
                editable={!isLoading}
                maxLength={6}
                className="px-4 py-4 text-3xl font-bold text-center text-foreground bg-surface rounded-lg border border-border tracking-widest"
              />
              <Text className="text-xs text-muted text-center">
                أدخل الكود من 6 أرقام
              </Text>
            </View>

            {/* Timer */}
            <View className="items-center gap-1">
              <View className="flex-row items-center gap-2">
                <MaterialIcons name="schedule" size={16} color={colors.muted} />
                <Text className="text-base font-semibold text-muted">
                  {formatTime(timeLeft)}
                </Text>
              </View>
              {timeLeft <= 30 && (
                <Text className="text-xs text-error">
                  ⚠️ الكود سينتهي قريباً
                </Text>
              )}
            </View>

            {/* Verify Button */}
            <TouchableOpacity
              onPress={handleVerifyOTP}
              disabled={isLoading || code.length !== 6}
              className={`py-4 rounded-lg items-center justify-center ${
                isLoading || code.length !== 6
                  ? "bg-muted opacity-50"
                  : "bg-primary"
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.background} size="small" />
              ) : (
                <Text className="text-lg font-semibold text-background">
                  تحقق الآن
                </Text>
              )}
            </TouchableOpacity>

            {/* Resend Button */}
            <TouchableOpacity
              onPress={handleResendOTP}
              disabled={timeLeft > 30 || isLoading}
              className={`py-3 rounded-lg items-center justify-center border-2 border-primary ${
                timeLeft > 30 || isLoading ? "opacity-50" : ""
              }`}
            >
              <Text className="text-base font-semibold text-primary">
                إعادة إرسال الكود
              </Text>
            </TouchableOpacity>
          </View>

          {/* Help Box */}
          <View className="bg-surface rounded-lg p-4 gap-3 border border-border">
            <View className="flex-row gap-2">
              <MaterialIcons name="help" size={20} color={colors.primary} />
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  لم تستقبل الكود؟
                </Text>
                <Text className="text-xs text-muted leading-relaxed mt-1">
                  • تحقق من صندوق الرسائل الوارد والرسائل الترويجية
                </Text>
                <Text className="text-xs text-muted leading-relaxed">
                  • انتظر دقيقة قبل طلب كود جديد
                </Text>
                <Text className="text-xs text-muted leading-relaxed">
                  • تأكد من صحة رقم الهاتف
                </Text>
              </View>
            </View>
          </View>

          {/* Back Button */}
          <TouchableOpacity
            onPress={() => router.back()}
            className="flex-row items-center justify-center gap-2"
          >
            <MaterialIcons name="arrow-back" size={20} color={colors.primary} />
            <Text className="text-sm font-semibold text-primary">
              تغيير رقم الهاتف
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
