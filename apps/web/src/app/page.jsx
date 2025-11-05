"use client";

import React, { useState } from "react";
import {
  Users,
  Brain,
  Heart,
  Briefcase,
  GraduationCap,
  Code,
  ArrowRight,
  Star,
  CheckCircle,
} from "lucide-react";

export default function HomePage() {
  const [selectedType, setSelectedType] = useState("mentor");

  const userTypes = [
    {
      id: "mentor",
      title: "Mentor",
      description: "Partagez votre expertise et guidez les autres",
      icon: Users,
      color: "bg-blue-500",
      examples: ["Senior Developer", "Chef d'équipe", "Expert métier"],
    },
    {
      id: "mentee",
      title: "Mentoré",
      description: "Apprenez auprès d'experts expérimentés",
      icon: GraduationCap,
      color: "bg-green-500",
      examples: ["Junior Developer", "Étudiant", "Reconversion"],
    },
    {
      id: "tutor",
      title: "Tuteur",
      description: "Enseignez et transmettez vos connaissances",
      icon: Brain,
      color: "bg-purple-500",
      examples: ["Professeur", "Formateur", "Expert technique"],
    },
    {
      id: "learner",
      title: "Apprenant",
      description: "Développez de nouvelles compétences",
      icon: Code,
      color: "bg-orange-500",
      examples: ["Étudiant", "Professionnel", "Autodidacte"],
    },
    {
      id: "employer",
      title: "Employeur",
      description: "Trouvez les talents parfaits pour votre équipe",
      icon: Briefcase,
      color: "bg-red-500",
      examples: ["Startup", "PME", "Grande entreprise"],
    },
    {
      id: "candidate",
      title: "Candidat",
      description: "Découvrez des opportunités qui vous correspondent",
      icon: Heart,
      color: "bg-pink-500",
      examples: ["Développeur", "Designer", "Chef de projet"],
    },
  ];

  const features = [
    {
      icon: Brain,
      title: "IA Intelligente",
      description:
        "Notre algorithme d'IA analyse vos compétences, intérêts et objectifs pour vous proposer les meilleures correspondances.",
    },
    {
      icon: Users,
      title: "Matching Précis",
      description:
        "Mise en relation basée sur la compatibilité des profils, la géolocalisation et la disponibilité.",
    },
    {
      icon: CheckCircle,
      title: "Suivi Personnalisé",
      description:
        "Accompagnement tout au long de votre parcours avec des outils de communication intégrés.",
    },
  ];

  const stats = [
    { number: "10K+", label: "Utilisateurs actifs" },
    { number: "5K+", label: "Matches réussis" },
    { number: "95%", label: "Taux de satisfaction" },
    { number: "24h", label: "Temps de réponse moyen" },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-2">
              <Brain className="h-8 w-8 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">ConnectAI</span>
            </div>
            <div className="flex items-center space-x-4">
              <button className="text-gray-600 hover:text-gray-900 px-3 py-2 rounded-md text-sm font-medium">
                Connexion
              </button>
              <button className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md text-sm font-medium">
                S'inscrire
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Trouvez votre
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              {" "}
              match parfait{" "}
            </span>
            grâce à l'IA
          </h1>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Plateforme intelligente de mise en relation automatique entre
            mentors, tuteurs, employeurs et candidats. Notre IA analyse vos
            profils pour créer des connexions significatives.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a
              href="/create-profile"
              className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg text-lg font-medium flex items-center justify-center"
            >
              Commencer maintenant
              <ArrowRight className="ml-2 h-5 w-5" />
            </a>
            <a
              href="/dashboard"
              className="border border-gray-300 hover:border-gray-400 text-gray-700 px-8 py-3 rounded-lg text-lg font-medium"
            >
              Voir la démo
            </a>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl md:text-4xl font-bold text-blue-600 mb-2">
                  {stat.number}
                </div>
                <div className="text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* User Types Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Qui êtes-vous ?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Choisissez votre profil pour découvrir comment notre plateforme
              peut vous aider
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {userTypes.map((type) => {
              const IconComponent = type.icon;
              return (
                <div
                  key={type.id}
                  className={`p-6 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                    selectedType === type.id
                      ? "border-blue-500 bg-blue-50 shadow-lg"
                      : "border-gray-200 bg-white hover:border-gray-300 hover:shadow-md"
                  }`}
                  onClick={() => setSelectedType(type.id)}
                >
                  <div
                    className={`w-12 h-12 ${type.color} rounded-lg flex items-center justify-center mb-4`}
                  >
                    <IconComponent className="h-6 w-6 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">
                    {type.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{type.description}</p>
                  <div className="space-y-1">
                    {type.examples.map((example, index) => (
                      <div
                        key={index}
                        className="text-sm text-gray-500 flex items-center"
                      >
                        <div className="w-1 h-1 bg-gray-400 rounded-full mr-2"></div>
                        {example}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-gray-50 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Comment ça marche ?
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Notre technologie d'IA avancée analyse et met en relation les
              profils de manière intelligente
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <div
                  key={index}
                  className="bg-white p-8 rounded-xl shadow-sm border border-gray-100"
                >
                  <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center mb-6">
                    <IconComponent className="h-8 w-8 text-blue-600" />
                  </div>
                  <h3 className="text-xl font-semibold text-gray-900 mb-4">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600">{feature.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-6">
            Prêt à trouver votre match parfait ?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Rejoignez des milliers d'utilisateurs qui ont déjà trouvé leur
            mentor, tuteur ou opportunité idéale
          </p>
          <button className="bg-white hover:bg-gray-100 text-blue-600 px-8 py-3 rounded-lg text-lg font-medium">
            Créer mon profil gratuitement
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-1 md:col-span-2">
              <div className="flex items-center space-x-2 mb-4">
                <Brain className="h-8 w-8 text-blue-400" />
                <span className="text-xl font-bold">ConnectAI</span>
              </div>
              <p className="text-gray-400 max-w-md">
                La plateforme intelligente qui révolutionne la mise en relation
                professionnelle grâce à l'intelligence artificielle.
              </p>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Plateforme</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#" className="hover:text-white">
                    Comment ça marche
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Tarifs
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Témoignages
                  </a>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-lg font-semibold mb-4">Support</h3>
              <ul className="space-y-2 text-gray-400">
                <li>
                  <a href="#" className="hover:text-white">
                    Centre d'aide
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Contact
                  </a>
                </li>
                <li>
                  <a href="#" className="hover:text-white">
                    Confidentialité
                  </a>
                </li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 ConnectAI. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
