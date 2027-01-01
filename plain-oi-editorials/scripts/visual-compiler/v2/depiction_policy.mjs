export const DEPICTION_INTENT_VERSION='1.0';
export const DEPICTION_FAMILIES=Object.freeze(['region','corridor','bracket','halo']);

const DEFAULT_BY_SELECTION=Object.freeze({
  subtree:'region',
  subgraph:'region',
  grid_region:'region',
  path:'corridor',
  interval:'bracket',
  members:'halo'
});

export function defaultDepictionFamily(selectionKind){
  const family=DEFAULT_BY_SELECTION[selectionKind];
  if(!family)throw new Error(`depiction policy: no default family for selection kind ${selectionKind}`);
  return family;
}

export function resolveDepictionIntent(selection,spec={}){
  if(!selection||typeof selection.kind!=='string')throw new Error('depiction policy: resolved selection required');
  const family=spec.family??defaultDepictionFamily(selection.kind);
  if(!DEPICTION_FAMILIES.includes(family))throw new Error(`depiction policy: unsupported family ${family}`);
  const role=spec.role??null;
  const intent={
    version:DEPICTION_INTENT_VERSION,
    selectionId:selection.id,
    selectionKind:selection.kind,
    family,
    role,
    label:spec.label??null,
    presentation:{...(spec.presentation??{})},
    explicitFamily:spec.family!=null
  };
  // These are semantic warnings expressed as diagnostics, not hard bans:
  // explicit scene intent may deliberately choose a non-default family.
  const defaultFamily=defaultDepictionFamily(selection.kind);
  intent.diagnostics={defaultFamily,overridesDefault:family!==defaultFamily};
  return intent;
}
