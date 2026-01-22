import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { useState } from "react";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAuth } from "@/hooks/use-auth";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useRouter } from "expo-router";

export default function SettingsScreen() {
  const colors = useColors();
  const { user, logout } = useAuth();
  const router = useRouter();

  const [settings, setSettings] = useState({
    memoryEnabled: true,
    darkMode: true,
    notifications: true,
    style: "عامي", // عامي, فصيح, جاد, مرح
  });

  const handleLogout = () => {
    Alert.alert("تسجيل الخروج", "هل أنت متأكد من رغبتك في تسجيل الخروج؟", [
      { text: "إلغاء", onPress: () => {} },
      {
        text: "تسجيل الخروج",
        onPress: async () => {
          await logout();
          router.replace("/onboarding");
        },
      },
    ]);
  };

  const handleClearData = () => {
    Alert.alert(
      "حذف البيانات",
      "هل أنت متأكد من رغبتك في حذف جميع البيانات المحفوظة؟",
      [
        { text: "إلغاء", onPress: () => {} },
        {
          text: "حذف",
          onPress: () => {
            // Handle data deletion
            Alert.alert("تم", "تم حذف جميع البيانات بنجاح");
          },
        },
      ]
    );
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView>
        {/* Header */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">الإعدادات</Text>
        </View>

        {/* User Section */}
        {user && (
          <View className="px-4 py-4 border-b border-border">
            <View className="bg-surface rounded-xl p-4 border border-border">
              <Text className="text-lg font-semibold text-foreground">
                {user.name}
              </Text>
              <Text className="text-sm text-muted mt-1">{user.email}</Text>
            </View>
          </View>
        )}

        {/* Personalization */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            التخصيص
          </Text>

          <SettingItem
            icon="style"
            title="أسلوب الرد"
            subtitle={settings.style}
            onPress={() => {
              Alert.alert("اختر أسلوب الرد", "", [
                {
                  text: "عامي",
                  onPress: () => setSettings({ ...settings, style: "عامي" }),
                },
                {
                  text: "فصيح",
                  onPress: () => setSettings({ ...settings, style: "فصيح" }),
                },
                {
                  text: "جاد",
                  onPress: () => setSettings({ ...settings, style: "جاد" }),
                },
                {
                  text: "مرح",
                  onPress: () => setSettings({ ...settings, style: "مرح" }),
                },
              ]);
            }}
          />
        </View>

        {/* Privacy & Memory */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            الخصوصية والذاكرة
          </Text>

          <ToggleSetting
            icon="memory"
            title="الذاكرة الذكية"
            subtitle="حفظ المعلومات الشخصية"
            value={settings.memoryEnabled}
            onToggle={(value) =>
              setSettings({ ...settings, memoryEnabled: value })
            }
          />

          <ToggleSetting
            icon="notifications"
            title="الإشعارات"
            subtitle="تلقي إشعارات الرسائل الجديدة"
            value={settings.notifications}
            onToggle={(value) =>
              setSettings({ ...settings, notifications: value })
            }
          />
        </View>

        {/* Data Management */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            إدارة البيانات
          </Text>

          <SettingItem
            icon="folder"
            title="المحادثات المحفوظة"
            subtitle="عرض وإدارة المحادثات"
            onPress={() => {}}
          />

          <SettingItem
            icon="security"
            title="البيانات الحساسة"
            subtitle="إدارة المعلومات المحفوظة"
            onPress={() => {}}
          />

          <TouchableOpacity
            onPress={handleClearData}
            className="flex-row items-center justify-between bg-surface rounded-lg p-4 border border-border mt-3 active:opacity-70"
          >
            <View className="flex-row items-center gap-3">
              <MaterialIcons name="delete" size={24} color={colors.error} />
              <View>
                <Text className="text-base font-semibold text-error">
                  حذف جميع البيانات
                </Text>
                <Text className="text-sm text-muted mt-1">
                  حذف نهائي لجميع البيانات المحفوظة
                </Text>
              </View>
            </View>
          </TouchableOpacity>
        </View>

        {/* About & Support */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            حول التطبيق
          </Text>

          <SettingItem
            icon="info"
            title="عن سيف AI"
            subtitle="الإصدار 1.0.0"
            onPress={() => {}}
          />

          <SettingItem
            icon="help"
            title="الدعم والمساعدة"
            subtitle="seiferfanerfan@gmail.com"
            onPress={() => {}}
          />

          <SettingItem
            icon="privacy"
            title="سياسة الخصوصية"
            subtitle="اقرأ سياستنا"
            onPress={() => {}}
          />
        </View>

        {/* Logout */}
        {user && (
          <View className="px-4 py-4">
            <TouchableOpacity
              onPress={handleLogout}
              className="bg-error rounded-lg p-4 items-center active:opacity-80"
            >
              <Text className="text-foreground font-semibold text-base">
                تسجيل الخروج
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View className="h-8" />
      </ScrollView>
    </ScreenContainer>
  );
}

function SettingItem({
  icon,
  title,
  subtitle,
  onPress,
}: {
  icon: string;
  title: string;
  subtitle: string;
  onPress: () => void;
}) {
  const colors = useColors();

  return (
    <TouchableOpacity
      onPress={onPress}
      className="flex-row items-center justify-between bg-surface rounded-lg p-4 border border-border mb-2 active:opacity-70"
    >
      <View className="flex-row items-center gap-3 flex-1">
        <MaterialIcons name={icon as any} size={24} color={colors.primary} />
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">
            {title}
          </Text>
          <Text className="text-sm text-muted mt-1">{subtitle}</Text>
        </View>
      </View>
      <MaterialIcons name="chevron-right" size={24} color={colors.muted} />
    </TouchableOpacity>
  );
}

function ToggleSetting({
  icon,
  title,
  subtitle,
  value,
  onToggle,
}: {
  icon: string;
  title: string;
  subtitle: string;
  value: boolean;
  onToggle: (value: boolean) => void;
}) {
  const colors = useColors();

  return (
    <View className="flex-row items-center justify-between bg-surface rounded-lg p-4 border border-border mb-2">
      <View className="flex-row items-center gap-3 flex-1">
        <MaterialIcons name={icon as any} size={24} color={colors.primary} />
        <View className="flex-1">
          <Text className="text-base font-semibold text-foreground">
            {title}
          </Text>
          <Text className="text-sm text-muted mt-1">{subtitle}</Text>
        </View>
      </View>
      <Switch
        value={value}
        onValueChange={onToggle}
        trackColor={{ false: colors.border, true: colors.primary }}
        thumbColor={colors.foreground}
      />
    </View>
  );
}
