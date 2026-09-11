const en = {
  common: {
    save: "Save changes",
    cancel: "Cancel",
    edit: "Edit",
    delete: "Delete",
    activate: "Activate",
    deactivate: "Deactivate",
    close: "Close",
    search: "Search",
    export: "Export",
    download: "Download",
    loading: "Loading...",
    saving: "Saving...",
    online: "Online",
    offline: "Offline",
    active: "Active",
    inactive: "Inactive",
    yes: "Yes",
    no: "No",
    back: "Back",
    next: "Next",
    confirm: "Confirm",
  },

  language: {
    label: "Language",
    french: "Français",
    english: "English",
    arabic: "العربية",
    changed: "Language changed",
  },

  navigation: {
    dashboard: "Dashboard",
    monitoring: "Intelligent Monitoring",
    investigations: "AI Investigations",
    sources: "Monitored Sources",
    publicPortal: "Public Portal",
    administration: "Administration",
    settings: "Settings",
    logout: "Log out",
  },

  header: {
    submitFact: "Submit a fact",
    notifications: "Notifications",
    profile: "Profile",
  },

  settings: {
    title: "Settings & profile",
    subtitle: "Manage your information and work preferences.",

    profile: "Profile",
    notifications: "Notifications",
    language: "Language",
    security: "Security",
    preferences: "Preferences",

    profileTitle: "Personal & professional information",
    fullName: "Full name",
    email: "Email address",
    organization: "Organization / Media",
    phone: "Phone",
    bio: "Biography",
    profilePhoto: "Profile photo",
    changePhoto: "Change photo",
    removePhoto: "Remove photo",

    verifiedAccount: "Verified Account",
    role: "Assigned role",
    lastLogin: "Last login",
    authentication: "Authentication",
    securityLevel: "Security level",

    twoFactor: "Two-factor authentication",
    enabled: "Enabled",

    saveSuccess: "Your settings have been saved.",
    photoUpdated: "Profile photo updated.",
    photoRemoved: "Profile photo removed.",
    invalidPhoto: "Please select a JPG, PNG or WEBP image smaller than 5 MB.",
    invalidName: "Please enter your full name.",
    invalidEmail: "Please enter a valid email address.",
    invalidOrganization: "Please enter your organization.",

    exportProfile: "Export profile",
    logout: "Log out",
    changePassword: "Change password",
  },

  dashboard: {
    title: "Global Dashboard",
    subtitle: "Overview of monitoring and investigation activities.",
    last24h: "Last 24 hours",
    last7days: "Last 7 days",
    last30days: "Last 30 days",

    analyzedContent: "Content analyzed",
    suspiciousContent: "Suspicious content",
    activeAlerts: "Active alerts",
    averageConfidence: "Average AI confidence",

    latestAlerts: "Latest alerts",
    recentReports: "Recent reports",
    activeSources: "Active sources",
    analyze: "Analyze",
  },

  monitoring: {
    title: "Intelligent Monitoring",
    activeMonitoring: "Real-time monitoring active",
    sourcesMonitored: "sources monitored in Chad",
    filters: "Filters",
    all: "All",
    exportData: "Export data",
    trends: "Trend detection",
    realtimeFeed: "Real-time feed",
  },

  investigations: {
    title: "AI Investigation & Fact-Checking Workshop",
    subtitle: "Analyze, verify and document suspicious content.",
    operational: "API operational",
    textAnalysis: "Text & URL Analysis",
    deepfake: "Voice & Deepfake Analysis",
    ocr: "OCR & Official Documents",
    digitalTree: "Digital Provenance Tree",
    analyze: "Run AI analysis",
    clear: "Clear",
  },

  sources: {
    title: "Monitored Sources & Acquisition Connectors",
    subtitle: "Centralize the channels monitored by SaoCheck.AI.",
    newSource: "Link a new source",
    activeConnectors: "Active connectors",
    messagesPerHour: "Messages / H",
    alerts: "Alerts",
    reliability: "Reliability",
    connected: "Connected",
    synchronizing: "Synchronizing...",
  },

  administration: {
    title: "Administration Console",
    subtitle: "Centralized control of access, AI configuration and SaoCheck.AI security.",
    systemOnline: "System online",
    synchronize: "Synchronize",
    users: "User management",
    roles: "Role management",
    keywords: "Monitored keywords",
    aiConfiguration: "AI configuration",
    alertSettings: "Alert settings",
    apiIntegrations: "API integrations",
    addUser: "Add",
    directory: "User directory",
    user: "User",
    assignedRole: "Assigned role",
    status: "Status",
    lastConnection: "Last connection",
    actions: "Actions",
  },

  submission: {
  title: "Submit a fact for verification",
  subtitle: "Citizen fact-checking observatory in Chad",
  titleLabel: "Fact title:",
  titlePlaceholder: "E.g. A new measure has been announced...",
  descriptionLabel: "Fact description:",
  descriptionPlaceholder:
    "Explain why this information should be verified and provide enough context...",
  urlLabel: "Publication URL:",
  categoryLabel: "Category:",
  submit: "Submit for verification",
  requiredFields:
    "The title and description are required.",
  info:
    "Submissions are reviewed by our analysts with response priority based on the identified level of virality and risk.",
  categories: {
    politics: "Politics",
    economy: "Economy",
    education: "Education",
    security: "Security",
    health: "Health",
    other: "Other",
  },
},

submissionConfirmation: {
  title: "Request sent successfully!",
  message:
    "Your submission has been forwarded to the verification team. You will receive a notification once the verification is complete.",
  messageWithTitle:
    "Your report “{title}” has been forwarded to the verification team. You will receive a notification once the verification is complete.",
  dashboard: "Back to dashboard",
  another: "Submit another fact",
},

sourceLink: {
  title: "Link a New Information Source",
  subtitle:
    "Configure the acquisition connector for SaoCheck AI",
  channel: "Channel / platform type:",
  name: "Source name: *",
  namePlaceholder:
    "E.g. Radio Tchad FM 94.0, N'Djamena Info RSS, Security Telegram Channel...",
  url: "URL, handle or channel identifier:",
  urlPlaceholder:
    "E.g. https://x.com/search?q=%23Chad or https://t.me/my_channel",
  category: "Information category:",
  region: "Chad province / region:",
  frequency: "AI synchronization frequency:",
  token: "API access token / Bot Token (optional):",
  tokenPlaceholder:
    "Bearer token, Bot token or API Key...",
  test: "Test connector",
  submit: "Link & activate source",
  requiredName: "The source name is required.",
  testSuccess:
    "Connector test completed. The configuration can now be activated.",
  channels: {
    twitter: "Twitter / X (Stream API / Hashtag / Account)",
    facebook: "Facebook (Public Page)",
    telegram: "Telegram (Public Channel)",
    rss: "News RSS Feed",
  },
  categories: {
    politicsSecurity: "Politics & Security",
    economy: "Economy & Finance",
    health: "Public Health",
    societyEducation: "Society & Education",
  },
  regions: {
    national: "National (Chad)",
  },
  frequencies: {
    realtime: "Real-time (Direct WebSocket)",
    fifteenMinutes: "Every 15 minutes",
    hourly: "Every hour",
    daily: "Daily (Midnight)",
  },
},

sourceConfirmation: {
  title: "Source linked and activated!",
  message:
    "The connector is now operational. Information feeds are synchronized in real time with the platform.",
  messageWithName:
    "The source “{name}” has been linked and activated. Information feeds are now synchronized with the platform.",
  manage: "Manage sources",
  another: "Configure another source",
},

  public: {
    home: "Home",
    verifications: "Verifications",
    about: "About",
    contact: "Contact",
  },
};

export default en;