/**
 * Centralized character visual configuration derived from the supplied portrait
 * references (wave-textured dark hair, clear/smoky rectangular eyeglasses,
 * trimmed moustache & chin/jaw beard, dark slate casual jacket with burnt-orange detail).
 *
 * Notice: Currently renders via a sculpted stylized procedural prototype (`SarthakToonModel.tsx`).
 * Assign a rigged, animation-clipped GLB asset URL to `customGlbUrl` when available.
 */
export const SARTHAK_AVATAR_CONFIG = {
  id: 'sarthak-host-v1',
  displayName: 'SARTHAK',
  roleLabel: 'Personal World Host · Stylized Prototype',
  /** Optional path to a rigged GLB model (null = use sculpted stylized procedural prototype) */
  customGlbUrl: null as string | null,
  proportions: {
    totalHeightMeters: 1.74,
    shoulderWidth: 0.42,
    headScale: 1.0,
  },
  palette: {
    skinBase: '#be8963',
    skinShadow: '#9e6c4a',
    hairBlack: '#141518',
    hairHighlight: '#24272e',
    eyeBrown: '#261a14',
    eyebrowBlack: '#15161a',
    glassesFrame: '#8b95a3',
    glassesRimHighlight: '#c6ced9',
    jacketMidnight: '#1a2430',
    jacketShadow: '#121922',
    innerTee: '#24303d',
    burntOrangeAccent: '#E88745',
    wristThreadOrange: '#e66c2c',
    wristThreadYellow: '#f0b849',
    trousersSlate: '#2a3542',
    shoesCharcoal: '#182029',
    shoesSole: '#D9C9A9',
  },
} as const;
