import { Link, useNavigate } from "react-router-dom";

export default function SignupPage() {
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // TODO: brancher sur le backend d'authentification une fois prêt.
    navigate("/connexion");
  }

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex antialiased min-h-screen">
<div className="hidden lg:flex w-1/2 flex-col justify-between p-container_padding bg-surface-container-highest relative overflow-hidden h-screen">

<div className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat" data-alt="A clean, modern light-mode digital abstract background representing data processing and network analysis. Soft, diffuse grey and white shapes overlap with sharp geometric red lines connecting nodes. The lighting is bright and clinical, conveying a sense of authority, accuracy, and technological sophistication. Subtle grid patterns fade into a clean white gradient at the edges." style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuD6UqQtkONIHY57_w2st81dxiM4F7OUUsWmHRC8Qfs_YYWICtFGMmKwk6h9cpW-REzv5uGxYTrNDfZEBsnkGrRfr1m3wzNZg0pAMcrhZnVtx8k8GcCnW1r2MSdTb3HvWeKB7-IF8Bc7MDxGolCLbDksxFlBCAANHb_eQl62D4V6Sh59iZDFAkcrLTbFK_wBcAS8bVcj8UMtluRtapMunj20KAEU3_kjNQUqvBDYHSqttci117CXf3dV")'}}></div>
<div className="z-10 mt-stack_lg">
<h1 className="font-display-lg text-display-lg text-on-surface mt-stack_lg max-w-md">La plateforme d'analyse factuelle de référence.</h1>
<p className="font-body-md text-body-md text-on-surface-variant mt-stack_md max-w-sm">Rejoignez un réseau de professionnels et d'analystes dédiés à la vérification de l'information avec des outils d'investigation avancés.</p>
</div>
<div className="z-10 bg-surface-container-lowest/80 backdrop-blur-sm p-stack_md rounded-lg border border-outline-variant max-w-sm shadow-sm">
<div className="flex items-center gap-2 mb-2">
<span className="material-symbols-outlined text-primary text-2xl" data-icon="verified_user">verified_user</span>
<span className="font-title-lg text-title-lg text-on-surface">Données Sécurisées</span>
</div>
<p className="font-body-md text-body-md text-on-surface-variant">Infrastructure certifiée pour le traitement de données sensibles et d'investigation.</p>
</div>
</div>

<div className="w-full lg:w-1/2 flex flex-col justify-center px-gutter py-container_padding sm:px-12 lg:px-24 bg-surface-container-lowest overflow-y-auto py-stack_lg">
<div className="max-w-md w-full mx-auto space-y-stack_lg">

<div className="lg:hidden flex justify-center mb-stack_lg">
<img alt="SaoCheck.ai Logo" className="h-10 w-auto" data-alt="SaoCheck.ai horizontal brand logo, icon on left, text on right, Montserrat font, primary red #d32f2f, green checkmark, 'FACT-CHECKING CHAD' subtitle." src="https://lh3.googleusercontent.com/aida/AEtjO1VdqxlSctow0obXBvuo6yhG9en-v7CnrrJHd-YsNPOEc5J43YFe-d5oFc8bGJc4oRgmsYDPf2U-uPyPR9s5yIrLI3dQiEGIWgQdfaHL4Ol4cESK4Npt_ZuCgkvOtETBM56zVbK_1XUBHDiFImoiDs7BoxBMH3flEuuWloJEvWqL_3_y-txUOWZMjHrhTIr8pNoXQKsD5L30Zj6aejzpCwzsclvETe41P_ooWkDb7pn966dESL6LcADYFCk" />
</div>
<div className="text-center lg:text-left">
<h2 className="font-headline-md text-headline-md text-on-surface mb-2">Créer un compte</h2>
<p className="font-body-md text-body-md text-on-surface-variant">Remplissez les informations ci-dessous pour démarrer.</p>
</div>
<form className="space-y-stack_md" onSubmit={handleSubmit}>

<div>
<label className="block font-label-sm text-label-sm text-on-surface-variant mb-2">SÉLECTIONNEZ VOTRE RÔLE</label>
<div className="grid grid-cols-1 sm:grid-cols-3 gap-3">

<label className="relative cursor-pointer group">
<input checked className="peer sr-only" name="role" type="radio" value="public" />
<div className="h-full p-3 rounded-lg border border-outline-variant bg-surface transition-all peer-checked:border-primary peer-checked:bg-primary-container/10 hover:border-outline flex-col flex items-center">
<span className="material-symbols-outlined text-on-surface-variant peer-checked:text-primary mb-1 block text-center" data-icon="person">person</span>
<div className="font-title-lg text-[14px] leading-tight text-on-surface text-center font-semibold">Utilisateur Public</div>
<div className="font-body-md text-[11px] text-on-surface-variant text-center mt-1">Consultation</div>
</div>
<div className="absolute inset-0 border-2 border-transparent peer-checked:border-primary rounded-lg pointer-events-none flex-col flex items-center"></div>
</label>

<label className="relative cursor-pointer group">
<input className="peer sr-only" name="role" type="radio" value="analyst" />
<div className="h-full p-3 rounded-lg border border-outline-variant bg-surface transition-all peer-checked:border-primary peer-checked:bg-primary-container/10 hover:border-outline flex-col flex items-center">
<span className="material-symbols-outlined text-on-surface-variant peer-checked:text-primary mb-1 block text-center" data-icon="search">search</span>
<div className="font-title-lg text-[14px] leading-tight text-on-surface text-center font-semibold">Analyste Média</div>
<div className="font-body-md text-[11px] text-on-surface-variant text-center mt-1">Investigation</div>
</div>
<div className="absolute inset-0 border-2 border-transparent peer-checked:border-primary rounded-lg pointer-events-none flex-col flex items-center"></div>
</label>

<label className="relative cursor-pointer group">
<input className="peer sr-only" name="role" type="radio" value="admin" />
<div className="h-full p-3 rounded-lg border border-outline-variant bg-surface transition-all peer-checked:border-primary peer-checked:bg-primary-container/10 hover:border-outline flex-col flex items-center">
<span className="material-symbols-outlined text-on-surface-variant peer-checked:text-primary mb-1 block text-center" data-icon="shield">shield</span>
<div className="font-title-lg text-[14px] leading-tight text-on-surface text-center font-semibold">Administrateur</div>
<div className="font-body-md text-[11px] text-on-surface-variant text-center mt-1">Gestion</div>
</div>
<div className="absolute inset-0 border-2 border-transparent peer-checked:border-primary rounded-lg pointer-events-none flex-col flex items-center"></div>
</label>
</div>
</div>

<div className="space-y-4">
<div>
<label className="block font-label-sm text-label-sm text-on-surface-variant mb-1" htmlFor="fullname">NOM COMPLET</label>
<input className="w-full px-4 py-2 bg-surface-container-low border border-outline-variant rounded-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-colors" id="fullname" name="fullname" placeholder="Jean Dupont" required type="text" />
</div>
<div>
<label className="block font-label-sm text-label-sm text-on-surface-variant mb-1" htmlFor="email">ADRESSE EMAIL</label>
<input className="w-full px-4 py-2 bg-surface-container-low border border-outline-variant rounded-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-colors" id="email" name="email" placeholder="jean.dupont@exemple.com" required type="email" />
</div>
<div>
<label className="block font-label-sm text-label-sm text-on-surface-variant mb-1" htmlFor="password">MOT DE PASSE</label>
<input className="w-full px-4 py-2 bg-surface-container-low border border-outline-variant rounded-md font-body-md text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary focus:border-secondary transition-colors" id="password" name="password" placeholder="••••••••" required type="password" />
</div>
</div>

<div className="flex mt-stack_md items-center">
<div className="flex items-center h-5">
<input className="w-4 h-4 text-primary bg-surface-container-low border-outline-variant rounded focus:ring-primary focus:ring-2" id="terms" name="terms" required type="checkbox" />
</div>
<div className="ml-3 text-sm">
<label className="font-body-md text-body-md text-on-surface-variant" htmlFor="terms">
                            J'accepte les <a className="text-secondary hover:underline font-semibold" href="#">Conditions d'utilisation</a> et la <a className="text-secondary hover:underline font-semibold" href="#">Politique de confidentialité</a>.
                        </label>
</div>
</div>

<div className="pt-2">
<button className="w-full flex justify-center py-3 px-4 border border-transparent rounded-md shadow-sm font-title-lg text-title-lg text-on-primary bg-primary hover:bg-primary-container focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors" type="submit">
                        Créer mon compte
                    </button>
</div>
</form>
<div className="text-center mt-stack_sm">
<p className="font-body-md text-body-md text-on-surface-variant">
                    Déjà un compte ? <Link className="text-secondary font-semibold hover:underline" to="/connexion">Se connecter</Link>
</p>
</div>
</div>
</div>
    </div>
  );
}
