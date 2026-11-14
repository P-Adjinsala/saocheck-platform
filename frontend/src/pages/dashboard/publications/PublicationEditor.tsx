import { useState } from "react";
import FullEditor from "./FullEditor";
import SimpleEditor, { supportsSimpleMode } from "./SimpleEditor";
import type { Publication } from "./model";
import type { WorkflowAction } from "./workflow";

export { TYPE_META } from "./FullEditor";

/*
 * Espace de rédaction.
 * Il s'ouvre sur l'éditeur simple, sur le modèle de WordPress. L'éditeur complet reste accessible
 * (« Plus d'options ») pour les champs avancés ; on passe de l'un à l'autre sans perdre la saisie,
 * et le dernier choix est retenu sur ce navigateur.
 * Les guides, cours et ressources, découpés en parties, s'ouvrent toujours dans l'éditeur complet.
 */

const STORAGE_KEY = "saocheck.editorMode";

function prefersSimple(): boolean {
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "full";
  } catch {
    return true;
  }
}

function rememberMode(simple: boolean) {
  try {
    window.localStorage.setItem(STORAGE_KEY, simple ? "simple" : "full");
  } catch {
    // Stockage bloqué (navigation privée) : le choix vaut pour cette fois seulement.
  }
}

interface PublicationEditorProps {
  initial: Publication;
  isNew: boolean;
  primaryAction: WorkflowAction | null;
  canSave: boolean;
  onSave: (publication: Publication, action: WorkflowAction | null) => Promise<void>;
  onClose: () => void;
}

export default function PublicationEditor({ initial, ...props }: PublicationEditorProps) {
  const [simple, setSimple] = useState(prefersSimple);
  // Saisie transmise d'un éditeur à l'autre ; `round` recrée l'éditeur à chaque bascule.
  const [state, setState] = useState({ pub: initial, dirty: false, round: 0 });

  function switchTo(nextSimple: boolean, current: Publication, dirty: boolean, remember = true) {
    if (remember) {
      rememberMode(nextSimple);
      setSimple(nextSimple);
    }
    setState((previous) => ({ pub: current, dirty, round: previous.round + 1 }));
  }

  if (simple && supportsSimpleMode(state.pub.type)) {
    return (
      <SimpleEditor
        key={state.round}
        {...props}
        initial={state.pub}
        initialDirty={state.dirty}
        onSwitchMode={(current, dirty, remember) => switchTo(false, current, dirty, remember)}
      />
    );
  }
  return (
    <FullEditor
      key={state.round}
      {...props}
      initial={state.pub}
      initialDirty={state.dirty}
      onSwitchMode={(current, dirty) => switchTo(true, current, dirty)}
    />
  );
}
