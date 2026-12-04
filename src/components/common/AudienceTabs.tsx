import React from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../constants/colors";
import { jakarta } from "../../styles/appStyles";

/** The dealer's loyalty data is split the same way the CRM splits it: retailers and
 *  influencers are never shown in one list. */
export type LoyaltyAudience = "retailer" | "influencer";

export const audienceLabel = (audience: LoyaltyAudience) => (audience === "influencer" ? "Influencer" : "Retailer");

const options: Array<{ key: LoyaltyAudience; label: string; icon: string }> = [
  { key: "retailer", label: "Retailers", icon: "🏪" },
  { key: "influencer", label: "Influencers", icon: "🛠️" },
];

export default function AudienceTabs({ value, onChange, style }: { value: LoyaltyAudience; onChange: (audience: LoyaltyAudience) => void; style?: object }) {
  return (
    <View style={[s.wrap, style]}>
      {options.map(option => {
        const active = option.key === value;
        return (
          <Pressable key={option.key} onPress={() => !active && onChange(option.key)} style={[s.tab, active && s.tabActive]}
            accessibilityRole="tab" accessibilityState={{ selected: active }}>
            <Text style={s.icon}>{option.icon}</Text>
            <Text style={[s.label, active && s.labelActive]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const s = StyleSheet.create({
  wrap: { flexDirection: "row", gap: 6, padding: 5, borderRadius: 18, backgroundColor: "#fff", borderWidth: 1, borderColor: "#dce7f0" },
  tab: { flex: 1, height: 42, borderRadius: 14, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  tabActive: { backgroundColor: colors.primary },
  icon: { fontSize: 15 },
  label: { fontFamily: jakarta.bold, color: colors.muted, fontSize: 13 },
  labelActive: { color: "#fff" },
});
