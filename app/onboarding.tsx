import { ScrollView, Text, View, TouchableOpacity, Image } from "react-native";
import { useRouter } from "expo-router";
import { ScreenContainer } from "@/components/screen-container";
import { useAuth } from "@/hooks/use-auth";
import * as WebBrowser from "expo-web-browser";
import * as Linking from "expo-linking";

export default function OnboardingScreen() {
  const router = useRouter();
  const { isAuthenticated, refresh } = useAuth();

  const handleGoogleSignIn = async () => {
    try {
      // Open OAuth login in browser
      const result = await WebBrowser.openAuthSessionAsync(
        "https://api.manus.im/auth/google",
        Linking.createURL("oauth/callback")
      );

      if (result.type === "success") {
        // Refresh auth state after successful login
        await refresh();
        router.replace("/(tabs)");
      }
    } catch (error) {
      console.error("Sign in error:", error);
    }
  };

  const handleSkip = () => {
    // Allow guest access
    router.replace("/(tabs)");
  };

  return (
    <ScreenContainer containerClassName="bg-background">
      <ScrollView contentContainerStyle={{ flexGrow: 1 }} className="flex-1">
        <View className="flex-1 justify-between py-8 px-6">
          {/* Hero Section with Poster */}
          <View className="items-center gap-6 mt-8">
            <Image
              source={require("@/assets/images/splash-icon.png")}
              className="w-64 h-64 rounded-3xl"
              resizeMode="contain"
            />
            
            <View className="items-center gap-3">
              <Text className="text-4xl font-bold text-primary text-center">
                سيف AI
              </Text>
              <Text className="text-lg text-foreground text-center font-semibold">
                مساعدك الذكي الشخصي
              </Text>
              <Text className="text-base text-muted text-center leading-relaxed">
                اكتشف فوق الذكاء الاصطناعي! صديقك الذكي الذي يحترم خصوصيتك ويفهمك.
              </Text>
            </View>
          </View>

          {/* Features Preview */}
          <View className="gap-4 my-8">
            <FeatureItem
              icon="🧠"
              title="ذاكرة ذكية"
              description="يتعلم معك ويحفظ تفضيلاتك"
            />
            <FeatureItem
              icon="🕌"
              title="مسلم وآمن"
              description="يحترم قيمك والخصوصية الكاملة"
            />
            <FeatureItem
              icon="💬"
              title="عامي وطبيعي"
              description="يتحدث معك بأسلوب صديق حقيقي"
            />
          </View>

          {/* Action Buttons */}
          <View className="gap-3">
            <TouchableOpacity
              onPress={() => router.push("/otp-phone")}
              className="bg-primary rounded-full py-4 items-center active:opacity-80"
            >
              <Text className="text-background font-bold text-lg">
                تسجيل دخول برقم الهاتف
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleGoogleSignIn}
              className="bg-surface rounded-full py-4 items-center active:opacity-80 border border-border"
            >
              <Text className="text-foreground font-semibold text-lg">
                أو ادخل مع Google
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleSkip}
              className="bg-background rounded-full py-4 items-center active:opacity-80 border border-border"
            >
              <Text className="text-foreground font-semibold text-lg">
                تخطي
              </Text>
            </TouchableOpacity>

            <Text className="text-xs text-muted text-center mt-4">
              بالدخول، أنت توافق على سياسة الخصوصية والشروط
            </Text>
          </View>
        </View>
      </ScrollView>
    </ScreenContainer>
  );
}

function FeatureItem({
  icon,
  title,
  description,
}: {
  icon: string;
  title: string;
  description: string;
}) {
  return (
    <View className="flex-row items-start gap-3 bg-surface rounded-xl p-4 border border-border">
      <Text className="text-2xl mt-1">{icon}</Text>
      <View className="flex-1">
        <Text className="text-foreground font-semibold text-base">{title}</Text>
        <Text className="text-muted text-sm mt-1">{description}</Text>
      </View>
    </View>
  );
}
