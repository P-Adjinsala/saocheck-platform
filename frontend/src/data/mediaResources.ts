import { useMemo } from "react";
import type { ContentBlock } from "../components/public/ContentPageLayout";
import { ROUTES } from "../constants/editorial";
import { useLanguage } from "../context/LanguageContext";
import type { Language } from "../i18n";
import type { Localized } from "../i18n/localized";
import {
  RESOURCE_TYPES,
  usePublishedPublication,
  usePublishedPublications,
  type PublicPublication,
  type PublicPublicationCard,
  type PublicResourceBlock,
} from "../services/publicPublications";

// Guides d'éducation aux médias et à l'information (cahier : rubrique EMI).
// Les intitulés suivent les sous-rubriques du cahier ; les textes sont des guides pratiques
// rédigés pour SaoCheck et à faire valider par l'équipe éditoriale avant publication.

export type MediaCategory = "comprendre" | "verifier" | "se-proteger";

export const MEDIA_CATEGORIES: MediaCategory[] = ["comprendre", "verifier", "se-proteger"];

export const MEDIA_CATEGORY_LABELS: Localized<Record<MediaCategory, string>> = {
  fr: { comprendre: "Comprendre", verifier: "Vérifier", "se-proteger": "Se protéger" },
  en: { comprendre: "Understand", verifier: "Verify", "se-proteger": "Stay safe" },
  ar: { comprendre: "الفهم", verifier: "التحقق", "se-proteger": "الحماية" },
};

/* Données communes à toutes les langues : adresse (slug), rubrique et icône Material Symbols. */
const RESOURCES = [
  { slug: "comprendre-la-desinformation", category: "comprendre", icon: "lightbulb" },
  { slug: "verifier-une-information", category: "verifier", icon: "fact_check" },
  { slug: "verifier-une-image", category: "verifier", icon: "image_search" },
  { slug: "verifier-une-video", category: "verifier", icon: "videocam" },
  { slug: "verifier-une-source", category: "verifier", icon: "travel_explore" },
  { slug: "ia-et-desinformation", category: "se-proteger", icon: "smart_toy" },
  { slug: "reconnaitre-une-manipulation", category: "comprendre", icon: "psychology_alt" },
  { slug: "securite-numerique", category: "se-proteger", icon: "shield" },
] as const satisfies readonly { slug: string; category: MediaCategory; icon: string }[];

type ResourceSlug = (typeof RESOURCES)[number]["slug"];

type ResourceText = {
  title: string;
  description: string; // courte description pour les cartes
  intro: string[];
  blocks: ContentBlock[];
};

export type MediaResource = ResourceText & {
  slug: string; // les guides créés dans le tableau de bord ont leur propre adresse
  category: MediaCategory; // rubrique, utilisée pour les onglets de l'accueil
  icon: string;
};

/* Textes des guides, par langue. TypeScript exige chaque guide dans chaque langue. */
const TEXTS: Localized<Record<ResourceSlug, ResourceText>> = {
  fr: {
    "comprendre-la-desinformation": {
      title: "Comprendre la désinformation",
      description: "Distinguer erreur, rumeur et manipulation, et comprendre comment une fausse information circule.",
      intro: [
        "Toutes les fausses informations ne sont pas diffusées avec l'intention de nuire. Comprendre comment elles naissent et circulent aide à mieux les repérer.",
      ],
      blocks: [
        {
          title: "Erreur, rumeur, manipulation",
          paras: [
            "Une erreur est une information inexacte partagée de bonne foi. Une rumeur circule sans source établie. Une manipulation est une information trompeuse diffusée volontairement pour influencer ou tromper.",
            "Dans les trois cas, le contenu peut être partagé massivement par des personnes qui pensent bien faire.",
          ],
        },
        {
          title: "Pourquoi une fausse information se propage",
          list: {
            items: [
              "elle provoque une émotion forte (peur, colère, indignation) ;",
              "elle arrive par un proche ou un groupe de confiance sur une messagerie ;",
              "elle est courte, spectaculaire et facile à partager ;",
              "elle confirme ce que l'on pense déjà.",
            ],
          },
        },
        {
          title: "Les formes les plus courantes",
          list: {
            items: [
              "un contenu réel présenté dans un autre contexte ;",
              "un document ou une capture d'écran falsifiés ;",
              "une image ou une vidéo modifiées ;",
              "une affirmation exagérée ou qui ne retient qu'une partie des faits ;",
              "une satire prise au sérieux.",
            ],
          },
        },
        {
          title: "Ce que vous pouvez faire",
          paras: ["Avant de partager, marquez une pause et posez-vous trois questions :"],
          list: {
            items: [
              "qui publie cette information, et d'où vient-elle ?",
              "d'autres sources fiables en parlent-elles ?",
              "le contenu est-il récent et présenté dans son contexte ?",
            ],
          },
          after: ["En cas de doute, ne relayez pas, et signalez-nous le contenu."],
        },
      ],
    },
    "verifier-une-information": {
      title: "Vérifier une information",
      description: "Identifier ce qui est affirmé, retrouver la source et chercher les preuves avant de partager.",
      intro: ["Vérifier une information consiste à suivre quelques étapes simples avant de la croire ou de la partager."],
      blocks: [
        {
          title: "1. Identifier ce qui est affirmé",
          paras: [
            "Reformulez l'affirmation en une phrase précise : qui dit quoi, quand et où. Une formulation floue conduit à vérifier autre chose que ce qui circule réellement.",
          ],
        },
        {
          title: "2. Retrouver la source originale",
          paras: [
            "Cherchez la publication, le document ou la déclaration d'origine plutôt qu'une copie, une capture d'écran ou une citation de seconde main.",
          ],
        },
        {
          title: "3. Chercher qui d'autre en parle",
          paras: [
            "Cherchez si des sources fiables et indépendantes rapportent la même information. Une information importante n'est presque jamais relayée par une seule source inconnue.",
          ],
        },
        {
          title: "4. Vérifier la date et le contexte",
          paras: [
            "Une information ancienne est souvent republiée comme si elle était récente. Vérifiez la date de première publication et le lieu concerné.",
          ],
        },
        {
          title: "5. Chercher des preuves",
          paras: [
            "Documents officiels, textes de loi, données publiques, communiqués : privilégiez les éléments que vous pouvez consulter vous-même.",
          ],
          highlight: "Une information n'est pas vraie parce qu'elle est très partagée.",
        },
      ],
    },
    "verifier-une-image": {
      title: "Vérifier une image",
      description: "Utiliser la recherche d'image inversée et les métadonnées pour retrouver l'origine d'une photo.",
      intro: [
        "Une image peut être authentique mais utilisée dans un autre contexte, retouchée, ou entièrement générée. Quelques réflexes permettent d'en retrouver l'origine.",
      ],
      blocks: [
        {
          title: "Faire une recherche d'image inversée",
          paras: [
            "Des outils comme Google Images, Google Lens, TinEye ou Bing Visual Search permettent de retrouver les pages où une image est déjà apparue.",
          ],
          list: {
            intro: "Cherchez en particulier :",
            items: [
              "la première date de publication ;",
              "la légende et le lieu indiqués à l'origine ;",
              "des versions de meilleure qualité, ou non recadrées.",
            ],
          },
        },
        {
          title: "Lire le contexte",
          paras: [
            "Comparez ce que dit la publication avec ce que montre l'image : lieu, saison, vêtements, panneaux, langue des inscriptions, véhicules.",
          ],
        },
        {
          title: "Chercher les signes de retouche",
          paras: [
            "Des détails incohérents (mains, ombres, reflets, texte déformé) peuvent signaler une retouche ou une image générée par intelligence artificielle. Ils ne suffisent jamais à conclure seuls.",
          ],
        },
        {
          title: "Les métadonnées",
          paras: [
            "Les fichiers originaux peuvent contenir la date et le lieu de prise de vue. Mais les réseaux sociaux et les messageries les suppriment souvent : leur absence ne prouve rien.",
          ],
        },
      ],
    },
    "verifier-une-video": {
      title: "Vérifier une vidéo",
      description: "Repérer les montages et les extraits sortis de leur contexte avant de relayer une vidéo.",
      intro: [
        "Une vidéo paraît convaincante, mais elle peut être ancienne, coupée, doublée ou montée. La vérifier demande de retrouver son origine.",
      ],
      blocks: [
        {
          title: "Retrouver la vidéo d'origine",
          paras: [
            "Cherchez des versions plus longues ou plus anciennes. Un extrait de quelques secondes peut changer complètement le sens d'une séquence.",
          ],
        },
        {
          title: "Utiliser des images clés",
          paras: [
            "Capturez quelques images de la vidéo et lancez une recherche d'image inversée pour savoir si ces images ont déjà été publiées.",
          ],
        },
        {
          title: "Chercher des indices sur le lieu et la date",
          list: {
            items: [
              "enseignes, plaques, panneaux, monuments ;",
              "paysage, météo, végétation ;",
              "langue, accents, vêtements ;",
              "éléments visibles qui permettent de situer la scène.",
            ],
          },
        },
        {
          title: "Écouter le son",
          paras: ["Un son ajouté ou doublé peut transformer une scène. Vérifiez qu'il correspond à ce que l'on voit."],
        },
      ],
    },
    "verifier-une-source": {
      title: "Vérifier une source",
      description: "Évaluer l'origine, la fiabilité et la date d'une source avant de lui faire confiance.",
      intro: [
        "La fiabilité d'une information dépend en grande partie de sa source. Une source n'est pas fiable uniquement parce qu'elle semble sérieuse.",
      ],
      blocks: [
        {
          title: "Qui publie ?",
          paras: [
            "Cherchez la page « À propos » du site, le nom de l'auteur et de l'organisation, et leurs coordonnées. Une source qui cache son identité mérite la prudence.",
          ],
        },
        {
          title: "Quelle est son expertise ?",
          paras: [
            "Une personne ou une organisation est-elle compétente sur ce sujet précis ? Les mêmes questions valent pour un expert cité dans un article.",
          ],
        },
        {
          title: "Que cite-t-elle ?",
          paras: [
            "Une information solide renvoie vers des documents, des données ou des témoins que l'on peut consulter. Vérifiez que les liens mènent bien à ce qui est affirmé.",
          ],
        },
        {
          title: "Attention aux imitations",
          paras: [
            "Certains comptes et sites imitent des médias ou des institutions : vérifiez l'adresse exacte du site ou du compte, et comparez-la à celle publiée par l'organisation elle-même.",
          ],
        },
        {
          title: "Quels intérêts peuvent influencer la source ?",
          paras: [
            "Une source peut être exacte tout en ayant un intérêt à présenter les faits d'une certaine manière. Cet intérêt doit être pris en compte dans l'évaluation.",
          ],
        },
      ],
    },
    "ia-et-desinformation": {
      title: "IA et désinformation",
      description: "Comprendre les contenus générés par intelligence artificielle et leurs risques pour l'information.",
      intro: [
        "L'intelligence artificielle permet de produire facilement des textes, des images, des voix et des vidéos très réalistes. Cela rend la vérification plus nécessaire, pas moins.",
      ],
      blocks: [
        {
          title: "Ce que l'IA peut fabriquer",
          list: {
            items: [
              "des images de scènes qui n'ont jamais eu lieu ;",
              "des voix imitées à partir de quelques secondes d'enregistrement ;",
              "des vidéos dans lesquelles le visage ou les paroles sont modifiés ;",
              "des textes qui paraissent crédibles mais contiennent des erreurs.",
            ],
          },
        },
        {
          title: "Les indices ne suffisent pas",
          paras: [
            "Des défauts visibles (doigts, texte, arrière-plan) peuvent aider, mais ils disparaissent à mesure que les outils progressent. Les outils qui prétendent « détecter l'IA » ne sont pas fiables à eux seuls.",
          ],
        },
        {
          title: "Vérifier le contexte plutôt que le pixel",
          paras: [
            "Cherchez qui a publié le contenu en premier, si des médias fiables le confirment, et si l'événement est documenté par d'autres sources.",
          ],
        },
        {
          title: "En cas de doute sur un message vocal ou une vidéo",
          paras: [
            "Contactez la personne concernée par un autre canal que celui qui vous a transmis le message, avant d'agir ou de partager.",
          ],
          highlight: "Un contenu réaliste n'est pas un contenu vrai.",
        },
      ],
    },
    "reconnaitre-une-manipulation": {
      title: "Reconnaître une manipulation",
      description: "Repérer les procédés qui cherchent à émouvoir, presser ou tromper avant que vous ne partagiez.",
      intro: [
        "Une manipulation de l'information cherche souvent à provoquer une réaction immédiate. Connaître ses procédés aide à garder la distance nécessaire.",
      ],
      blocks: [
        {
          title: "Jouer sur l'émotion",
          paras: [
            "Les messages qui suscitent la peur, la colère ou l'indignation sont partagés plus vite. Une émotion très forte est un signal pour vérifier avant de relayer.",
          ],
        },
        {
          title: "Créer une fausse urgence",
          paras: [
            "« Partagez avant que ce soit supprimé » ou « transmettez à tous vos contacts » sont des formules classiques pour empêcher la vérification.",
          ],
        },
        {
          title: "S'appuyer sur une fausse autorité",
          paras: [
            "Un message attribué à « un médecin », « un ministre » ou « un expert » sans nom ni source précise n'est pas vérifiable. Cherchez la déclaration d'origine.",
          ],
        },
        {
          title: "Ne montrer qu'une partie des faits",
          paras: [
            "Un chiffre isolé, une phrase coupée ou un élément réel présenté sans son contexte peuvent conduire à une conclusion trompeuse.",
          ],
        },
        {
          title: "Désigner un coupable évident",
          paras: [
            "Les récits qui attribuent un problème complexe à un seul groupe ou à une seule personne méritent une vérification particulière.",
          ],
        },
      ],
    },
    "securite-numerique": {
      title: "Sécurité numérique",
      description: "Protéger vos comptes et vos données face à l'hameçonnage et aux usurpations d'identité.",
      intro: [
        "La désinformation s'accompagne souvent d'arnaques et d'usurpations. Quelques habitudes protègent vos comptes et vos proches.",
      ],
      blocks: [
        {
          title: "Se méfier des liens et des messages inattendus",
          paras: [
            "Un message qui vous demande de cliquer, de saisir un mot de passe ou de transmettre un code est peut-être une tentative d'hameçonnage. Vérifiez l'expéditeur par un autre canal.",
          ],
        },
        {
          title: "Protéger ses comptes",
          list: {
            items: [
              "utiliser un mot de passe différent pour chaque compte important ;",
              "activer la double authentification lorsque c'est possible ;",
              "ne jamais communiquer un code reçu par SMS ou par application.",
            ],
          },
        },
        {
          title: "Attention aux comptes qui en imitent d'autres",
          paras: [
            "Des comptes usurpent l'identité de personnes, de médias ou d'institutions pour diffuser de fausses informations. Vérifiez l'adresse exacte du compte ou du site.",
          ],
        },
        {
          title: "Limiter ce que vous partagez",
          paras: [
            "Réfléchissez avant de publier des informations personnelles, des documents d'identité ou des images de personnes tierces.",
          ],
        },
      ],
    },
  },

  en: {
    "comprendre-la-desinformation": {
      title: "Understanding disinformation",
      description: "Tell the difference between error, rumour and manipulation, and understand how false information spreads.",
      intro: [
        "Not all false information is spread with the intention to cause harm. Understanding how it starts and spreads makes it easier to spot.",
      ],
      blocks: [
        {
          title: "Error, rumour, manipulation",
          paras: [
            "An error is inaccurate information shared in good faith. A rumour circulates without an established source. Manipulation is misleading information spread deliberately to influence or deceive.",
            "In all three cases, the content may be widely shared by people who think they are doing the right thing.",
          ],
        },
        {
          title: "Why false information spreads",
          list: {
            items: [
              "it triggers a strong emotion (fear, anger, outrage);",
              "it comes from a relative or a trusted group on a messaging app;",
              "it is short, sensational and easy to share;",
              "it confirms what we already believe.",
            ],
          },
        },
        {
          title: "The most common forms",
          list: {
            items: [
              "genuine content presented in a different context;",
              "a forged document or screenshot;",
              "an edited image or video;",
              "an exaggerated claim, or one that keeps only part of the facts;",
              "satire taken seriously.",
            ],
          },
        },
        {
          title: "What you can do",
          paras: ["Before sharing, pause and ask yourself three questions:"],
          list: {
            items: [
              "who is publishing this information, and where does it come from?",
              "are other reliable sources reporting it?",
              "is the content recent and presented in its context?",
            ],
          },
          after: ["If in doubt, don't pass it on — report the content to us."],
        },
      ],
    },
    "verifier-une-information": {
      title: "Checking a piece of information",
      description: "Identify what is being claimed, find the source and look for evidence before sharing.",
      intro: ["Checking information means following a few simple steps before believing or sharing it."],
      blocks: [
        {
          title: "1. Identify what is being claimed",
          paras: [
            "Rephrase the claim as one precise sentence: who says what, when and where. A vague wording leads you to check something other than what is actually circulating.",
          ],
        },
        {
          title: "2. Find the original source",
          paras: ["Look for the original post, document or statement rather than a copy, a screenshot or a second-hand quote."],
        },
        {
          title: "3. See who else is reporting it",
          paras: [
            "Check whether reliable, independent sources report the same information. Important news is almost never relayed by a single unknown source.",
          ],
        },
        {
          title: "4. Check the date and context",
          paras: ["Old information is often reposted as if it were new. Check the date it was first published and the place it concerns."],
        },
        {
          title: "5. Look for evidence",
          paras: ["Official documents, legislation, public data, press releases: favour material you can consult for yourself."],
          highlight: "Information is not true just because it is widely shared.",
        },
      ],
    },
    "verifier-une-image": {
      title: "Checking an image",
      description: "Use reverse image search and metadata to trace where a photo comes from.",
      intro: [
        "An image can be genuine but used in a different context, edited, or entirely generated. A few habits help you trace its origin.",
      ],
      blocks: [
        {
          title: "Run a reverse image search",
          paras: [
            "Tools such as Google Images, Google Lens, TinEye or Bing Visual Search let you find the pages where an image has already appeared.",
          ],
          list: {
            intro: "In particular, look for:",
            items: [
              "the date it was first published;",
              "the caption and location originally given;",
              "higher-quality or uncropped versions.",
            ],
          },
        },
        {
          title: "Read the context",
          paras: [
            "Compare what the post says with what the image shows: place, season, clothing, signs, language of any writing, vehicles.",
          ],
        },
        {
          title: "Look for signs of editing",
          paras: [
            "Inconsistent details (hands, shadows, reflections, distorted text) can point to editing or an AI-generated image. On their own, they are never enough to reach a conclusion.",
          ],
        },
        {
          title: "Metadata",
          paras: [
            "Original files may contain the date and place a photo was taken. But social networks and messaging apps often strip this data: its absence proves nothing.",
          ],
        },
      ],
    },
    "verifier-une-video": {
      title: "Checking a video",
      description: "Spot edits and clips taken out of context before passing a video on.",
      intro: ["A video can look convincing, yet be old, cut, dubbed or edited. Checking it means tracing it back to its origin."],
      blocks: [
        {
          title: "Find the original video",
          paras: ["Look for longer or older versions. A clip of a few seconds can completely change the meaning of a scene."],
        },
        {
          title: "Use key frames",
          paras: [
            "Capture a few frames from the video and run a reverse image search to find out whether they have been published before.",
          ],
        },
        {
          title: "Look for clues about place and date",
          list: {
            items: [
              "shop signs, number plates, road signs, landmarks;",
              "landscape, weather, vegetation;",
              "language, accents, clothing;",
              "any visible detail that helps locate the scene.",
            ],
          },
        },
        {
          title: "Listen to the sound",
          paras: ["Added or dubbed sound can transform a scene. Check that it matches what you see."],
        },
      ],
    },
    "verifier-une-source": {
      title: "Checking a source",
      description: "Assess the origin, reliability and date of a source before trusting it.",
      intro: ["How reliable information is depends largely on its source. A source is not reliable just because it looks serious."],
      blocks: [
        {
          title: "Who is publishing?",
          paras: [
            "Look for the website's “About” page, the name of the author and organisation, and their contact details. A source that hides its identity calls for caution.",
          ],
        },
        {
          title: "What is its expertise?",
          paras: [
            "Is the person or organisation competent on this specific subject? The same questions apply to an expert quoted in an article.",
          ],
        },
        {
          title: "What does it cite?",
          paras: [
            "Solid information points to documents, data or witnesses that can be consulted. Check that the links really lead to what is claimed.",
          ],
        },
        {
          title: "Beware of imitations",
          paras: [
            "Some accounts and websites imitate media outlets or institutions: check the exact address of the site or account and compare it with the one published by the organisation itself.",
          ],
        },
        {
          title: "What interests might influence the source?",
          paras: [
            "A source can be accurate while having an interest in presenting the facts in a certain way. That interest must be taken into account in the assessment.",
          ],
        },
      ],
    },
    "ia-et-desinformation": {
      title: "AI and disinformation",
      description: "Understand content generated by artificial intelligence and the risks it poses to information.",
      intro: [
        "Artificial intelligence makes it easy to produce highly realistic text, images, voices and videos. That makes verification more necessary, not less.",
      ],
      blocks: [
        {
          title: "What AI can fabricate",
          list: {
            items: [
              "images of scenes that never happened;",
              "voices cloned from a few seconds of recording;",
              "videos in which a face or words have been altered;",
              "texts that seem credible but contain errors.",
            ],
          },
        },
        {
          title: "Clues are not enough",
          paras: [
            "Visible flaws (fingers, text, background) can help, but they disappear as the tools improve. Tools that claim to “detect AI” are not reliable on their own.",
          ],
        },
        {
          title: "Check the context, not the pixels",
          paras: [
            "Find out who published the content first, whether reliable media confirm it, and whether the event is documented by other sources.",
          ],
        },
        {
          title: "If in doubt about a voice message or a video",
          paras: [
            "Contact the person concerned through a different channel from the one that sent you the message, before acting or sharing.",
          ],
          highlight: "Realistic content is not the same as true content.",
        },
      ],
    },
    "reconnaitre-une-manipulation": {
      title: "Recognising manipulation",
      description: "Spot the techniques used to stir emotion, rush or deceive you before you share.",
      intro: [
        "Information manipulation often tries to provoke an immediate reaction. Knowing its techniques helps you keep the necessary distance.",
      ],
      blocks: [
        {
          title: "Playing on emotion",
          paras: [
            "Messages that stir fear, anger or outrage are shared faster. A very strong emotion is a signal to check before passing anything on.",
          ],
        },
        {
          title: "Creating false urgency",
          paras: ["“Share before it gets deleted” or “forward to all your contacts” are classic phrases designed to prevent verification."],
        },
        {
          title: "Relying on false authority",
          paras: [
            "A message attributed to “a doctor”, “a minister” or “an expert” with no name or precise source cannot be verified. Look for the original statement.",
          ],
        },
        {
          title: "Showing only part of the facts",
          paras: [
            "An isolated figure, a truncated sentence or a genuine element presented without its context can lead to a misleading conclusion.",
          ],
        },
        {
          title: "Pointing to an obvious culprit",
          paras: ["Stories that blame a complex problem on a single group or a single person deserve particularly careful checking."],
        },
      ],
    },
    "securite-numerique": {
      title: "Digital security",
      description: "Protect your accounts and data against phishing and identity theft.",
      intro: [
        "Disinformation often goes hand in hand with scams and impersonation. A few habits protect your accounts and your loved ones.",
      ],
      blocks: [
        {
          title: "Be wary of unexpected links and messages",
          paras: [
            "A message asking you to click, enter a password or pass on a code may be a phishing attempt. Check the sender through another channel.",
          ],
        },
        {
          title: "Protect your accounts",
          list: {
            items: [
              "use a different password for each important account;",
              "turn on two-factor authentication whenever possible;",
              "never share a code received by text message or through an app.",
            ],
          },
        },
        {
          title: "Watch out for impersonating accounts",
          paras: [
            "Some accounts impersonate people, media outlets or institutions to spread false information. Check the exact address of the account or website.",
          ],
        },
        {
          title: "Limit what you share",
          paras: ["Think before posting personal information, identity documents or images of other people."],
        },
      ],
    },
  },

  ar: {
    "comprendre-la-desinformation": {
      title: "فهم التضليل الإعلامي",
      description: "التمييز بين الخطأ والإشاعة والتلاعب، وفهم كيف تنتشر المعلومة الكاذبة.",
      intro: ["ليست كل المعلومات الكاذبة تُنشر بنيّة الإضرار. وفهمُ كيف تنشأ وكيف تنتشر يساعد على رصدها بشكل أفضل."],
      blocks: [
        {
          title: "الخطأ والإشاعة والتلاعب",
          paras: [
            "الخطأ معلومة غير دقيقة تُتداول بحسن نية. والإشاعة تنتشر دون مصدر ثابت. أما التلاعب فهو معلومة مضلِّلة تُنشر عمدًا للتأثير أو الخداع.",
            "وفي الحالات الثلاث، قد يتداول المحتوى على نطاق واسع أشخاصٌ يظنّون أنهم يُحسنون صنعًا.",
          ],
        },
        {
          title: "لماذا تنتشر المعلومة الكاذبة",
          list: {
            items: [
              "لأنها تثير انفعالًا قويًا (الخوف أو الغضب أو السخط)؛",
              "لأنها تصل من قريب أو من مجموعة موثوقة عبر تطبيق مراسلة؛",
              "لأنها قصيرة ومثيرة وسهلة المشاركة؛",
              "لأنها تؤكّد ما نعتقده مسبقًا.",
            ],
          },
        },
        {
          title: "الأشكال الأكثر شيوعًا",
          list: {
            items: [
              "محتوى حقيقي يُقدَّم في سياق آخر؛",
              "وثيقة أو لقطة شاشة مزوّرة؛",
              "صورة أو مقطع فيديو معدَّل؛",
              "ادعاء مبالغ فيه أو يقتصر على جزء من الوقائع؛",
              "محتوى ساخر يُؤخذ على محمل الجد.",
            ],
          },
        },
        {
          title: "ما الذي يمكنك فعله",
          paras: ["قبل المشاركة، توقّف قليلًا واطرح على نفسك ثلاثة أسئلة:"],
          list: {
            items: ["من ينشر هذه المعلومة، ومن أين مصدرها؟", "هل تتحدث عنها مصادر موثوقة أخرى؟", "هل المحتوى حديث ومعروض في سياقه؟"],
          },
          after: ["إذا ساورك الشك فلا تُعِد نشره، وأبلغنا عن المحتوى."],
        },
      ],
    },
    "verifier-une-information": {
      title: "التحقق من معلومة",
      description: "تحديد ما يُدّعى، والعثور على المصدر، والبحث عن الأدلة قبل المشاركة.",
      intro: ["التحقق من معلومة يعني اتّباع بضع خطوات بسيطة قبل تصديقها أو مشاركتها."],
      blocks: [
        {
          title: "1. حدِّد ما يُدّعى",
          paras: [
            "أعد صياغة الادعاء في جملة دقيقة: من قال ماذا، ومتى، وأين. فالصياغة المبهمة تقود إلى التحقق من أمر آخر غير المتداول فعلًا.",
          ],
        },
        {
          title: "2. ابحث عن المصدر الأصلي",
          paras: ["ابحث عن المنشور أو الوثيقة أو التصريح الأصلي بدلًا من نسخة أو لقطة شاشة أو اقتباس منقول."],
        },
        {
          title: "3. ابحث عمّن يتحدث عنها أيضًا",
          paras: ["تحقّق مما إذا كانت مصادر موثوقة ومستقلة تنقل المعلومة نفسها. فالخبر المهم لا ينقله في الغالب مصدر واحد مجهول."],
        },
        {
          title: "4. تحقّق من التاريخ والسياق",
          paras: ["كثيرًا ما يُعاد نشر معلومة قديمة كأنها حديثة. تحقّق من تاريخ النشر الأول ومن المكان المعني."],
        },
        {
          title: "5. ابحث عن الأدلة",
          paras: ["الوثائق الرسمية، والنصوص القانونية، والبيانات العامة، والبلاغات: فضِّل ما يمكنك الاطلاع عليه بنفسك."],
          highlight: "المعلومة لا تصبح صحيحة لمجرد أنها منتشرة على نطاق واسع.",
        },
      ],
    },
    "verifier-une-image": {
      title: "التحقق من صورة",
      description: "استخدام البحث العكسي عن الصور والبيانات الوصفية لمعرفة مصدر الصورة.",
      intro: [
        "قد تكون الصورة حقيقية لكنها مستخدمة في سياق آخر، أو معدَّلة، أو مولَّدة بالكامل. وتساعد بعض العادات البسيطة على معرفة أصلها.",
      ],
      blocks: [
        {
          title: "أجرِ بحثًا عكسيًا عن الصورة",
          paras: ["تتيح أدوات مثل Google Images وGoogle Lens وTinEye وBing Visual Search العثور على الصفحات التي ظهرت فيها الصورة من قبل."],
          list: {
            intro: "ابحث بشكل خاص عن:",
            items: ["تاريخ النشر الأول؛", "التعليق والمكان المذكورين في الأصل؛", "نسخ ذات جودة أعلى أو غير مقصوصة."],
          },
        },
        {
          title: "اقرأ السياق",
          paras: ["قارن ما يقوله المنشور بما تُظهره الصورة: المكان، والفصل، والملابس، واللافتات، ولغة الكتابات، والمركبات."],
        },
        {
          title: "ابحث عن علامات التعديل",
          paras: [
            "قد تدلّ التفاصيل غير المتّسقة (الأيدي، والظلال، والانعكاسات، والنصوص المشوّهة) على تعديل أو على صورة مولَّدة بالذكاء الاصطناعي. لكنها وحدها لا تكفي أبدًا للحكم.",
          ],
        },
        {
          title: "البيانات الوصفية",
          paras: [
            "قد تحتوي الملفات الأصلية على تاريخ التقاط الصورة ومكانه. لكن شبكات التواصل وتطبيقات المراسلة كثيرًا ما تحذفها: وغيابها لا يُثبت شيئًا.",
          ],
        },
      ],
    },
    "verifier-une-video": {
      title: "التحقق من مقطع فيديو",
      description: "رصد المونتاج والمقاطع المنتزعة من سياقها قبل إعادة نشر الفيديو.",
      intro: ["قد يبدو الفيديو مقنعًا، لكنه قد يكون قديمًا أو مقطوعًا أو مُدبلجًا أو مُركّبًا. والتحقق منه يتطلّب العثور على أصله."],
      blocks: [
        {
          title: "ابحث عن الفيديو الأصلي",
          paras: ["ابحث عن نسخ أطول أو أقدم. فمقطع من بضع ثوانٍ قد يغيّر معنى المشهد تمامًا."],
        },
        {
          title: "استخدم لقطات رئيسية",
          paras: ["التقط بعض الصور من الفيديو وأجرِ بحثًا عكسيًا لمعرفة ما إذا كانت قد نُشرت من قبل."],
        },
        {
          title: "ابحث عن مؤشرات على المكان والتاريخ",
          list: {
            items: [
              "اللافتات واللوحات وإشارات الطرق والمعالم؛",
              "المناظر الطبيعية والطقس والنباتات؛",
              "اللغة واللهجات والملابس؛",
              "أي عناصر مرئية تساعد على تحديد موقع المشهد.",
            ],
          },
        },
        {
          title: "استمع إلى الصوت",
          paras: ["قد يغيّر صوتٌ مضاف أو مُدبلج المشهدَ كليًا. تحقّق من أنه يتطابق مع ما تراه."],
        },
      ],
    },
    "verifier-une-source": {
      title: "التحقق من مصدر",
      description: "تقييم أصل المصدر وموثوقيته وتاريخه قبل الوثوق به.",
      intro: ["تعتمد موثوقية المعلومة إلى حدّ كبير على مصدرها. والمصدر لا يكون موثوقًا لمجرد أنه يبدو جادًّا."],
      blocks: [
        {
          title: "من ينشر؟",
          paras: ["ابحث عن صفحة «من نحن» في الموقع، واسم الكاتب والمؤسسة، وبيانات الاتصال بهم. فالمصدر الذي يُخفي هويته يستدعي الحذر."],
        },
        {
          title: "ما مدى خبرته؟",
          paras: ["هل الشخص أو المؤسسة مختص في هذا الموضوع بالتحديد؟ والأسئلة نفسها تنطبق على خبير يُستشهد به في مقال."],
        },
        {
          title: "إلامَ يستند؟",
          paras: ["المعلومة المتينة تحيل إلى وثائق أو بيانات أو شهود يمكن الرجوع إليهم. تحقّق من أن الروابط تقود فعلًا إلى ما يُدّعى."],
        },
        {
          title: "احذر من الانتحال",
          paras: [
            "تنتحل بعض الحسابات والمواقع صفة وسائل إعلام أو مؤسسات: تحقّق من العنوان الدقيق للموقع أو الحساب، وقارنه بالعنوان الذي تنشره المؤسسة نفسها.",
          ],
        },
        {
          title: "ما المصالح التي قد تؤثّر في المصدر؟",
          paras: [
            "قد يكون المصدر دقيقًا وله في الوقت نفسه مصلحة في عرض الوقائع بطريقة معيّنة. ويجب أخذ هذه المصلحة في الحسبان عند التقييم.",
          ],
        },
      ],
    },
    "ia-et-desinformation": {
      title: "الذكاء الاصطناعي والتضليل",
      description: "فهم المحتوى المولَّد بالذكاء الاصطناعي ومخاطره على المعلومة.",
      intro: ["يتيح الذكاء الاصطناعي إنتاج نصوص وصور وأصوات ومقاطع فيديو واقعية جدًا بسهولة. وهذا يجعل التحقق أكثر ضرورة لا أقل."],
      blocks: [
        {
          title: "ما الذي يمكن للذكاء الاصطناعي اختلاقه",
          list: {
            items: [
              "صور لمشاهد لم تحدث قط؛",
              "أصوات مقلَّدة انطلاقًا من ثوانٍ قليلة من التسجيل؛",
              "مقاطع فيديو عُدِّل فيها الوجه أو الكلام؛",
              "نصوص تبدو ذات مصداقية لكنها تتضمّن أخطاء.",
            ],
          },
        },
        {
          title: "المؤشرات وحدها لا تكفي",
          paras: [
            "قد تساعد العيوب الظاهرة (الأصابع، النصوص، الخلفية)، لكنها تختفي مع تطوّر الأدوات. والأدوات التي تدّعي «كشف الذكاء الاصطناعي» ليست موثوقة وحدها.",
          ],
        },
        {
          title: "تحقّق من السياق لا من البكسل",
          paras: ["ابحث عمّن نشر المحتوى أولًا، وعمّا إذا كانت وسائل إعلام موثوقة تؤكّده، وعمّا إذا كان الحدث موثّقًا في مصادر أخرى."],
        },
        {
          title: "عند الشك في رسالة صوتية أو مقطع فيديو",
          paras: ["تواصل مع الشخص المعني عبر قناة أخرى غير التي وصلتك منها الرسالة، قبل أن تتصرّف أو تشارك."],
          highlight: "المحتوى الواقعي ليس بالضرورة محتوى صحيحًا.",
        },
      ],
    },
    "reconnaitre-une-manipulation": {
      title: "التعرّف على التلاعب",
      description: "رصد الأساليب التي تسعى إلى إثارة مشاعرك أو استعجالك أو خداعك قبل أن تشارك.",
      intro: ["كثيرًا ما يسعى التلاعب بالمعلومات إلى إثارة ردّ فعل فوري. ومعرفة أساليبه تساعد على الاحتفاظ بالمسافة اللازمة."],
      blocks: [
        {
          title: "اللعب على المشاعر",
          paras: ["الرسائل التي تثير الخوف أو الغضب أو السخط تُتداول أسرع. والانفعال القوي جدًا إشارة إلى ضرورة التحقق قبل إعادة النشر."],
        },
        {
          title: "اختلاق استعجال زائف",
          paras: ["عبارات مثل «شارك قبل أن يُحذف» أو «أرسلها إلى جميع جهات اتصالك» صيغ معروفة لمنع التحقق."],
        },
        {
          title: "الاستناد إلى سلطة زائفة",
          paras: ["الرسالة المنسوبة إلى «طبيب» أو «وزير» أو «خبير» دون اسم أو مصدر دقيق لا يمكن التحقق منها. ابحث عن التصريح الأصلي."],
        },
        {
          title: "عرض جزء من الوقائع فقط",
          paras: ["رقم معزول، أو جملة مبتورة، أو عنصر حقيقي معروض دون سياقه، كلها قد تقود إلى استنتاج مضلِّل."],
        },
        {
          title: "تعيين متّهم واضح",
          paras: ["الروايات التي تنسب مشكلة معقّدة إلى جماعة واحدة أو إلى شخص واحد تستحق تحققًا خاصًا."],
        },
      ],
    },
    "securite-numerique": {
      title: "الأمن الرقمي",
      description: "حماية حساباتك وبياناتك من التصيّد الاحتيالي وانتحال الهوية.",
      intro: ["كثيرًا ما يرافق التضليلَ احتيالٌ وانتحالٌ للهوية. وبعض العادات البسيطة تحمي حساباتك وأقاربك."],
      blocks: [
        {
          title: "احذر من الروابط والرسائل غير المتوقعة",
          paras: ["الرسالة التي تطلب منك النقر، أو إدخال كلمة مرور، أو إرسال رمز، قد تكون محاولة تصيّد. تحقّق من المرسِل عبر قناة أخرى."],
        },
        {
          title: "احمِ حساباتك",
          list: {
            items: [
              "استخدم كلمة مرور مختلفة لكل حساب مهم؛",
              "فعِّل المصادقة الثنائية كلما أمكن؛",
              "لا تُفصح أبدًا عن رمز وصلك عبر رسالة نصية أو تطبيق.",
            ],
          },
        },
        {
          title: "احذر من الحسابات المنتحِلة",
          paras: ["تنتحل بعض الحسابات هوية أشخاص أو وسائل إعلام أو مؤسسات لنشر معلومات كاذبة. تحقّق من العنوان الدقيق للحساب أو الموقع."],
        },
        {
          title: "قلِّل مما تشاركه",
          paras: ["فكّر قبل نشر معلومات شخصية، أو وثائق هوية، أو صور لأشخاص آخرين."],
        },
      ],
    },
  },
};

export const resourcePath = (slug: string) => `${ROUTES.education}/${slug}`;

/** Guides dans la langue demandée, dans l'ordre d'affichage. */
export function getMediaResources(language: Language): MediaResource[] {
  return RESOURCES.map((resource) => ({ ...resource, ...TEXTS[language][resource.slug] }));
}

/* ------------------------------------------------------------------ */
/* Guides, cours et ressources publiés depuis le tableau de bord        */
/* ------------------------------------------------------------------ */

/** Texte de chaque paragraphe d'un HTML nettoyé par l'API (les guides affichent du texte simple). */
function paragraphs(html?: string): string[] {
  if (!html?.trim()) return [];
  const doc = new DOMParser().parseFromString(html, "text/html");
  const parts = Array.from(doc.body.children).map((element) => element.textContent?.trim() ?? "");
  const texts = parts.length ? parts : [doc.body.textContent?.trim() ?? ""];
  return texts.filter(Boolean);
}

function toBlock(block: PublicResourceBlock): ContentBlock {
  const items = (block.listItems ?? []).map((item) => item.trim()).filter(Boolean);
  return {
    title: block.title?.trim() ?? "",
    paras: paragraphs(block.paras),
    highlight: block.highlight?.trim() || undefined,
    list: items.length ? { intro: block.listIntro?.trim() || undefined, items } : undefined,
    after: paragraphs(block.after),
    subs: block.subs?.length ? block.subs.map(toBlock) : undefined,
    cta: block.ctaLabel?.trim() && block.ctaTo?.trim() ? { label: block.ctaLabel.trim(), to: block.ctaTo.trim() } : undefined,
  };
}

const asCategory = (value?: string | null): MediaCategory =>
  MEDIA_CATEGORIES.includes(value as MediaCategory) ? (value as MediaCategory) : "comprendre";

/** Carte ou fiche complète d'une publication → guide affichable par les pages Éducation. */
export function toMediaResource(publication: PublicPublicationCard | PublicPublication): MediaResource {
  const content = "content" in publication ? publication.content : undefined;
  const intro = content ? paragraphs(content.intro) : [];
  return {
    slug: publication.slug,
    category: asCategory(publication.category),
    icon: publication.icon || "menu_book",
    title: publication.title,
    description: publication.summary ?? "",
    intro: intro.length ? intro : publication.summary ? [publication.summary] : [],
    blocks: (content?.blocks ?? []).map(toBlock).filter((block) => block.title || block.paras?.length),
  };
}

/** Guides du site, puis ceux publiés depuis le tableau de bord (les plus récents d'abord). */
export function useMediaResources(): MediaResource[] {
  const { language } = useLanguage();
  const published = usePublishedPublications(RESOURCE_TYPES);
  return useMemo(() => {
    const own = getMediaResources(language);
    const known = new Set<string>(own.map((item) => item.slug));
    const fromTeam = (published.data ?? []).filter((item) => !known.has(item.slug)).map(toMediaResource);
    return [...own, ...fromTeam];
  }, [language, published.data]);
}

/** Un guide publié depuis le tableau de bord, avec son contenu complet. */
export function usePublishedGuide(slug: string | null) {
  const query = usePublishedPublication(slug);
  const resource = useMemo(
    () => (query.data && RESOURCE_TYPES.includes(query.data.type) ? toMediaResource(query.data) : undefined),
    [query.data],
  );
  return { resource, loading: Boolean(slug) && query.data === undefined && !query.error };
}

// Temps de lecture estimé (environ 200 mots par minute), au minimum 1 minute.
export function readingMinutes(resource: MediaResource): number {
  const texts: string[] = [...resource.intro];
  const walk = (blocks: ContentBlock[]) => {
    blocks.forEach((block) => {
      texts.push(block.title, ...(block.paras ?? []), block.highlight ?? "", ...(block.after ?? []));
      if (block.list) texts.push(block.list.intro ?? "", ...block.list.items);
      if (block.subs) walk(block.subs);
    });
  };
  walk(resource.blocks);
  const words = texts.join(" ").split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 200));
}
