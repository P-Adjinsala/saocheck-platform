import type { ContentBlock } from "../components/public/ContentPageLayout";
import { ROUTES } from "../constants/editorial";

// Guides d'éducation aux médias et à l'information (cahier : rubrique EMI).
// Les intitulés suivent les sous-rubriques du cahier ; les textes sont des guides pratiques
// rédigés pour SaoCheck et à faire valider par l'équipe éditoriale avant publication.

export type MediaCategory = "Comprendre" | "Vérifier" | "Se protéger";

export const MEDIA_CATEGORIES: MediaCategory[] = ["Comprendre", "Vérifier", "Se protéger"];

export type MediaResource = {
  slug: string;
  category: MediaCategory; // rubrique, utilisée pour les onglets de l'accueil
  title: string;
  description: string; // courte description pour les cartes
  icon: string; // nom d'icône Material Symbols
  intro: string[];
  blocks: ContentBlock[];
};

export const resourcePath = (slug: string) => `${ROUTES.education}/${slug}`;

export const mediaResources: MediaResource[] = [
  {
    slug: "comprendre-la-desinformation",
    category: "Comprendre",
    title: "Comprendre la désinformation",
    description:
      "Distinguer erreur, rumeur et manipulation, et comprendre comment une fausse information circule.",
    icon: "lightbulb",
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
  {
    slug: "verifier-une-information",
    category: "Vérifier",
    title: "Vérifier une information",
    description:
      "Identifier ce qui est affirmé, retrouver la source et chercher les preuves avant de partager.",
    icon: "fact_check",
    intro: [
      "Vérifier une information consiste à suivre quelques étapes simples avant de la croire ou de la partager.",
    ],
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
  {
    slug: "verifier-une-image",
    category: "Vérifier",
    title: "Vérifier une image",
    description:
      "Utiliser la recherche d'image inversée et les métadonnées pour retrouver l'origine d'une photo.",
    icon: "image_search",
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
  {
    slug: "verifier-une-video",
    category: "Vérifier",
    title: "Vérifier une vidéo",
    description:
      "Repérer les montages et les extraits sortis de leur contexte avant de relayer une vidéo.",
    icon: "videocam",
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
        paras: [
          "Un son ajouté ou doublé peut transformer une scène. Vérifiez qu'il correspond à ce que l'on voit.",
        ],
      },
    ],
  },
  {
    slug: "verifier-une-source",
    category: "Vérifier",
    title: "Vérifier une source",
    description:
      "Évaluer l'origine, la fiabilité et la date d'une source avant de lui faire confiance.",
    icon: "travel_explore",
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
  {
    slug: "ia-et-desinformation",
    category: "Se protéger",
    title: "IA et désinformation",
    description:
      "Comprendre les contenus générés par intelligence artificielle et leurs risques pour l'information.",
    icon: "smart_toy",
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
  {
    slug: "reconnaitre-une-manipulation",
    category: "Comprendre",
    title: "Reconnaître une manipulation",
    description:
      "Repérer les procédés qui cherchent à émouvoir, presser ou tromper avant que vous ne partagiez.",
    icon: "psychology_alt",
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
  {
    slug: "securite-numerique",
    category: "Se protéger",
    title: "Sécurité numérique",
    description:
      "Protéger vos comptes et vos données face à l'hameçonnage et aux usurpations d'identité.",
    icon: "shield",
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
];

export function getResourceBySlug(slug?: string) {
  return mediaResources.find((resource) => resource.slug === slug);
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
