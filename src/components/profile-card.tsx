import { Image, StyleSheet, Text, View } from "react-native";

export type Profile = {
  name: string;
  role: string;
  image: {
    uri: string;
  };
};

interface ProfileCardProps {
  profile: Profile;
}

export function ProfileCard({
  profile: { name, role, image },
}: ProfileCardProps) {
  return (
    <View style={styles.card}>
      <Image source={image} style={styles.image} resizeMode="cover" />
      <View style={styles.details}>
        <Text style={styles.name}>{name}</Text>
        <Text style={styles.role}>{role}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    width: 400,
    maxWidth: "100%",
    overflow: "hidden",
    borderRadius: 32,
    borderWidth: 1,
    borderColor: "rgba(15, 23, 42, 0.08)",
    position: "relative",
  },
  image: {
    width: "100%",
    height: 500,
    borderRadius: 16,
  },
  details: {
    minHeight: 120,
    justifyContent: "center",
    paddingHorizontal: 24,
    paddingVertical: 24,
    position: "absolute",
    bottom: 0,
    backgroundColor: "#ffffffa6",
  },
  name: {
    color: "#111827",
    fontSize: 32,
    lineHeight: 38,
    fontWeight: "700",
  },
  role: {
    marginTop: 12,
    color: "#4B5563",
    fontSize: 20,
    lineHeight: 28,
  },
});
