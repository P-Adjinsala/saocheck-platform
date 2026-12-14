/*
 * Mise en forme du texte riche, commune au portail (RichText) et à l'éditeur du tableau de bord :
 * ce que le rédacteur voit en écrivant est ce que le lecteur verra.
 *
 * Classes produites par l'éditeur (et seules gardées par l'API) :
 *  - alignement du texte : has-text-align-left | center | right | justify ;
 *  - images : align-left | align-right | align-center | align-wide, et une taille « size- » suivie de 25, 33, 50, 66, 75 ou 100
 *    (jamais écrite en entier dans le code : Tailwind la prendrait pour sa classe « size-… », largeur et hauteur fixes) ;
 *  - citation mise en avant : is-pullquote ;
 *  - encadrés pédagogiques des cours EMI : is-case (étude de cas), is-example, is-exercise, is-tip (point important).
 * Sur téléphone, les images flottantes reprennent toute la largeur.
 */
export const richTextStyles = [
  // Le bloc contient les images flottantes (pas de débordement sous le texte suivant).
  "flow-root",
  "[&_p]:mb-4 [&_p:last-child]:mb-0",
  "[&_h2]:mb-3 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-gray-900",
  "[&_h3]:mb-2 [&_h3]:mt-6 [&_h3]:font-display [&_h3]:text-xl [&_h3]:font-bold [&_h3]:text-gray-900",
  "[&_h4]:mb-2 [&_h4]:mt-5 [&_h4]:font-display [&_h4]:text-lg [&_h4]:font-bold [&_h4]:text-gray-900",
  "[&_ul]:mb-4 [&_ul]:list-disc [&_ul]:pl-6 [&_ol]:mb-4 [&_ol]:list-decimal [&_ol]:pl-6 [&_li]:mb-1 [&_li>p]:mb-1",
  "[&_blockquote]:my-6 [&_blockquote]:border-l-4 [&_blockquote]:border-gray-300 [&_blockquote]:pl-5 [&_blockquote]:italic [&_blockquote]:text-gray-700",
  "[&_blockquote.is-pullquote]:border-l-0 [&_blockquote.is-pullquote]:border-y-4 [&_blockquote.is-pullquote]:border-brand-red [&_blockquote.is-pullquote]:px-4 [&_blockquote.is-pullquote]:py-6 [&_blockquote.is-pullquote]:text-center [&_blockquote.is-pullquote]:font-display [&_blockquote.is-pullquote]:text-2xl [&_blockquote.is-pullquote]:font-bold [&_blockquote.is-pullquote]:not-italic [&_blockquote.is-pullquote]:text-gray-900",
  // Encadrés pédagogiques (cours EMI)
  "[&_blockquote.is-case]:not-italic [&_blockquote.is-case]:rounded-r-xl [&_blockquote.is-case]:py-4 [&_blockquote.is-case]:pr-5 [&_blockquote.is-case]:text-[0.9375rem] [&_blockquote.is-case]:text-gray-800 [&_blockquote.is-case]:bg-gray-50 [&_blockquote.is-case]:border-gray-900",
  "[&_blockquote.is-example]:not-italic [&_blockquote.is-example]:rounded-r-xl [&_blockquote.is-example]:py-4 [&_blockquote.is-example]:pr-5 [&_blockquote.is-example]:text-[0.9375rem] [&_blockquote.is-example]:text-gray-800 [&_blockquote.is-example]:bg-white [&_blockquote.is-example]:border-gray-300 [&_blockquote.is-example]:ring-1 [&_blockquote.is-example]:ring-gray-200",
  "[&_blockquote.is-exercise]:not-italic [&_blockquote.is-exercise]:rounded-r-xl [&_blockquote.is-exercise]:py-4 [&_blockquote.is-exercise]:pr-5 [&_blockquote.is-exercise]:text-[0.9375rem] [&_blockquote.is-exercise]:text-gray-800 [&_blockquote.is-exercise]:bg-brand-light/60 [&_blockquote.is-exercise]:border-brand-red",
  "[&_blockquote.is-tip]:not-italic [&_blockquote.is-tip]:rounded-r-xl [&_blockquote.is-tip]:py-4 [&_blockquote.is-tip]:pr-5 [&_blockquote.is-tip]:text-[0.9375rem] [&_blockquote.is-tip]:bg-gray-900 [&_blockquote.is-tip]:border-brand-red [&_blockquote.is-tip]:text-white/90 [&_blockquote.is-tip_h4]:text-white [&_blockquote.is-tip_a]:text-white",
  "[&_blockquote_h4]:mt-0 [&_blockquote_h4]:text-base",
  "[&_a]:font-semibold [&_a]:underline [&_a]:underline-offset-2",
  "[&_mark]:rounded [&_mark]:bg-brand-light [&_mark]:px-0.5 [&_mark]:text-gray-900",
  "[&_hr]:my-10 [&_hr]:border-gray-200",
  // Alignement du texte
  "[&_.has-text-align-left]:text-left [&_.has-text-align-center]:text-center [&_.has-text-align-right]:text-right [&_.has-text-align-justify]:text-justify",
  // Images
  "[&_figure]:my-6 [&_figure]:h-auto [&_figure_img]:w-full [&_figure_img]:rounded-lg [&_figcaption]:mt-2 [&_figcaption]:text-sm [&_figcaption]:text-gray-500",
  "[&_figure.align-center]:mx-auto [&_figure.align-center_figcaption]:text-center",
  "sm:[&_figure.align-left]:float-left sm:[&_figure.align-left]:mb-4 sm:[&_figure.align-left]:mr-6 sm:[&_figure.align-left]:mt-1",
  "sm:[&_figure.align-right]:float-right sm:[&_figure.align-right]:mb-4 sm:[&_figure.align-right]:ml-6 sm:[&_figure.align-right]:mt-1",
  "sm:[&_figure.size-25]:w-1/4 sm:[&_figure.size-33]:w-1/3 sm:[&_figure.size-50]:w-1/2 sm:[&_figure.size-66]:w-2/3 sm:[&_figure.size-75]:w-3/4 [&_figure.size-100]:w-full [&_figure.align-wide]:w-full",
  // Tableaux
  "[&_table]:my-6 [&_table]:w-full [&_table]:border-collapse [&_table]:text-sm",
  "[&_th]:border [&_th]:border-gray-200 [&_th]:bg-gray-50 [&_th]:px-3 [&_th]:py-2 [&_th]:text-left [&_th]:font-bold",
  "[&_td]:border [&_td]:border-gray-200 [&_td]:px-3 [&_td]:py-2 [&_td]:align-top [&_td>p]:mb-0 [&_th>p]:mb-0",
].join(" ");
