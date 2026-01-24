import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

const COUNTRY_CODES = [
  { code: "+20", name: "مصر", flag: "🇪🇬" },
  { code: "+966", name: "السعودية", flag: "🇸🇦" },
  { code: "+971", name: "الإمارات", flag: "🇦🇪" },
  { code: "+212", name: "المغرب", flag: "🇲🇦" },
  { code: "+216", name: "تونس", flag: "🇹🇳" },
];

export default function OTPPhoneScreen() {
  const router = useRouter();
  const colors = useColors();
  const [phoneNumber, setPhoneNumber] = useState("");
  const [countryCode, setCountryCode] = useState("+20");
  const [isLoading, setIsLoading] = useState(false);

  const handleRequestOTP = async () => {
    if (!phoneNumber.trim()) {
      Alert.alert("خطأ", "يرجى إدخال رقم الهاتف");
      return;
    }

    setIsLoading(true);
    try {
      // TODO: Call OTP API
      // await trpc.otp.request.mutate({ phoneNumber, countryCode });
      
      // For now, navigate to verify screen
      router.push({
        pathname: "/otp-verify",
        params: { phoneNumber: phoneNumber.trim(), countryCode },
      });
    } catch (error) {
      Alert.alert("خطأ", "حدث خطأ أثناء إرسال الكود");
    } finally {
      setIsLoading(false);
    }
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
              <Text className="text-3xl">🔐</Text>
            </View>
            <Text className="text-3xl font-bold text-foreground">سيف AI</Text>
            <Text className="text-lg text-muted text-center">
              تسجيل الدخول عبر رقم الهاتف
            </Text>
          </View>

          {/* Form */}
          <View className="gap-6">
            {/* Country Code Selection */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                اختر الدولة
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 8 }}
              >
                {COUNTRY_CODES.map((country) => (
                  <TouchableOpacity
                    key={country.code}
                    onPress={() => setCountryCode(country.code)}
                    className={`px-3 py-2 rounded-lg border ${
                      countryCode === country.code
                        ? "bg-primary border-primary"
                        : "bg-surface border-border"
                    }`}
                  >
                    <Text
                      className={`text-sm font-medium ${
                        countryCode === country.code
                          ? "text-background"
                          : "text-foreground"
                      }`}
                    >
                      {country.flag} {country.code}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>

            {/* Phone Number Input */}
            <View className="gap-2">
              <Text className="text-sm font-semibold text-foreground">
                رقم الهاتف
              </Text>
              <View className="flex-row items-center bg-surface rounded-lg border border-border">
                <Text className="px-4 text-lg font-semibold text-muted">
                  {countryCode}
                </Text>
                <TextInput
                  placeholder="رقم الهاتف"
                  placeholderTextColor={colors.muted}
                  value={phoneNumber}
                  onChangeText={setPhoneNumber}
                  keyboardType="phone-pad"
                  editable={!isLoading}
                  className="flex-1 px-3 py-3 text-foreground"
                  maxLength={15}
                />
              </View>
              <Text className="text-xs text-muted">
                أدخل رقم هاتفك بدون رمز الدولة (مثال: 1001234567)
              </Text>
            </View>

            {/* Submit Button */}
            <TouchableOpacity
              onPress={handleRequestOTP}
              disabled={isLoading || !phoneNumber.trim()}
              className={`py-4 rounded-lg items-center justify-center ${
                isLoading || !phoneNumber.trim()
                  ? "bg-muted opacity-50"
                  : "bg-primary"
              }`}
            >
              {isLoading ? (
                <ActivityIndicator color={colors.background} size="small" />
              ) : (
                <Text className="text-lg font-semibold text-background">
                  إرسال الكود
                </Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Info Box */}
          <View className="bg-surface rounded-lg p-4 gap-2 border border-border">
            <View className="flex-row gap-2">
              <MaterialIcons name="info" size={20} color={colors.primary} />
              <View className="flex-1">
                <Text className="text-sm font-semibold text-foreground">
                  ملاحظة مهمة
                </Text>
                <Text className="text-xs text-muted leading-relaxed mt-1">
                  سيتم إرسال كود التحقق إلى رقمك عبر رسالة نصية. الكود صالح لمدة دقيقتين فقط.
                </Text>
              </View>
            </View>
          </View>

          {/* Footer */}
          <View className="items-center gap-2">
            <Text className="text-xs text-muted">
              لديك حساب بالفعل؟
            </Text>
            <TouchableOpacity onPress={() => router.back()}>
              <Text className="text-sm font-semibold text-primary">
                العودة للدخول
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}
