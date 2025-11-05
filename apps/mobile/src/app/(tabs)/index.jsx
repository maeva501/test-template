import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  RefreshControl,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Heart,
  Sparkles,
  Star,
  MapPin,
  CheckCircle,
  XCircle,
  MessageCircle,
  Brain,
} from "lucide-react-native";

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const [currentUserId] = useState(1); // Simulé pour la démo
  const queryClient = useQueryClient();

  // Fetch user profile
  const { data: userProfile } = useQuery({
    queryKey: ["user", currentUserId],
    queryFn: async () => {
      const response = await fetch(`/api/users/${currentUserId}`);
      if (!response.ok) throw new Error("Failed to fetch user");
      const result = await response.json();
      return result.user;
    },
  });

  // Fetch matches
  const {
    data: matchesData,
    isLoading: matchesLoading,
    refetch,
  } = useQuery({
    queryKey: ["matches", currentUserId],
    queryFn: async () => {
      const response = await fetch(`/api/matches?userId=${currentUserId}`);
      if (!response.ok) throw new Error("Failed to fetch matches");
      return response.json();
    },
  });

  // Generate new matches mutation
  const generateMatchesMutation = useMutation({
    mutationFn: async (matchType) => {
      const response = await fetch("/api/matches/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUserId,
          matchType,
          maxMatches: 5,
        }),
      });
      if (!response.ok) throw new Error("Failed to generate matches");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matches", currentUserId] });
      Alert.alert("Succès", "Nouveaux matches générés !");
    },
    onError: () => {
      Alert.alert("Erreur", "Impossible de générer des matches");
    },
  });

  // Update match status mutation
  const updateMatchMutation = useMutation({
    mutationFn: async ({ matchId, status }) => {
      const response = await fetch("/api/matches", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          matchId,
          status,
          userId: currentUserId,
        }),
      });
      if (!response.ok) throw new Error("Failed to update match");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["matches", currentUserId] });
    },
    onError: () => {
      Alert.alert("Erreur", "Impossible de mettre à jour le match");
    },
  });

  const handleGenerateMatches = () => {
    if (!userProfile) return;

    const matchTypeMap = {
      mentor: "mentor_mentee",
      mentee: "mentor_mentee",
      tutor: "tutor_learner",
      learner: "tutor_learner",
      employer: "employer_candidate",
      candidate: "employer_candidate",
      project_member: "project_team",
    };

    const matchType = matchTypeMap[userProfile.user_type];
    if (matchType) {
      generateMatchesMutation.mutate(matchType);
    }
  };

  const handleMatchAction = (matchId, status) => {
    updateMatchMutation.mutate({ matchId, status });
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "#FEF3C7",
      accepted: "#D1FAE5",
      declined: "#FEE2E2",
      active: "#DBEAFE",
      completed: "#F3F4F6",
    };
    return colors[status] || "#F3F4F6";
  };

  const getStatusTextColor = (status) => {
    const colors = {
      pending: "#92400E",
      accepted: "#065F46",
      declined: "#991B1B",
      active: "#1E40AF",
      completed: "#374151",
    };
    return colors[status] || "#374151";
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending: "En attente",
      accepted: "Accepté",
      declined: "Refusé",
      active: "Actif",
      completed: "Terminé",
    };
    return labels[status] || status;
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
            ConnectAI
          </Text>
        </View>
        <View
          style={{
            width: 36,
            height: 36,
            backgroundColor: "#2563EB",
            borderRadius: 18,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text style={{ color: "white", fontSize: 16, fontWeight: "600" }}>
            {userProfile?.name?.charAt(0) || "U"}
          </Text>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 20 }}
        refreshControl={
          <RefreshControl refreshing={matchesLoading} onRefresh={refetch} />
        }
        showsVerticalScrollIndicator={false}
      >
        {/* Welcome Section */}
        <View
          style={{
            backgroundColor: "white",
            margin: 20,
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
              fontSize: 24,
              fontWeight: "bold",
              color: "#111827",
              marginBottom: 8,
            }}
          >
            Mes Matches
          </Text>
          <Text style={{ fontSize: 16, color: "#6B7280", marginBottom: 16 }}>
            Découvrez vos correspondances générées par l'IA
          </Text>
          <TouchableOpacity
            onPress={handleGenerateMatches}
            disabled={generateMatchesMutation.isLoading}
            style={{
              backgroundColor: generateMatchesMutation.isLoading
                ? "#93C5FD"
                : "#2563EB",
              paddingVertical: 12,
              paddingHorizontal: 20,
              borderRadius: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Sparkles size={20} color="white" />
            <Text
              style={{
                color: "white",
                fontSize: 16,
                fontWeight: "600",
                marginLeft: 8,
              }}
            >
              {generateMatchesMutation.isLoading
                ? "Génération..."
                : "Générer des matches"}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Matches List */}
        {matchesLoading ? (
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
              Chargement des matches...
            </Text>
          </View>
        ) : matchesData?.matches?.length > 0 ? (
          matchesData.matches.map((match) => (
            <View
              key={match.id}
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
              {/* User Info */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "flex-start",
                  marginBottom: 16,
                }}
              >
                <View
                  style={{
                    width: 60,
                    height: 60,
                    backgroundColor: "#2563EB",
                    borderRadius: 30,
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: 16,
                  }}
                >
                  <Text
                    style={{ color: "white", fontSize: 20, fontWeight: "bold" }}
                  >
                    {match.matched_user_name?.charAt(0) || "U"}
                  </Text>
                </View>

                <View style={{ flex: 1 }}>
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                    }}
                  >
                    <View style={{ flex: 1 }}>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: "bold",
                          color: "#111827",
                          marginBottom: 4,
                        }}
                      >
                        {match.matched_user_name}
                      </Text>
                      <Text
                        style={{
                          fontSize: 14,
                          color: "#6B7280",
                          textTransform: "capitalize",
                          marginBottom: 8,
                        }}
                      >
                        {match.matched_user_type}
                      </Text>

                      <View
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        {match.matched_user_location && (
                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              marginRight: 16,
                              marginBottom: 4,
                            }}
                          >
                            <MapPin size={14} color="#6B7280" />
                            <Text
                              style={{
                                fontSize: 12,
                                color: "#6B7280",
                                marginLeft: 4,
                              }}
                            >
                              {match.matched_user_location}
                            </Text>
                          </View>
                        )}
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            marginBottom: 4,
                          }}
                        >
                          <Star size={14} color="#F59E0B" />
                          <Text
                            style={{
                              fontSize: 12,
                              color: "#6B7280",
                              marginLeft: 4,
                            }}
                          >
                            {(match.compatibility_score * 100).toFixed(0)}%
                            compatible
                          </Text>
                        </View>
                      </View>
                    </View>

                    <View
                      style={{
                        backgroundColor: getStatusColor(match.status),
                        paddingHorizontal: 12,
                        paddingVertical: 6,
                        borderRadius: 20,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 12,
                          fontWeight: "600",
                          color: getStatusTextColor(match.status),
                        }}
                      >
                        {getStatusLabel(match.status)}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Skills */}
              {match.matched_user_skills &&
                match.matched_user_skills.length > 0 && (
                  <View style={{ marginBottom: 16 }}>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: "600",
                        color: "#374151",
                        marginBottom: 8,
                      }}
                    >
                      Compétences
                    </Text>
                    <View style={{ flexDirection: "row", flexWrap: "wrap" }}>
                      {match.matched_user_skills
                        .slice(0, 4)
                        .map((skill, index) => (
                          <View
                            key={index}
                            style={{
                              backgroundColor: "#DBEAFE",
                              paddingHorizontal: 8,
                              paddingVertical: 4,
                              borderRadius: 8,
                              marginRight: 8,
                              marginBottom: 4,
                            }}
                          >
                            <Text style={{ fontSize: 12, color: "#1E40AF" }}>
                              {skill}
                            </Text>
                          </View>
                        ))}
                      {match.matched_user_skills.length > 4 && (
                        <View
                          style={{
                            backgroundColor: "#F3F4F6",
                            paddingHorizontal: 8,
                            paddingVertical: 4,
                            borderRadius: 8,
                            marginBottom: 4,
                          }}
                        >
                          <Text style={{ fontSize: 12, color: "#6B7280" }}>
                            +{match.matched_user_skills.length - 4} autres
                          </Text>
                        </View>
                      )}
                    </View>
                  </View>
                )}

              {/* AI Reasoning */}
              {match.ai_reasoning && (
                <View style={{ marginBottom: 16 }}>
                  <Text
                    style={{
                      fontSize: 14,
                      fontWeight: "600",
                      color: "#374151",
                      marginBottom: 8,
                    }}
                  >
                    Pourquoi ce match ?
                  </Text>
                  <View
                    style={{
                      backgroundColor: "#F9FAFB",
                      padding: 12,
                      borderRadius: 8,
                    }}
                  >
                    <Text
                      style={{ fontSize: 14, color: "#6B7280", lineHeight: 20 }}
                    >
                      {match.ai_reasoning}
                    </Text>
                  </View>
                </View>
              )}

              {/* Actions */}
              {match.status === "pending" && (
                <View style={{ flexDirection: "row", gap: 12 }}>
                  <TouchableOpacity
                    onPress={() => handleMatchAction(match.id, "accepted")}
                    disabled={updateMatchMutation.isLoading}
                    style={{
                      flex: 1,
                      backgroundColor: updateMatchMutation.isLoading
                        ? "#86EFAC"
                        : "#10B981",
                      paddingVertical: 12,
                      borderRadius: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <CheckCircle size={16} color="white" />
                    <Text
                      style={{
                        color: "white",
                        fontSize: 14,
                        fontWeight: "600",
                        marginLeft: 6,
                      }}
                    >
                      Accepter
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    onPress={() => handleMatchAction(match.id, "declined")}
                    disabled={updateMatchMutation.isLoading}
                    style={{
                      flex: 1,
                      backgroundColor: updateMatchMutation.isLoading
                        ? "#FCA5A5"
                        : "#EF4444",
                      paddingVertical: 12,
                      borderRadius: 12,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <XCircle size={16} color="white" />
                    <Text
                      style={{
                        color: "white",
                        fontSize: 14,
                        fontWeight: "600",
                        marginLeft: 6,
                      }}
                    >
                      Refuser
                    </Text>
                  </TouchableOpacity>
                </View>
              )}

              {match.status === "accepted" && (
                <TouchableOpacity
                  style={{
                    backgroundColor: "#2563EB",
                    paddingVertical: 12,
                    borderRadius: 12,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <MessageCircle size={16} color="white" />
                  <Text
                    style={{
                      color: "white",
                      fontSize: 14,
                      fontWeight: "600",
                      marginLeft: 6,
                    }}
                  >
                    Contacter
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          ))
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
            <Heart size={48} color="#9CA3AF" style={{ marginBottom: 16 }} />
            <Text
              style={{
                fontSize: 18,
                fontWeight: "600",
                color: "#111827",
                marginBottom: 8,
                textAlign: "center",
              }}
            >
              Aucun match pour le moment
            </Text>
            <Text
              style={{
                fontSize: 14,
                color: "#6B7280",
                marginBottom: 24,
                textAlign: "center",
              }}
            >
              Cliquez sur "Générer des matches" pour découvrir vos
              correspondances parfaites !
            </Text>
            <TouchableOpacity
              onPress={handleGenerateMatches}
              disabled={generateMatchesMutation.isLoading}
              style={{
                backgroundColor: generateMatchesMutation.isLoading
                  ? "#93C5FD"
                  : "#2563EB",
                paddingVertical: 12,
                paddingHorizontal: 24,
                borderRadius: 12,
              }}
            >
              <Text style={{ color: "white", fontSize: 14, fontWeight: "600" }}>
                Générer mes premiers matches
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>
    </View>
  );
}
