const fr = {
  common: {
    save: "Enregistrer les modifications",
    cancel: "Annuler",
    edit: "Modifier",
    delete: "Supprimer",
    activate: "Activer",
    deactivate: "Désactiver",
    close: "Fermer",
    search: "Rechercher",
    export: "Exporter",
    download: "Télécharger",
    loading: "Chargement...",
    saving: "Enregistrement...",
    online: "En ligne",
    offline: "Hors ligne",
    active: "Actif",
    inactive: "Inactif",
    yes: "Oui",
    no: "Non",
    back: "Retour",
    next: "Suivant",
    confirm: "Confirmer",
  },

  language: {
    label: "Langue",
    french: "Français",
    english: "English",
    arabic: "العربية",
    changed: "Langue modifiée",
  },

  navigation: {
    dashboard: "Tableau de bord",
    monitoring: "Veille intelligente",
    investigations: "Investigations IA",
    sources: "Sources surveillées",
    publicPortal: "Portail public",
    administration: "Administration",
    settings: "Paramètres",
    logout: "Déconnexion",
  },

  header: {
    submitFact: "Soumettre un fait",
    notifications: "Notifications",
    profile: "Profil",
  },

  settings: {
    title: "Paramètres & profil",
    subtitle: "Gérez vos informations et préférences de travail.",

    profile: "Profil",
    notifications: "Notifications",
    language: "Langue",
    security: "Sécurité",
    preferences: "Préférences",

    profileTitle: "Informations personnelles & professionnelles",
    fullName: "Nom complet",
    email: "Adresse email",
    organization: "Organisation / Média",
    phone: "Téléphone",
    bio: "Biographie",
    profilePhoto: "Photo de profil",
    changePhoto: "Changer la photo",
    removePhoto: "Supprimer la photo",

    verifiedAccount: "Compte Vérifié",
    role: "Rôle attribué",
    lastLogin: "Dernière connexion",
    authentication: "Authentification",
    securityLevel: "Niveau de sécurité",

    twoFactor: "Authentification à deux facteurs",
    enabled: "Activé",

    saveSuccess: "Vos paramètres ont été enregistrés.",
    photoUpdated: "Photo de profil mise à jour.",
    photoRemoved: "Photo de profil supprimée.",
    invalidPhoto: "Veuillez sélectionner une image JPG, PNG ou WEBP de moins de 5 Mo.",
    invalidName: "Veuillez saisir votre nom complet.",
    invalidEmail: "Veuillez saisir une adresse email valide.",
    invalidOrganization: "Veuillez saisir votre organisation.",

    exportProfile: "Exporter la fiche",
    logout: "Déconnexion",
    changePassword: "Modifier le mot de passe",
  },

  dashboard: {
    title: "Tableau de bord global",
    subtitle: "Vue d'ensemble des activités de monitoring et d'investigation.",
    last24h: "Dernières 24h",
    last7days: "7 derniers jours",
    last30days: "30 derniers jours",

    analyzedContent: "Contenus analysés",
    suspiciousContent: "Contenus suspects",
    activeAlerts: "Alertes actives",
    averageConfidence: "Confiance IA moy.",

    latestAlerts: "Dernières alertes",
    recentReports: "Rapports récents",
    activeSources: "Sources actives",
    analyze: "Analyser",
  },

  monitoring: {
    title: "Veille intelligente",
    activeMonitoring: "Monitoring actif en temps réel",
    sourcesMonitored: "sources surveillées au Tchad",
    filters: "Filtres",
    all: "Tous",
    exportData: "Exporter les données",
    trends: "Détection de tendances",
    realtimeFeed: "Flux en temps réel",
  },

  investigations: {
    title: "Atelier d'Investigations IA & Fact-Checking",
    subtitle: "Analysez, vérifiez et documentez les contenus suspects.",
    operational: "API opérationnelle",
    textAnalysis: "Analyse textuelle & URLs",
    deepfake: "Empreinte vocale & Deepfake",
    ocr: "OCR & Documents officiels",
    digitalTree: "Arbre de filiation numérique",
    analyze: "Lancer l'analyse IA",
    clear: "Effacer",
  },

  sources: {
    title: "Sources surveillées & connecteurs d'acquisition",
    subtitle: "Centralisez les canaux suivis par SaoCheck.AI.",
    newSource: "Lier une nouvelle source",
    activeConnectors: "Connecteurs actifs",
    messagesPerHour: "Messages / H",
    alerts: "Alertes",
    reliability: "Fiabilité",
    connected: "Connectée",
    synchronizing: "Synchronisation...",
  },

  submission: {
  title: "Soumettre un fait à vérifier",
  subtitle: "Observatoire citoyen de fact-checking au Tchad",
  titleLabel: "Titre du fait :",
  titlePlaceholder: "Ex. Une nouvelle mesure a été annoncée...",
  descriptionLabel: "Description du fait :",
  descriptionPlaceholder:
    "Expliquez pourquoi cette information doit être vérifiée et fournissez suffisamment de contexte...",
  urlLabel: "URL de la publication :",
  categoryLabel: "Catégorie :",
  submit: "Envoyer pour vérification",
  requiredFields:
    "Le titre et la description sont obligatoires.",
  info:
    "Les soumissions sont traitées par nos analystes avec un délai de réponse priorisé selon le niveau de viralité et de risque identifié.",
  categories: {
    politics: "Politique",
    economy: "Économie",
    education: "Éducation",
    security: "Sécurité",
    health: "Santé",
    other: "Autre",
  },
},

submissionConfirmation: {
  title: "Demande envoyée avec succès !",
  message:
    "Votre soumission a été transmise à l’équipe de vérification. Vous recevrez une notification dès que la vérification sera complétée.",
  messageWithTitle:
    "Votre signalement « {title} » a été transmis à l’équipe de vérification. Vous recevrez une notification dès que la vérification sera complétée.",
  dashboard: "Retour au tableau de bord",
  another: "Soumettre un autre fait",
},

sourceLink: {
  title: "Lier une Nouvelle Source d'Information",
  subtitle:
    "Configuration du connecteur d'acquisition pour SaoCheck AI",
  channel: "Type de canal / plateforme :",
  name: "Nom de la source : *",
  namePlaceholder:
    "Ex : Radio Tchad FM 94.0, N'Djamena Info RSS, Canal Telegram Sécurité...",
  url: "Lien URL, handle ou identifiant de canal :",
  urlPlaceholder:
    "Ex : https://x.com/search?q=%23Tchad ou https://t.me/mon_canal",
  category: "Catégorie d'information :",
  region: "Province / région du Tchad :",
  frequency: "Fréquence de synchronisation IA :",
  token: "Jeton d'accès API / Bot Token (optionnel) :",
  tokenPlaceholder:
    "Bearer token, Bot token ou API Key...",
  test: "Tester le connecteur",
  submit: "Lier & activer la source",
  requiredName: "Le nom de la source est obligatoire.",
  testSuccess:
    "Test du connecteur effectué. La configuration peut maintenant être activée.",
  channels: {
    twitter: "Twitter / X (Stream API / Hashtag / Compte)",
    facebook: "Facebook (Page publique)",
    telegram: "Telegram (Canal public)",
    rss: "Flux RSS d'actualité",
  },
  categories: {
    politicsSecurity: "Politique & Sécurité",
    economy: "Économie & Finances",
    health: "Santé publique",
    societyEducation: "Société & Éducation",
  },
  regions: {
    national: "National (Tchad)",
  },
  frequencies: {
    realtime: "Temps réel (WebSocket Direct)",
    fifteenMinutes: "Toutes les 15 minutes",
    hourly: "Toutes les heures",
    daily: "Quotidiennement (Minuit)",
  },
},

sourceConfirmation: {
  title: "Source liée et activée !",
  message:
    "Le connecteur est désormais opérationnel. Les flux d'informations sont synchronisés en temps réel avec la plateforme.",
  messageWithName:
    "La source « {name} » est désormais liée et activée. Les flux d'informations sont synchronisés avec la plateforme.",
  manage: "Gérer les sources",
  another: "Configurer une autre source",
},

  administration: {
    title: "Console d'administration",
    subtitle: "Contrôle centralisé des accès, de la configuration IA et de la sécurité SaoCheck.AI.",
    systemOnline: "Système en ligne",
    synchronize: "Synchroniser",
    users: "Gestion des utilisateurs",
    roles: "Gestion des rôles",
    keywords: "Mots-clés surveillés",
    aiConfiguration: "Configuration IA",
    alertSettings: "Paramètres des alertes",
    apiIntegrations: "Intégrations API",
    addUser: "Ajouter",
    directory: "Annuaire des utilisateurs",
    user: "Utilisateur",
    assignedRole: "Rôle attribué",
    status: "Statut",
    lastConnection: "Dernière connexion",
    actions: "Actions",
  },

  public: {
    home: "Accueil",
    verifications: "Vérifications",
    about: "À propos",
    contact: "Contact",
  },
};

export default fr;