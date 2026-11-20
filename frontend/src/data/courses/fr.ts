import type { CourseTexts } from "./types";
import { VIDEO_TOUS_FACTCHECKEURS, chart, h3, p, photo, table, video } from "./html";

/*
 * Cours d'exemple de l'espace EMI, en français.
 * Rédigés pour SaoCheck, à faire valider par l'équipe éditoriale. Les données des graphiques du cours
 * « Reconnaître une manipulation » sont fictives et présentées comme telles : elles servent à l'exercice.
 */

const MONTHS = ["Janv.", "Févr.", "Mars", "Avr.", "Mai", "Juin", "Juil.", "Août", "Sept.", "Oct.", "Nov.", "Déc."];
const RICE = ["24 000", "23 800", "23 500", "23 000", "22 000", "21 500", "21 000", "21 000", "22 500", "24 000", "23 800", "23 500"];

export const COURSES_FR: CourseTexts = {
  "comprendre-la-desinformation": {
    title: "Comprendre la désinformation",
    description: "Distinguer erreur, rumeur et manipulation, et comprendre comment une fausse information circule.",
    intro: [
      "Chaque jour, des messages, des images et des vidéos circulent sur WhatsApp, Facebook ou TikTok sans que l'on sache d'où ils viennent. Certains sont exacts, d'autres sont faux, et beaucoup se situent entre les deux.",
      "Ce cours pose les bases : il explique ce qui distingue une erreur d'une rumeur ou d'une manipulation, pourquoi les fausses informations se propagent si vite et quels réflexes simples permettent de ne pas les relayer.",
    ],
    blocks: [
      {
        title: "Erreur, rumeur, manipulation",
        html:
          p(
            "Toutes les fausses informations ne se ressemblent pas. Une <strong>erreur</strong> est une information inexacte partagée de bonne foi : un chiffre mal recopié, une photo attribuée au mauvais événement. Une <strong>rumeur</strong> circule sans source établie ; elle peut être vraie ou fausse, mais personne ne sait vraiment d'où elle vient. Une <strong>manipulation</strong>, enfin, est une information trompeuse diffusée volontairement pour influencer, tromper ou nuire.",
            "La différence tient surtout à l'intention de celui qui publie le contenu. Mais pour celui qui le reçoit, le résultat est souvent le même : une fausse information partagée de bonne foi par des personnes qui pensent rendre service.",
          ) +
          table(
            ["Notion", "Ce qui la caractérise", "Exemple type"],
            [
              ["Erreur", "Information inexacte, partagée sans intention de tromper", "Un média publie un mauvais bilan, puis le corrige"],
              ["Rumeur", "Information non vérifiée, sans source identifiable", "« Il paraît que les écoles fermeront lundi »"],
              ["Manipulation", "Contenu trompeur créé ou diffusé volontairement", "Un faux communiqué attribué à un ministère"],
            ],
          ),
      },
      {
        title: "Pourquoi une fausse information se propage",
        html:
          p(
            "Une fausse information se propage rarement parce qu'elle est convaincante. Elle se propage parce qu'elle provoque une émotion forte : la peur, la colère, l'indignation ou l'espoir. Sous le coup de l'émotion, on partage d'abord et l'on réfléchit ensuite.",
            "Le canal compte aussi. Un message transféré par un parent ou par un groupe de confiance sur une messagerie inspire davantage confiance qu'une publication anonyme. Enfin, les contenus courts et spectaculaires sont faciles à transférer, et ils confirment souvent ce que l'on pensait déjà : c'est ce qu'on appelle le biais de confirmation.",
          ) +
          video(VIDEO_TOUS_FACTCHECKEURS, "« Tous FactCheckeurs » : vérifier l'information avant de la partager (Rue89 MOOC et Le Monde)") +
          p("Cette courte vidéo montre comment une information non vérifiée prend de l'ampleur sur les réseaux sociaux, et les questions à se poser avant de la relayer."),
      },
      {
        title: "Les formes les plus courantes",
        html: p(
          "La forme la plus répandue n'est pas l'invention pure, mais le <strong>détournement</strong> : une photo ou une vidéo réelle, présentée dans un autre lieu ou à une autre date. Une image d'inondation prise dans un autre pays il y a cinq ans peut ainsi être présentée comme filmée la veille à N'Djamena.",
          "Viennent ensuite les documents falsifiés (faux communiqués, fausses captures d'écran), les images retouchées ou générées par intelligence artificielle, et les affirmations qui ne retiennent qu'une partie des faits. Il arrive aussi qu'un article satirique, écrit pour faire rire, soit repris au premier degré et partagé comme une vraie information.",
        ),
      },
      {
        title: "Ce que vous pouvez faire",
        html:
          p(
            "Le geste le plus utile est aussi le plus simple : marquer une pause avant de partager. Demandez-vous qui publie l'information et d'où elle vient, si d'autres sources fiables en parlent, et si le contenu est récent et présenté dans son contexte. Si l'une de ces réponses manque, le doute est permis.",
          ) +
          photo("sensibilisation-lycee-public", "fr", "Séance de sensibilisation de SaoCheck dans un lycée : les élèves s'entraînent à repérer les contenus douteux.") +
          p(
            "En cas de doute, ne relayez pas le message, même pour demander « c'est vrai ? » : cela suffit à lui donner plus de visibilité. Vous pouvez en revanche nous le soumettre, afin que l'équipe de SaoCheck le vérifie.",
          ),
        highlight: "Une information n'est pas vraie parce qu'elle est partagée par beaucoup de monde, ni parce qu'elle vient d'un proche.",
      },
    ],
  },

  "verifier-une-information": {
    title: "Vérifier une information",
    description: "Identifier ce qui est affirmé, retrouver la source et chercher les preuves avant de partager.",
    intro: [
      "Vérifier une information n'est pas réservé aux journalistes. Quelques étapes, toujours les mêmes, suffisent dans la plupart des cas pour savoir si un message mérite d'être cru et partagé.",
      "Ce cours suit la méthode utilisée par l'équipe de SaoCheck, de la lecture attentive du message jusqu'à la recherche de preuves que chacun peut consulter.",
    ],
    blocks: [
      {
        title: "Identifier ce qui est affirmé",
        html:
          p(
            "Avant de chercher, il faut savoir ce que l'on cherche. Reformulez l'affirmation en une phrase précise : qui dit quoi, quand et où. « Le gouvernement va augmenter le prix du carburant » est flou ; « Le ministère du Pétrole a annoncé le 3 mars une hausse de 15 % du prix de l'essence » peut être vérifié.",
            "Cette étape évite une erreur fréquente : vérifier autre chose que ce qui circule réellement. Elle permet aussi de repérer les messages qui n'affirment rien de vérifiable, comme les opinions ou les prédictions.",
          ) +
          photo("formation-prise-de-notes", "fr", "Noter précisément ce qui est affirmé : un exercice au cœur des formations de SaoCheck."),
      },
      {
        title: "Retrouver la source originale",
        html: p(
          "Une information passe souvent de main en main avant de vous parvenir : capture d'écran d'une publication, transfert d'un message vocal, citation d'une citation. À chaque étape, des détails se perdent ou se transforment.",
          "Remontez jusqu'au document, à la publication ou à la déclaration d'origine. Un communiqué officiel se trouve sur le site ou la page vérifiée de l'institution concernée ; une déclaration publique a généralement été filmée ou reprise par plusieurs médias. Si personne ne peut indiquer la source d'origine, c'est déjà un signal d'alerte.",
        ),
      },
      {
        title: "Chercher qui d'autre en parle",
        html: p(
          "Une information importante est rarement rapportée par une seule source. Si un événement majeur s'est produit, des médias reconnus, des institutions ou des témoins identifiés en parlent aussi. Faites une recherche avec les mots clés de l'affirmation, en ajoutant le lieu et la date.",
          "Veillez à ce que ces sources soient indépendantes les unes des autres : dix sites qui recopient le même message ne valent pas une confirmation. À l'inverse, l'absence totale de reprise par les médias sérieux, pour une nouvelle prétendument grave, doit faire douter.",
        ),
      },
      {
        title: "Vérifier la date et le contexte",
        html: p(
          "Beaucoup de fausses informations sont de vraies informations… anciennes. Un article de 2019 sur une épidémie, une vidéo de manifestation filmée dans un autre pays : republiés aujourd'hui sans date, ils trompent facilement.",
          "Cherchez la date de première publication, vérifiez que le lieu correspond bien à ce qui est annoncé, et lisez l'article en entier plutôt que son seul titre. Un titre peut être exact tout en laissant croire autre chose que ce que dit le texte.",
        ),
      },
      {
        title: "Chercher des preuves",
        html:
          p(
            "Une affirmation solide s'appuie sur des éléments que vous pouvez consulter vous-même. Privilégiez les documents publics, les données officielles et les déclarations enregistrées plutôt que les témoignages indirects.",
          ) +
          table(
            ["Type de preuve", "Où la trouver", "Ce qu'elle permet de vérifier"],
            [
              ["Texte officiel", "Journal officiel, site des ministères, Assemblée nationale", "Qu'une loi, un décret ou une mesure existe vraiment"],
              ["Données publiques", "Institut national de la statistique, organisations internationales", "Un chiffre, une tendance, une comparaison"],
              ["Communiqué", "Site ou page vérifiée de l'institution", "Qu'une annonce a bien été faite, et sa date"],
              ["Enregistrement", "Vidéo intégrale d'un discours, d'une conférence", "Qu'une phrase a bien été prononcée, et dans quel contexte"],
            ],
          ) +
          p("Si vous ne trouvez aucune preuve, ne concluez pas que l'information est fausse : concluez qu'elle n'est pas vérifiée, et ne la partagez pas comme un fait établi."),
        highlight: "Une information n'est pas vraie parce qu'elle est très partagée.",
      },
    ],
  },

  "verifier-une-image": {
    title: "Vérifier une image",
    description: "Utiliser la recherche d'image inversée et l'observation des détails pour retrouver l'origine d'une photo.",
    intro: [
      "Une image peut être authentique mais utilisée dans un autre contexte, retouchée, ou entièrement fabriquée. Elle donne pourtant l'impression d'une preuve indiscutable : c'est ce qui la rend si efficace pour tromper.",
      "Ce cours présente les outils gratuits qui permettent de retrouver l'origine d'une photo, et la manière d'observer une image pour en tirer des indices.",
    ],
    blocks: [
      {
        title: "Faire une recherche d'image inversée",
        html:
          p(
            "La recherche d'image inversée consiste à donner une image à un moteur de recherche, qui renvoie les pages où elle, ou une image proche, est déjà apparue. C'est souvent la manière la plus rapide de découvrir qu'une photo présentée comme récente circule depuis des années.",
            "Sur téléphone, il suffit souvent d'un appui long sur l'image, ou d'une capture d'écran envoyée dans l'outil. Essayez plusieurs moteurs : ils n'indexent pas les mêmes sites.",
          ) +
          table(
            ["Outil", "Point fort", "Comment l'utiliser"],
            [
              ["Google Lens", "Très large index, reconnaît les lieux et les objets", "Appli Google ou lens.google.com"],
              ["Bing Visual Search", "Résultats souvent différents de Google", "bing.com/visualsearch"],
              ["TinEye", "Trie les résultats par date : utile pour trouver la plus ancienne version", "tineye.com"],
              ["Yandex Images", "Efficace pour les visages et les paysages", "yandex.com/images"],
            ],
          ),
      },
      {
        title: "Observer les détails",
        html:
          photo("formation-animateur", "fr", "Atelier de vérification d'images : on agrandit la photo et on relève chaque indice.", "right") +
          p(
            "Quand la recherche inversée ne donne rien, l'image elle-même contient des indices. Agrandissez-la et relevez tout ce qui permet de la situer : panneaux et enseignes, langue des inscriptions, plaques d'immatriculation, uniformes, végétation, architecture, météo.",
            "Comparez ces indices avec ce que dit le message. Une photo présentée comme prise à Moundou mais où les inscriptions sont dans une langue étrangère, ou où l'on voit de la neige, ne correspond manifestement pas au récit. Ce travail d'observation demande de la patience, mais il ne demande aucun outil.",
          ),
      },
      {
        title: "Vérifier la date et le lieu",
        html: p(
          "Les fichiers photo contiennent parfois des métadonnées : date de prise de vue, modèle de l'appareil, coordonnées GPS. Mais la plupart des réseaux sociaux et des messageries les suppriment à l'envoi. Leur absence ne prouve donc rien, et leur présence peut avoir été modifiée.",
          "Pour situer une image, comparez-la avec des vues satellites ou des photos de rue du lieu annoncé (Google Maps, Google Earth). Pour la dater, cherchez des éléments datables : une affiche d'événement, un bâtiment en construction, la saison.",
        ),
      },
      {
        title: "Les images retouchées ou générées",
        html: p(
          "Certaines images sont modifiées : un élément ajouté ou effacé, un texte changé sur une pancarte. D'autres sont entièrement générées par intelligence artificielle. Les indices classiques sont des mains ou des doigts déformés, des textes illisibles, des reflets et des ombres incohérents, ou un rendu trop lisse.",
          "Ces indices deviennent cependant plus rares à mesure que les outils progressent. C'est pourquoi la question de l'origine reste essentielle : une image spectaculaire qui n'a aucune source identifiable, et qu'aucun média n'a publiée, doit être considérée avec la plus grande prudence.",
        ),
        highlight: "Une image n'est pas une preuve tant que l'on ne sait pas qui l'a prise, où et quand.",
      },
    ],
  },

  "verifier-une-video": {
    title: "Vérifier une vidéo",
    description: "Repérer les montages et les extraits sortis de leur contexte avant de relayer une vidéo.",
    intro: [
      "Les vidéos sont parmi les contenus les plus partagés sur les messageries. Elles semblent montrer les faits tels qu'ils se sont produits, mais elles sont souvent coupées, montées, ou présentées dans un autre contexte que le leur.",
      "Ce cours reprend la méthode de vérification des images et l'adapte aux vidéos : retrouver la première publication, découper la vidéo en images clés, situer la scène.",
    ],
    blocks: [
      {
        title: "Retrouver la première publication",
        html: p(
          "Une vidéo transférée sur WhatsApp a perdu son titre, sa date et le nom de son auteur. La première étape consiste à retrouver la publication d'origine, sur YouTube, Facebook, TikTok ou X, en cherchant une description de la scène avec le lieu et la date supposés.",
          "Quand vous trouvez plusieurs versions, comparez-les : la plus ancienne est souvent la plus longue et la mieux accompagnée d'informations. Elle permet de vérifier si la scène a vraiment eu lieu au moment et à l'endroit indiqués.",
        ),
      },
      {
        title: "Découper la vidéo en images clés",
        html:
          p(
            "Les moteurs de recherche ne cherchent pas directement dans les vidéos. On extrait donc quelques images nettes, aux moments caractéristiques, puis on lance une recherche d'image inversée sur chacune d'elles.",
          ) +
          table(
            ["Étape", "Outil possible", "Ce que l'on cherche"],
            [
              ["Extraire des images clés", "Extension InVID-WeVerify, ou simples captures d'écran", "Des images nettes des moments importants"],
              ["Rechercher chaque image", "Google Lens, TinEye, Bing", "Une publication plus ancienne de la même scène"],
              ["Comparer les versions", "Lecture attentive des publications trouvées", "La date, le lieu et la durée d'origine"],
            ],
          ) +
          p("L'extension InVID-WeVerify, gratuite, regroupe ces étapes et ajoute des outils d'analyse ; elle est utilisée par de nombreuses rédactions de vérification."),
      },
      {
        title: "Situer la scène",
        html: p(
          "Comme pour une image, la vidéo contient des indices : langue parlée et accents, panneaux, plaques d'immatriculation, uniformes, bâtiments, relief. Le son compte aussi : un appel à la prière, une langue locale, le bruit de la circulation.",
          "Confrontez ces indices au récit qui accompagne la vidéo. Si la vidéo est censée montrer un événement d'hier, vérifiez aussi la météo de la journée, l'heure probable d'après les ombres et la présence de détails datables.",
        ),
      },
      {
        title: "Les montages et les extraits sortis de leur contexte",
        html: p(
          "Un extrait de quelques secondes peut faire dire à quelqu'un le contraire de ce qu'il a dit. Avant de partager la vidéo d'une déclaration, cherchez la version intégrale du discours ou de l'interview, et écoutez ce qui précède et ce qui suit.",
          "Méfiez-vous aussi des vidéos accélérées ou ralenties, des sons ajoutés et des coupures visibles. Les vidéos dont la voix ou le visage ont été modifiés par intelligence artificielle sont présentées dans le cours « IA et désinformation ».",
        ),
        highlight: "Une vidéo courte montre un moment, pas toute l'histoire : cherchez toujours la version complète.",
      },
    ],
  },

  "verifier-une-source": {
    title: "Vérifier une source",
    description: "Évaluer la fiabilité d'un site, d'un compte ou d'un média avant de croire ce qu'il publie.",
    intro: [
      "Savoir qui parle est souvent aussi important que savoir ce qui est dit. Une même information n'a pas la même valeur selon qu'elle vient d'une institution, d'un média reconnu, d'un témoin direct ou d'un compte anonyme.",
      "Ce cours donne des repères pour évaluer une source, qu'il s'agisse d'un site web, d'une page Facebook ou d'un compte sur une messagerie.",
    ],
    blocks: [
      {
        title: "Qui parle ?",
        html: p(
          "Commencez par identifier l'auteur. Un média sérieux indique le nom de ses journalistes, son adresse et ses responsables, généralement dans une page « À propos » ou « Mentions légales ». Une institution publie sur son site officiel et ses comptes vérifiés.",
          "Demandez-vous aussi quel intérêt la source peut avoir à publier cette information. Un parti politique, une entreprise ou une association peuvent dire vrai, mais ils défendent une position : leurs affirmations doivent être confrontées à d'autres sources.",
        ),
      },
      {
        title: "Les signes d'un site douteux",
        html:
          p(
            "Certains sites imitent l'apparence de médias connus pour gagner la confiance des lecteurs. D'autres publient massivement des titres alarmistes pour attirer des clics. Quelques signaux permettent de les repérer rapidement.",
          ) +
          table(
            ["Signal d'alerte", "Ce qu'il faut vérifier"],
            [
              ["Adresse proche de celle d'un média connu", "L'orthographe exacte du nom de domaine (une lettre en plus, une extension différente)"],
              ["Aucun auteur, aucune adresse, aucun contact", "La page « À propos » et les mentions légales"],
              ["Titres en majuscules, appels à partager", "Si le contenu de l'article correspond au titre"],
              ["Publicités envahissantes", "Si le site vit des clics plutôt que de l'information"],
            ],
          ),
      },
      {
        title: "Les comptes sur les réseaux sociaux",
        html: p(
          "Sur les réseaux sociaux, n'importe qui peut créer un compte au nom d'une personnalité, d'un ministère ou d'un média. Vérifiez la date de création du compte, le nombre et la nature de ses publications, et les comptes qui le suivent.",
          "Un compte créé récemment, qui publie beaucoup sur un seul sujet et dont les abonnés ont peu d'activité, doit éveiller la méfiance. Le badge de vérification n'est pas une garantie : sur certaines plateformes, il peut désormais s'acheter.",
        ),
      },
      {
        title: "Croiser les sources",
        html: p(
          "Aucune source n'est infaillible, même les plus sérieuses. La meilleure protection reste de croiser : comparer ce que disent plusieurs sources indépendantes, de préférence de nature différente (un média, une institution, un témoin direct).",
          "Quand les sources fiables se contredisent, c'est souvent que les faits ne sont pas encore établis. Dans ce cas, mieux vaut attendre que relayer une version qui risque d'être démentie.",
        ),
        highlight: "Une source fiable sur un sujet ne l'est pas forcément sur tous : vérifiez sa compétence sur la question posée.",
      },
    ],
  },

  "ia-et-desinformation": {
    title: "IA et désinformation",
    description: "Comprendre ce que l'intelligence artificielle sait produire et repérer les contenus générés.",
    intro: [
      "Les outils d'intelligence artificielle permettent aujourd'hui de produire en quelques secondes des textes, des images, des voix et des vidéos très réalistes. Ils sont utiles, mais ils facilitent aussi la fabrication de faux contenus.",
      "Ce cours explique ce que ces outils savent faire, comment repérer certains contenus générés et comment utiliser soi-même l'IA sans se faire piéger.",
    ],
    blocks: [
      {
        title: "Ce que l'IA sait produire",
        html: p(
          "Les générateurs de texte rédigent des articles, des messages ou des commentaires dans un style crédible, en quelques secondes et en grande quantité. Les générateurs d'images créent des photos de scènes qui n'ont jamais existé. D'autres outils imitent une voix à partir de quelques secondes d'enregistrement, ou remplacent un visage dans une vidéo.",
          "Le risque n'est pas seulement l'image spectaculaire d'un événement inventé. C'est aussi la production en masse de faux témoignages, de faux comptes et de faux commentaires, qui donnent l'impression qu'une opinion est largement partagée.",
        ),
      },
      {
        title: "Repérer une image générée",
        html:
          p("Aucun indice n'est suffisant à lui seul, et les outils progressent vite. Mais plusieurs défauts reviennent encore souvent dans les images générées :") +
          table(
            ["Indice", "Ce qu'il faut regarder"],
            [
              ["Mains et doigts", "Nombre de doigts, articulations impossibles"],
              ["Textes", "Lettres déformées sur les panneaux, les affiches, les vêtements"],
              ["Arrière-plan", "Objets qui se fondent les uns dans les autres, foule aux visages flous"],
              ["Lumière", "Ombres et reflets qui ne correspondent pas à la source de lumière"],
              ["Aspect général", "Peau trop lisse, rendu « parfait » de publicité"],
            ],
          ) +
          p("Le réflexe le plus sûr reste celui de toute vérification : chercher l'origine de l'image. Une photo d'actualité authentique a un auteur, un lieu et une date ; une image générée n'en a généralement pas."),
      },
      {
        title: "Les voix et les vidéos truquées",
        html: p(
          "Les « hypertrucages » (deepfakes) imitent la voix ou le visage d'une personne réelle. Des messages vocaux attribués à des personnalités politiques ou à des proches circulent déjà, parfois pour escroquer leurs destinataires.",
          "Soyez attentifs aux voix au ton monotone ou aux respirations absentes, aux mouvements des lèvres décalés, aux clignements d'yeux irréguliers. Et surtout, vérifiez par un autre canal : appelez directement la personne, consultez ses comptes officiels, cherchez si des médias rapportent la même déclaration.",
        ),
      },
      {
        title: "Utiliser l'IA sans se faire piéger",
        html: p(
          "Les assistants conversationnels peuvent aider à résumer un texte ou à reformuler une question. Mais ils peuvent aussi inventer des faits, des chiffres ou des sources avec beaucoup d'assurance : c'est ce qu'on appelle des « hallucinations ».",
          "Ne prenez jamais une réponse d'IA comme une source. Vérifiez chaque fait important dans une source identifiée, et méfiez-vous des références qu'elle cite : il arrive qu'elles n'existent pas.",
        ),
        highlight: "Une IA peut se tromper avec assurance : vérifiez toujours ce qu'elle affirme.",
      },
    ],
  },

  "reconnaitre-une-manipulation": {
    title: "Reconnaître une manipulation",
    description: "Repérer les procédés utilisés pour tromper : émotion, fausse urgence, chiffres choisis, bouc émissaire.",
    intro: [
      "Une manipulation ne repose pas toujours sur un mensonge. Elle peut s'appuyer sur des faits réels, mais présentés de manière à provoquer une réaction précise : la peur, la colère, le rejet d'un groupe.",
      "Ce cours présente les procédés les plus courants. Les connaître permet de les reconnaître, et de prendre le recul nécessaire avant de réagir ou de partager.",
    ],
    blocks: [
      {
        title: "Jouer sur les émotions",
        html: p(
          "Les messages manipulateurs cherchent à provoquer une émotion forte, parce qu'une personne émue réfléchit moins. Les titres alarmistes, les images choquantes, les témoignages bouleversants sans source et les formules comme « regardez avant que ce soit supprimé » en sont les signes les plus visibles.",
          "Quand un contenu vous met en colère ou vous effraie, c'est précisément le moment de ralentir. L'émotion ressentie n'est pas une preuve : elle est souvent l'objectif même du message.",
        ),
      },
      {
        title: "Créer une fausse urgence",
        html: p(
          "« Partagez avant que ce soit supprimé », « Transférez à tous vos contacts », « Urgent : à lire avant ce soir » : ces formules visent à empêcher la vérification. Elles laissent entendre que le temps manque et que l'inaction serait coupable.",
          "Une information réellement urgente et importante est relayée par les autorités et les médias, avec des consignes précises. Une chaîne de messages qui exige d'être transférée en urgence relève presque toujours de la rumeur ou de l'arnaque.",
        ),
      },
      {
        title: "Invoquer une fausse autorité",
        html: p(
          "Un message attribué à « un médecin de l'hôpital », « un ami qui travaille au ministère » ou « des experts américains » paraît crédible, mais il est invérifiable. L'autorité invoquée sert à faire taire le doute.",
          "Cherchez le nom précis de la personne citée, sa fonction et la déclaration d'origine. Une vraie autorité s'exprime publiquement et peut être retrouvée ; une autorité anonyme ne prouve rien.",
        ),
      },
      {
        title: "Ne montrer qu'une partie des faits",
        html:
          p(
            "Un chiffre exact peut tromper s'il est sorti de son contexte. Le procédé le plus courant consiste à choisir la période qui arrange. Prenons un exemple, avec des données fictives créées pour l'exercice : le prix moyen d'un sac de riz sur un marché.",
          ) +
          h3("Ce que montre le message : trois mois de hausse") +
          chart({
            type: "column",
            title: "Prix moyen du sac de riz, d'août à octobre (FCFA)",
            source: "Données fictives, pour l'exercice.",
            rows: [["Mois", "Prix (FCFA)"], ["Août", "21 000"], ["Sept.", "22 500"], ["Oct.", "24 000"]],
          }) +
          p("Présenté seul, ce graphique semble montrer une flambée des prix : +14 % en trois mois. Le message accuse aussitôt les commerçants ou le gouvernement.") +
          h3("Ce que montre l'année entière") +
          chart({
            type: "line",
            title: "Prix moyen du sac de riz, de janvier à décembre (FCFA)",
            source: "Données fictives, pour l'exercice.",
            rows: [["Mois", "Prix (FCFA)"], ...MONTHS.map((month, index) => [month, RICE[index]])],
          }) +
          p(
            "Sur toute l'année, le prix d'octobre retrouve simplement son niveau de janvier, après une baisse au milieu de l'année. La hausse est réelle, mais elle fait partie d'un cycle : le message a choisi la période qui servait son propos.",
            "Face à un chiffre ou à un graphique, demandez-vous toujours : sur quelle période ? par rapport à quoi ? selon quelle source ?",
          ),
      },
      {
        title: "Désigner un coupable",
        html: p(
          "Les récits manipulateurs aiment les explications simples : un problème complexe (la vie chère, une épidémie, l'insécurité) serait la faute d'un seul groupe ou d'une seule personne. Ces récits sont dangereux, car ils peuvent conduire à la stigmatisation et à la violence.",
          "Quand un message attribue tous les torts à une communauté, une ethnie, une religion ou une nationalité, il mérite une vérification particulièrement attentive, et il ne doit pas être relayé tant qu'elle n'est pas faite.",
        ),
        highlight: "Un chiffre sans période, sans comparaison et sans source ne prouve rien.",
      },
    ],
  },

  "securite-numerique": {
    title: "Sécurité numérique",
    description: "Protéger ses comptes et ses données contre l'hameçonnage et l'usurpation d'identité.",
    intro: [
      "La désinformation s'accompagne souvent d'arnaques : faux concours, faux recrutements, faux messages de proches en difficulté. Les mêmes réflexes de vérification protègent aussi vos comptes et votre argent.",
      "Ce cours présente les gestes simples qui protègent vos comptes, vos données et vos proches.",
    ],
    blocks: [
      {
        title: "Se méfier des liens et des messages inattendus",
        html: p(
          "Un message qui vous demande de cliquer sur un lien, de saisir un mot de passe ou de communiquer un code reçu par SMS peut être une tentative d'hameçonnage. Ces messages imitent souvent une banque, un opérateur de mobile money, une administration ou un proche.",
          "Ne répondez pas dans l'urgence. Vérifiez l'expéditeur par un autre canal : appelez la personne sur son numéro habituel, ou contactez l'organisme par ses coordonnées officielles. Aucun service sérieux ne vous demandera votre code secret.",
        ),
      },
      {
        title: "Protéger ses comptes",
        html:
          p("Quelques réglages, faits une fois pour toutes, rendent vos comptes beaucoup plus difficiles à pirater.") +
          table(
            ["Mesure", "Ce qu'elle protège", "Comment faire"],
            [
              ["Un mot de passe différent par compte important", "Un piratage ne donne pas accès à tous vos comptes", "Utilisez une phrase longue, ou un gestionnaire de mots de passe"],
              ["Validation en deux étapes", "Votre compte, même si le mot de passe est volé", "Dans les paramètres de sécurité de WhatsApp, Facebook, Gmail"],
              ["Ne jamais partager un code reçu", "Votre compte WhatsApp ou mobile money", "Un code reçu par SMS ne se communique à personne"],
              ["Mises à jour", "Votre téléphone contre les failles connues", "Accepter les mises à jour du système et des applications"],
            ],
          ),
      },
      {
        title: "Repérer les comptes usurpés",
        html: p(
          "Des comptes se font passer pour des personnalités, des médias ou des institutions afin de diffuser de fausses informations ou de soutirer de l'argent. Le nom et la photo sont copiés ; seule l'adresse exacte du compte ou du site diffère.",
          "Si un proche vous écrit depuis un nouveau numéro pour demander de l'argent, appelez-le sur son ancien numéro avant toute chose. Signalez les comptes usurpés à la plateforme, et prévenez la personne ou l'organisme imité.",
        ),
      },
      {
        title: "Limiter ce que l'on partage",
        html: p(
          "Les informations publiées sur les réseaux sociaux (date de naissance, lieu de travail, photos de documents, noms des proches) peuvent être utilisées pour usurper votre identité ou rendre une arnaque plus crédible.",
          "Avant de publier, demandez-vous qui pourra voir ce contenu et ce qu'il pourrait en faire. Ne publiez jamais de pièce d'identité, et demandez l'accord des personnes avant de partager leur photo, en particulier celle des enfants.",
        ),
        highlight: "Aucun service sérieux ne vous demandera votre mot de passe ou un code reçu par SMS.",
      },
    ],
  },
};
