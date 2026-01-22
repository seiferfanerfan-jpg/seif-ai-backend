import {
  ScrollView,
  Text,
  View,
  TouchableOpacity,
  Linking,
  Alert,
} from "react-native";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";

export default function SupportScreen() {
  const colors = useColors();

  const handleEmail = () => {
    Linking.openURL("mailto:seiferfanerfan@gmail.com");
  };

  const handleWhatsApp = () => {
    Alert.alert("WhatsApp", "سيتم فتح WhatsApp قريباً");
  };

  const handleCall = () => {
    Alert.alert("الاتصال", "سيتم إضافة رقم الهاتف قريباً");
  };

  return (
    <ScreenContainer className="bg-background">
      <ScrollView>
        {/* Header */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-2xl font-bold text-foreground">الدعم والتواصل</Text>
        </View>

        {/* About Seif Erfan */}
        <View className="px-4 py-6">
          <View className="bg-surface rounded-xl p-6 border border-border">
            <View className="items-center mb-4">
              <View
                className="w-16 h-16 rounded-full items-center justify-center"
                style={{ backgroundColor: colors.primary }}
              >
                <MaterialIcons name="person" size={32} color="#0A0E27" />
              </View>
            </View>

            <Text className="text-lg font-bold text-foreground text-center">
              سيف عرفان
            </Text>
            <Text className="text-sm text-muted text-center mt-2">
              شاب طموح في الصف الأول الثانوي
            </Text>
            <Text className="text-sm text-muted text-center mt-2">
              مؤسس تطبيق سيف AI
            </Text>

            <Text className="text-sm text-foreground text-center mt-4 leading-relaxed">
              "أسعى لتحقيق أحلامي وطموحاتي، وأتمنى أن يكون هذا التطبيق سبب خير وفائدة لكل من يستخدمه."
            </Text>
          </View>
        </View>

        {/* Contact Methods */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            طرق التواصل
          </Text>

          <ContactItem
            icon="email"
            title="البريد الإلكتروني"
            subtitle="seiferfanerfan@gmail.com"
            onPress={handleEmail}
          />

          <ContactItem
            icon="chat"
            title="WhatsApp"
            subtitle="تواصل معنا عبر الواتس"
            onPress={handleWhatsApp}
          />

          <ContactItem
            icon="call"
            title="الاتصال المباشر"
            subtitle="اتصل بنا مباشرة"
            onPress={handleCall}
          />
        </View>

        {/* App Info */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            عن التطبيق
          </Text>

          <InfoItem
            icon="info"
            title="الإصدار"
            subtitle="1.0.0"
          />

          <InfoItem
            icon="code"
            title="تم التطوير بواسطة"
            subtitle="فريق سيف عرفان"
          />

          <InfoItem
            icon="favorite"
            title="الحالة"
            subtitle="قيد التطوير المستمر"
          />
        </View>

        {/* Prayer & Wishes */}
        <View className="px-4 py-6">
          <View className="bg-surface rounded-xl p-6 border border-border">
            <View className="items-center mb-3">
              <Text className="text-2xl">🤲</Text>
            </View>

            <Text className="text-center text-foreground font-semibold mb-3">
              دعاء من سيف عرفان
            </Text>

            <Text className="text-center text-sm text-muted leading-relaxed">
              "اللهم اجعل سيف AI سبب خير وفائدة لكل من يستخدمه، ووفّقنا دائمًا لما تحبه وترضاه."
            </Text>
          </View>
        </View>

        {/* Special Request */}
        <View className="px-4 py-6">
          <View className="bg-primary/10 rounded-xl p-6 border border-primary">
            <Text className="text-center text-foreground font-semibold mb-2">
              طلب خاص من سيف عرفان
            </Text>

            <Text className="text-center text-sm text-foreground leading-relaxed">
              لو استفدتم من التطبيق، ياريت تدعوا لي بالتوفيق والنجاح في دراستي وحياتي ❤️
            </Text>
          </View>
        </View>

        {/* FAQ Section */}
        <View className="px-4 py-4 border-b border-border">
          <Text className="text-lg font-semibold text-foreground mb-3">
            الأسئلة الشائعة
          </Text>

          <FAQItem
            question="هل بيانات خاصتي آمنة؟"
            answer="نعم، جميع بيانات المستخدم محفوظة بنظام تشفير عالي وآمن."
          />

          <FAQItem
            question="هل يمكنني حذف بياناتي؟"
            answer="نعم، يمكنك حذف جميع بياناتك في أي وقت من قسم الإعدادات."
          />

          <FAQItem
            question="هل التطبيق مجاني؟"
            answer="نعم، التطبيق مجاني بالكامل ولا يحتوي على إعلانات."
          />
        </View>

        <View className="h-8" />
      </ScrollView>
    </ScreenContainer>
  );
}

function ContactItem({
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

function InfoItem({
  icon,
  title,
  subtitle,
}: {
  icon: string;
  title: string;
  subtitle: string;
}) {
  const colors = useColors();

  return (
    <View className="flex-row items-center gap-3 bg-background rounded-lg p-4 border border-border mb-2">
      <MaterialIcons name={icon as any} size={24} color={colors.primary} />
      <View className="flex-1">
        <Text className="text-base font-semibold text-foreground">
          {title}
        </Text>
        <Text className="text-sm text-muted mt-1">{subtitle}</Text>
      </View>
    </View>
  );
}

function FAQItem({
  question,
  answer,
}: {
  question: string;
  answer: string;
}) {
  const colors = useColors();
  const [expanded, setExpanded] = React.useState(false);

  return (
    <TouchableOpacity
      onPress={() => setExpanded(!expanded)}
      className="bg-surface rounded-lg border border-border mb-2 overflow-hidden active:opacity-70"
    >
      <View className="flex-row items-center justify-between p-4">
        <Text className="text-base font-semibold text-foreground flex-1">
          {question}
        </Text>
        <MaterialIcons
          name={expanded ? "expand-less" : "expand-more"}
          size={24}
          color={colors.muted}
        />
      </View>

      {expanded && (
        <View className="bg-background px-4 py-3 border-t border-border">
          <Text className="text-sm text-muted leading-relaxed">{answer}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

import React from "react";
