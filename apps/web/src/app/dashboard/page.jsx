"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  Users,
  Brain,
  Heart,
  MessageCircle,
  Settings,
  Search,
  Filter,
  Star,
  MapPin,
  Clock,
  CheckCircle,
  XCircle,
  Sparkles,
} from "lucide-react";

export default function DashboardPage() {
  const [activeTab, setActiveTab] = useState("matches");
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
  const { data: matchesData, isLoading: matchesLoading } = useQuery({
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

  const getMatchTypeLabel = (matchType) => {
    const labels = {
      mentor_mentee: "Mentorat",
      tutor_learner: "Tutorat",
      employer_candidate: "Recrutement",
      project_team: "Équipe projet",
    };
    return labels[matchType] || matchType;
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: "bg-yellow-100 text-yellow-800",
      accepted: "bg-green-100 text-green-800",
      declined: "bg-red-100 text-red-800",
      active: "bg-blue-100 text-blue-800",
      completed: "bg-gray-100 text-gray-800",
    };
    return colors[status] || "bg-gray-100 text-gray-800";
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

  const tabs = [
    { id: "matches", label: "Mes Matches", icon: Heart },
    { id: "profile", label: "Mon Profil", icon: Users },
    { id: "messages", label: "Messages", icon: MessageCircle },
    { id: "settings", label: "Paramètres", icon: Settings },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">ConnectAI</span>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-600">
                Bonjour, {userProfile?.name || "Utilisateur"}
              </div>
              <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                <span className="text-white text-sm font-medium">
                  {userProfile?.name?.charAt(0) || "U"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <div className="lg:w-64">
            <nav className="bg-white rounded-lg shadow-sm border p-4">
              <div className="space-y-2">
                {tabs.map((tab) => {
                  const IconComponent = tab.icon;
                  return (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`w-full flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                        activeTab === tab.id
                          ? "bg-blue-50 text-blue-700 border-r-2 border-blue-700"
                          : "text-gray-600 hover:text-gray-900 hover:bg-gray-50"
                      }`}
                    >
                      <IconComponent className="h-5 w-5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </nav>
          </div>

          {/* Main Content */}
          <div className="flex-1">
            {activeTab === "matches" && (
              <div className="space-y-6">
                {/* Header with Generate Button */}
                <div className="bg-white rounded-lg shadow-sm border p-6">
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h1 className="text-2xl font-bold text-gray-900">
                        Mes Matches
                      </h1>
                      <p className="text-gray-600">
                        Découvrez vos correspondances générées par l'IA
                      </p>
                    </div>
                    <button
                      onClick={handleGenerateMatches}
                      disabled={generateMatchesMutation.isLoading}
                      className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg font-medium flex items-center space-x-2"
                    >
                      <Sparkles className="h-5 w-5" />
                      <span>
                        {generateMatchesMutation.isLoading
                          ? "Génération..."
                          : "Générer des matches"}
                      </span>
                    </button>
                  </div>
                </div>

                {/* Matches List */}
                <div className="space-y-4">
                  {matchesLoading ? (
                    <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                      <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                      <p className="text-gray-600 mt-4">
                        Chargement des matches...
                      </p>
                    </div>
                  ) : matchesData?.matches?.length > 0 ? (
                    matchesData.matches.map((match) => (
                      <div
                        key={match.id}
                        className="bg-white rounded-lg shadow-sm border p-6"
                      >
                        <div className="flex flex-col lg:flex-row gap-6">
                          {/* User Info */}
                          <div className="flex-1">
                            <div className="flex items-start justify-between mb-4">
                              <div className="flex items-center space-x-4">
                                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                  <span className="text-white text-xl font-bold">
                                    {match.matched_user_name?.charAt(0) || "U"}
                                  </span>
                                </div>
                                <div>
                                  <h3 className="text-xl font-semibold text-gray-900">
                                    {match.matched_user_name}
                                  </h3>
                                  <p className="text-gray-600 capitalize">
                                    {match.matched_user_type}
                                  </p>
                                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                                    {match.matched_user_location && (
                                      <div className="flex items-center space-x-1">
                                        <MapPin className="h-4 w-4" />
                                        <span>
                                          {match.matched_user_location}
                                        </span>
                                      </div>
                                    )}
                                    <div className="flex items-center space-x-1">
                                      <Star className="h-4 w-4 text-yellow-500" />
                                      <span>
                                        {(
                                          match.compatibility_score * 100
                                        ).toFixed(0)}
                                        % compatible
                                      </span>
                                    </div>
                                  </div>
                                </div>
                              </div>
                              <div className="flex flex-col items-end space-y-2">
                                <span
                                  className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(match.status)}`}
                                >
                                  {getStatusLabel(match.status)}
                                </span>
                                <span className="text-xs text-gray-500">
                                  {getMatchTypeLabel(match.match_type)}
                                </span>
                              </div>
                            </div>

                            {/* Skills */}
                            {match.matched_user_skills &&
                              match.matched_user_skills.length > 0 && (
                                <div className="mb-4">
                                  <h4 className="text-sm font-medium text-gray-700 mb-2">
                                    Compétences
                                  </h4>
                                  <div className="flex flex-wrap gap-2">
                                    {match.matched_user_skills
                                      .slice(0, 5)
                                      .map((skill, index) => (
                                        <span
                                          key={index}
                                          className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-md"
                                        >
                                          {skill}
                                        </span>
                                      ))}
                                    {match.matched_user_skills.length > 5 && (
                                      <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-md">
                                        +{match.matched_user_skills.length - 5}{" "}
                                        autres
                                      </span>
                                    )}
                                  </div>
                                </div>
                              )}

                            {/* AI Reasoning */}
                            {match.ai_reasoning && (
                              <div className="mb-4">
                                <h4 className="text-sm font-medium text-gray-700 mb-2">
                                  Pourquoi ce match ?
                                </h4>
                                <p className="text-sm text-gray-600 bg-gray-50 p-3 rounded-md">
                                  {match.ai_reasoning}
                                </p>
                              </div>
                            )}
                          </div>

                          {/* Actions */}
                          {match.status === "pending" && (
                            <div className="lg:w-48 flex lg:flex-col gap-3">
                              <button
                                onClick={() =>
                                  handleMatchAction(match.id, "accepted")
                                }
                                disabled={updateMatchMutation.isLoading}
                                className="flex-1 lg:flex-none bg-green-600 hover:bg-green-700 disabled:bg-green-400 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center space-x-2"
                              >
                                <CheckCircle className="h-4 w-4" />
                                <span>Accepter</span>
                              </button>
                              <button
                                onClick={() =>
                                  handleMatchAction(match.id, "declined")
                                }
                                disabled={updateMatchMutation.isLoading}
                                className="flex-1 lg:flex-none bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center space-x-2"
                              >
                                <XCircle className="h-4 w-4" />
                                <span>Refuser</span>
                              </button>
                            </div>
                          )}

                          {match.status === "accepted" && (
                            <div className="lg:w-48">
                              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium flex items-center justify-center space-x-2">
                                <MessageCircle className="h-4 w-4" />
                                <span>Contacter</span>
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="bg-white rounded-lg shadow-sm border p-8 text-center">
                      <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h3 className="text-lg font-medium text-gray-900 mb-2">
                        Aucun match pour le moment
                      </h3>
                      <p className="text-gray-600 mb-6">
                        Cliquez sur "Générer des matches" pour découvrir vos
                        correspondances parfaites !
                      </p>
                      <button
                        onClick={handleGenerateMatches}
                        disabled={generateMatchesMutation.isLoading}
                        className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white px-6 py-2 rounded-lg font-medium"
                      >
                        Générer mes premiers matches
                      </button>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "profile" && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">
                  Mon Profil
                </h1>
                {userProfile ? (
                  <div className="space-y-6">
                    <div className="flex items-center space-x-6">
                      <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                        <span className="text-white text-3xl font-bold">
                          {userProfile.name?.charAt(0) || "U"}
                        </span>
                      </div>
                      <div>
                        <h2 className="text-2xl font-bold text-gray-900">
                          {userProfile.name}
                        </h2>
                        <p className="text-gray-600 capitalize">
                          {userProfile.user_type}
                        </p>
                        <p className="text-gray-500">{userProfile.email}</p>
                      </div>
                    </div>

                    {userProfile.bio && (
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Bio
                        </h3>
                        <p className="text-gray-600">{userProfile.bio}</p>
                      </div>
                    )}

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {userProfile.skills && userProfile.skills.length > 0 && (
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900 mb-3">
                            Compétences
                          </h3>
                          <div className="flex flex-wrap gap-2">
                            {userProfile.skills.map((skill, index) => (
                              <span
                                key={index}
                                className="px-3 py-1 bg-blue-100 text-blue-800 text-sm rounded-md"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      {userProfile.interests &&
                        userProfile.interests.length > 0 && (
                          <div>
                            <h3 className="text-lg font-semibold text-gray-900 mb-3">
                              Centres d'intérêt
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {userProfile.interests.map((interest, index) => (
                                <span
                                  key={index}
                                  className="px-3 py-1 bg-green-100 text-green-800 text-sm rounded-md"
                                >
                                  {interest}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      {userProfile.experience_level && (
                        <div>
                          <span className="font-medium text-gray-700">
                            Niveau d'expérience:
                          </span>
                          <p className="text-gray-600 capitalize">
                            {userProfile.experience_level}
                          </p>
                        </div>
                      )}
                      {userProfile.location && (
                        <div>
                          <span className="font-medium text-gray-700">
                            Localisation:
                          </span>
                          <p className="text-gray-600">
                            {userProfile.location}
                          </p>
                        </div>
                      )}
                      {userProfile.availability && (
                        <div>
                          <span className="font-medium text-gray-700">
                            Disponibilité:
                          </span>
                          <p className="text-gray-600 capitalize">
                            {userProfile.availability}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="text-gray-600 mt-4">
                      Chargement du profil...
                    </p>
                  </div>
                )}
              </div>
            )}

            {activeTab === "messages" && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">
                  Messages
                </h1>
                <div className="text-center py-12">
                  <MessageCircle className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Aucun message pour le moment
                  </h3>
                  <p className="text-gray-600">
                    Vos conversations avec vos matches apparaîtront ici.
                  </p>
                </div>
              </div>
            )}

            {activeTab === "settings" && (
              <div className="bg-white rounded-lg shadow-sm border p-6">
                <h1 className="text-2xl font-bold text-gray-900 mb-6">
                  Paramètres
                </h1>
                <div className="text-center py-12">
                  <Settings className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Paramètres à venir
                  </h3>
                  <p className="text-gray-600">
                    Les options de configuration seront bientôt disponibles.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
