import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery } from "@tanstack/react-query";
import {
  Users,
  MapPin,
  Clock,
  Star,
  Edit,
  Mail,
  Brain,
} from "lucide-react-native";

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const [currentUserId] = useState(1); // Simulé pour la démo

  // Fetch user profile
  const {
    data: userProfile,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["user", currentUserId],
    queryFn: async () => {
      const response = await fetch(`/api/users/${currentUserId}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      const result = await response.json();
      return result.user;
    },
  });

  const getUserTypeColor = (userType) => {
    const colors = {
      mentor: "#2563EB",
      mentee: "#10B981",
      tutor: "#8B5CF6",
      learner: "#F59E0B",
      employer: "#EF4444",
      candidate: "#EC4899",
      project_member: "#6B7280",
    };
    return colors[userType] || "#6B7280";
  };

  const getUserTypeLabel = (userType) => {
    const labels = {
      mentor: "Mentor",
      mentee: "Mentoré",
      tutor: "Tuteur",
      learner: "Apprenant",
      employer: "Employeur",
      candidate: "Candidat",
      project_member: "Membre d'équipe",
    };
    return labels[userType] || userType;
  };

  const getExperienceLevelLabel = (level) => {
    const labels = {
      beginner: "Débutant",
      intermediate: "Intermédiaire",
      advanced: "Avancé",
      expert: "Expert",
    };
    return labels[level] || level;
  };

  const getAvailabilityLabel = (availability) => {
    const labels = {
      "full-time": "Temps plein",
      "part-time": "Temps partiel",
      weekends: "Week-ends",
      evenings: "Soirées",
    };
    return labels[availability] || availability;
  };

  return (
    <View
      style={{ flex: 1, backgroundColor: "#F9FAFB", paddingTop: insets.top }}
    >
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          backgroundColor: "white",
          paddingHorizontal: 20,
          paddingVertical: 16,
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <Brain size={28} color="#2563EB" />
          <Text
            style={{
              fontSize: 20,
              fontWeight: "bold",
              marginLeft: 8,
              color: "#111827",
            }}
          >
            Mon Profil
          </Text>
        </View>
        <TouchableOpacity
          style={{
            backgroundColor: "#F3F4F6",
            padding: 8,
            borderRadius: 8,
          }}
        >
          <Edit size={20} color="#6B7280" />
        </TouchableOpacity>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        refreshControl={
          <RefreshControl refreshing={isLoading} onRefresh={refetch} />
        }
        showsVerticalScrollIndicator={false}
      >
        {isLoading ? (
          <View
            style={{
              backgroundColor: "white",
              margin: 20,
              padding: 40,
              borderRadius: 16,
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <Text style={{ fontSize: 16, color: "#6B7280" }}>
              Chargement du profil...
            </Text>
          </View>
        ) : userProfile ? (
          <>
            {/* Profile Header */}
            <View
              style={{
                backgroundColor: "white",
                margin: 20,
                padding: 24,
                borderRadius: 16,
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                elevation: 3,
              }}
            >
              <View
                style={{
                  width: 100,
                  height: 100,
                  backgroundColor: getUserTypeColor(userProfile.user_type),
                  borderRadius: 50,
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 16,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 36, fontWeight: "bold" }}
                >
                  {userProfile.name?.charAt(0) || "U"}
                </Text>
              </View>

              <Text
                style={{
                  fontSize: 24,
                  fontWeight: "bold",
                  color: "#111827",
                  marginBottom: 4,
                  textAlign: "center",
                }}
              >
                {userProfile.name}
              </Text>

              <View
                style={{
                  backgroundColor:
                    getUserTypeColor(userProfile.user_type) + "20",
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                  borderRadius: 20,
                  marginBottom: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 14,
                    fontWeight: "600",
                    color: getUserTypeColor(userProfile.user_type),
                  }}
                >
                  {getUserTypeLabel(userProfile.user_type)}
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Mail size={16} color="#6B7280" />
                <Text style={{ fontSize: 14, color: "#6B7280", marginLeft: 6 }}>
                  {userProfile.email}
                </Text>
              </View>

              {userProfile.bio && (
                <Text
                  style={{
                    fontSize: 16,
                    color: "#374151",
                    textAlign: "center",
                    lineHeight: 24,
                  }}
                >
                  {userProfile.bio}
                </Text>
              )}
            </View>

            {/* Quick Info */}
            <View
              style={{
                backgroundColor: "white",
                marginHorizontal: 20,
                marginBottom: 16,
                padding: 20,
                borderRadius: 16,
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.1,
                shadowRadius: 8,
                elevation: 3,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "bold",
                  color: "#111827",
                  marginBottom: 16,
                }}
              >
                Informations
              </Text>

              <View style={{ gap: 16 }}>
                {userProfile.experience_level && (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Star size={20} color="#F59E0B" />
                    <View style={{ marginLeft: 12, flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#6B7280",
                          marginBottom: 2,
                        }}
                      >
                        Niveau d'expérience
                      </Text>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: "#111827",
                        }}
                      >
                        {getExperienceLevelLabel(userProfile.experience_level)}
                      </Text>
                    </View>
                  </View>
                )}

                {userProfile.location && (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <MapPin size={20} color="#10B981" />
                    <View style={{ marginLeft: 12, flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#6B7280",
                          marginBottom: 2,
                        }}
                      >
                        Localisation
                      </Text>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: "#111827",
                        }}
                      >
                        {userProfile.location}
                      </Text>
                    </View>
                  </View>
                )}

                {userProfile.availability && (
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Clock size={20} color="#8B5CF6" />
                    <View style={{ marginLeft: 12, flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#6B7280",
                          marginBottom: 2,
                        }}
                      >
                        Disponibilité
                      </Text>
                      <Text
                        style={{
                          fontSize: 16,
                          fontWeight: "600",
                          color: "#111827",
                        }}
                      >
                        {getAvailabilityLabel(userProfile.availability)}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </View>

            {/* Skills */}
            {userProfile.skills && userProfile.skills.length > 0 && (
              <View
                style={{
                  backgroundColor: "white",
                  marginHorizontal: 20,
                  marginBottom: 16,
                  padding: 20,
                  borderRadius: 16,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 3,
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "bold",
                    color: "#111827",
                    marginBottom: 16,
                  }}
                >
                  Compétences
                </Text>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {userProfile.skills.map((skill, index) => (
                    <View
                      key={index}
                      style={{
                        backgroundColor: "#DBEAFE",
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 12,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "500",
                          color: "#1E40AF",
                        }}
                      >
                        {skill}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Interests */}
            {userProfile.interests && userProfile.interests.length > 0 && (
              <View
                style={{
                  backgroundColor: "white",
                  marginHorizontal: 20,
                  marginBottom: 16,
                  padding: 20,
                  borderRadius: 16,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 3,
                }}
              >
                <Text
                  style={{
                    fontSize: 18,
                    fontWeight: "bold",
                    color: "#111827",
                    marginBottom: 16,
                  }}
                >
                  Centres d'intérêt
                </Text>
                <View
                  style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}
                >
                  {userProfile.interests.map((interest, index) => (
                    <View
                      key={index}
                      style={{
                        backgroundColor: "#D1FAE5",
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 12,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 14,
                          fontWeight: "500",
                          color: "#065F46",
                        }}
                      >
                        {interest}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {/* Edit Profile Button */}
            <View style={{ marginHorizontal: 20, marginBottom: 20 }}>
              <TouchableOpacity
                style={{
                  backgroundColor: "#2563EB",
                  paddingVertical: 16,
                  borderRadius: 12,
                  alignItems: "center",
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.1,
                  shadowRadius: 8,
                  elevation: 3,
                }}
              >
                <Text
                  style={{ color: "white", fontSize: 16, fontWeight: "600" }}
                >
                  Modifier mon profil
                </Text>
              </TouchableOpacity>
            </View>
          </>
        ) : (
          <View
            style={{
              backgroundColor: "white",
              margin: 20,
              padding: 40,
              borderRadius: 16,
              alignItems: "center",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 2 },
              shadowOpacity: 0.1,
              shadowRadius: 8,
              elevation: 3,
            }}
          >
            <Users size={48} color="#9CA3AF" style={{ marginBottom: 16 }} />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              Profil non trouvé
            </Text>
            <Text
              style={{ fontSize: 14, color: "#6B7280", textAlign: "center" }}
            >
              Impossible de charger les informations du profil.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
