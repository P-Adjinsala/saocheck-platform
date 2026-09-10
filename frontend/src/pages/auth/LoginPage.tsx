import { Link, useNavigate } from "react-router-dom";

export default function LoginPage() {
  const navigate = useNavigate();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    // TODO: brancher sur le backend d'authentification une fois prêt.
    navigate("/dashboard");
  }

  return (
    <div className="bg-background text-on-background font-body-md min-h-screen flex antialiased">
<div className="flex w-full min-h-screen">

<div className="hidden lg:flex lg:w-1/2 bg-surface-container-highest relative overflow-hidden flex-col justify-between p-12">

<div className="absolute inset-0 z-0">
<div className="absolute inset-0 bg-gradient-to-br from-surface/80 to-surface-variant/90 z-10 mix-blend-multiply"></div>
<div className="bg-cover bg-center w-full h-full z-0 opacity-50" data-alt="A highly detailed, modern server room environment with glowing blue and white lights, showcasing technological rigor and data processing. The scene is immaculate and orderly, representing the pristine nature of truth and verification. High-key lighting highlights metallic surfaces and structural grids, creating an atmosphere of authority and clinical precision suitable for a professional fact-checking platform." style={{backgroundImage: 'url("https://lh3.googleusercontent.com/aida-public/AB6AXuBhG-GLgWHY2cJAeWzM6ckxI-46Ww2CI-ty3EQobF9ClNwh6abv0KtQzVXPb9OxoKATLXosYpJj8cWmEpaoLhIf-hX4GmSTNw4o9lSgCgrnHhSZOuswkRzUXbO5YPeGNUAtSNZGdDcKGs3eaMouZZT-u43d-Ndn39A7Zvbx6nmX0kwvQeFXgtT46Vb6yl_qYg-kyzOkc9sYa2YfsRdfD0OWAb5BlQdW-L_6pdqQ1TGNIDY77LQ1SHdS")'}}></div>
</div>

<div className="relative z-20 flex flex-col h-full justify-between">

<div className="w-64">

</div>

<div className="max-w-md mt-auto mb-12">
<h1 className="font-display-lg text-display-lg text-on-surface mb-6">
                        La vérité, <br />
<span className="text-primary-container">vérifiée avec rigueur.</span>
</h1>
<p className="font-body-md text-body-md text-on-surface-variant text-lg">
                        Accédez à la plateforme d'analyse factuelle la plus avancée. Protégez l'intégrité de l'information avec des outils conçus pour les analystes exigeants.
                    </p>
</div>

<div className="flex gap-4 items-center">
<div className="flex -space-x-3">
<div className="w-10 h-10 rounded-full border-2 border-surface bg-surface-container flex items-center justify-center">
<span className="material-symbols-outlined text-primary" style={{fontSize: '20px'}}>shield</span>
</div>
<div className="w-10 h-10 rounded-full border-2 border-surface bg-surface-container flex items-center justify-center">
<span className="material-symbols-outlined text-tertiary-container" style={{fontSize: '20px'}}>verified</span>
</div>
</div>
<span className="font-label-sm text-label-sm text-on-surface-variant">Confiance &amp; Sécurité</span>
</div>
</div>
</div>

<div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-surface-container-lowest relative">

<div className="absolute top-8 left-8 lg:hidden w-40">
<img alt="SaoCheck.ai Logo" className="w-full h-auto" src="https://lh3.googleusercontent.com/aida/AEtjO1VdqxlSctow0obXBvuo6yhG9en-v7CnrrJHd-YsNPOEc5J43YFe-d5oFc8bGJc4oRgmsYDPf2U-uPyPR9s5yIrLI3dQiEGIWgQdfaHL4Ol4cESK4Npt_ZuCgkvOtETBM56zVbK_1XUBHDiFImoiDs7BoxBMH3flEuuWloJEvWqL_3_y-txUOWZMjHrhTIr8pNoXQKsD5L30Zj6aejzpCwzsclvETe41P_ooWkDb7pn966dESL6LcADYFCk" />
</div>
<div className="w-full max-w-md space-y-8 mt-16 lg:mt-0">
<div className="text-center lg:text-left">
<h2 className="font-headline-md text-headline-md text-on-background mb-2">Bienvenue</h2>
<p className="font-body-md text-body-md text-on-surface-variant">Connectez-vous à votre espace sécurisé.</p>
</div>
<form className="space-y-6" onSubmit={handleSubmit}>

<div className="space-y-2">
<label className="block font-label-sm text-label-sm text-on-surface" htmlFor="email">Adresse Email</label>
<div className="relative">
<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
<span className="material-symbols-outlined text-on-surface-variant">mail</span>
</div>
<input autoComplete="email" className="block w-full pl-10 pr-3 py-3 border border-outline-variant rounded-DEFAULT bg-[#F1F3F4] text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all font-body-md text-body-md placeholder-on-surface-variant/50" id="email" name="email" placeholder="analyste@organisation.com" required type="email" />
</div>
</div>

<div className="space-y-2">
<div className="flex items-center justify-between">
<label className="block font-label-sm text-label-sm text-on-surface" htmlFor="password">Mot de passe</label>
<a className="font-label-sm text-label-sm text-secondary hover:text-on-secondary-container transition-colors" href="#">
                                Mot de passe oublié ?
                            </a>
</div>
<div className="relative">
<div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
<span className="material-symbols-outlined text-on-surface-variant">lock</span>
</div>
<input autoComplete="current-password" className="block w-full pl-10 pr-10 py-3 border border-outline-variant rounded-DEFAULT bg-[#F1F3F4] text-on-surface focus:outline-none focus:ring-2 focus:ring-secondary focus:border-transparent transition-all font-body-md text-body-md placeholder-on-surface-variant/50" id="password" name="password" placeholder="••••••••" required type="password" />
<button className="absolute inset-y-0 right-0 pr-3 flex items-center text-on-surface-variant hover:text-on-surface focus:outline-none" type="button">
<span className="material-symbols-outlined">visibility_off</span>
</button>
</div>
</div>

<div className="flex items-center">
<input className="h-4 w-4 text-primary-container focus:ring-primary-container border-outline-variant rounded bg-[#F1F3F4]" id="remember-me" name="remember-me" type="checkbox" />
<label className="ml-2 block font-body-md text-body-md text-on-surface-variant" htmlFor="remember-me">
                            Se souvenir de moi
                        </label>
</div>

<div>
<button className="w-full flex justify-center items-center py-3 px-4 border border-transparent rounded-DEFAULT shadow-sm font-title-lg text-title-lg text-white bg-primary-container hover:bg-primary focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors" type="submit">
                            Se connecter
                            <span className="material-symbols-outlined ml-2">login</span>
</button>
</div>
</form>

<div className="mt-8">
<div className="relative">
<div className="absolute inset-0 flex items-center">
<div className="w-full border-t border-outline-variant"></div>
</div>
<div className="relative flex justify-center text-sm">
<span className="px-2 bg-surface-container-lowest font-body-md text-body-md text-on-surface-variant">
                                Nouveau sur SaoCheck.ai ?
                            </span>
</div>
</div>
<div className="mt-6">
<Link className="w-full flex justify-center items-center py-3 px-4 border border-secondary text-secondary rounded-DEFAULT bg-transparent hover:bg-secondary-fixed/50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary transition-colors font-title-lg text-title-lg" to="/inscription">
                            Créer un compte
                        </Link>
</div>
</div>

<div className="mt-12 text-center flex justify-center gap-4">
<a className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Politique de confidentialité</a>
<span className="text-outline-variant">•</span>
<a className="font-label-sm text-label-sm text-on-surface-variant hover:text-on-surface transition-colors" href="#">Conditions d'utilisation</a>
</div>
</div>
</div>
</div>
    </div>
  );
}
