export interface CharacterPlate {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  category: string;
  aspectRatio: '3:4' | '4:3';
  src: string;
  matteHex: string;
  alt: string;
  description: string;
  showProportionGuide: boolean;
  defaultTolerance: number;
  specs: {
    pose: string;
    ratio: string;
    ground: string;
    focalProp: string;
  };
}

export interface PaletteSwatch {
  name: string;
  role: string;
  hex: string;
  usage: string;
}

export const CHARACTER_PLATES: CharacterPlate[] = [
  {
    id: 'front-standing',
    index: '01',
    title: 'Front Standing Plate',
    subtitle: 'Full-body neutral stance with bent metal spoon',
    category: 'Primary Turnaround',
    aspectRatio: '3:4',
    src: '/src/assets/images/prisoner_front_plate_1797016355861.jpg',
    matteHex: '#A7A7A7',
    alt: '2D hand-drawn gothic cartoon character design of a clever, scrappy 1960s prisoner standing front-facing on a flat medium-gray background holding a slightly bent metal spoon',
    description:
      'Full-body orthographic stance establishing the oversized 1:2.5 head-to-body silhouette, spiky dark ink hair, dark under-eye rings, sly smirk, weathered blue-gray striped jacket, rolled trousers, lace-up boots, and bent metal spoon.',
    showProportionGuide: true,
    defaultTolerance: 34,
    specs: {
      pose: 'Front Standing',
      ratio: '1 : 2.5 Head-to-Body',
      ground: 'Flat Solid #B8B8B8',
      focalProp: 'Bent Metal Spoon',
    },
  },
  {
    id: 'scheming-pose',
    index: '02',
    title: 'Scheming Tiptoe Pose',
    subtitle: 'Three-quarter sneaky crouch inspecting the spoon',
    category: 'Action Study',
    aspectRatio: '3:4',
    src: '/src/assets/images/prisoner_scheming_pose_1797016357482.jpg',
    matteHex: '#A3A3A4',
    alt: '2D hand-drawn gothic cartoon character in a sneaky crouched tiptoe pose holding up a bent metal spoon on a flat medium-gray background',
    description:
      'Dynamic three-quarter posture testing silhouette readability in motion: forward shoulder hunch, sideways glance, rolled cuffs showing boot articulation, and raised spoon focal line.',
    showProportionGuide: false,
    defaultTolerance: 34,
    specs: {
      pose: 'Three-Quarter Sneak',
      ratio: '1 : 2.5 Head-to-Body',
      ground: 'Flat Solid #B8B8B8',
      focalProp: 'Raised Metal Spoon',
    },
  },
  {
    id: 'expression-sheet',
    index: '03',
    title: 'Facial Expression Sheet',
    subtitle: 'Sly smirk, suspicious squint, and wide manic grin',
    category: 'Head Study',
    aspectRatio: '4:3',
    src: '/src/assets/images/prisoner_expression_sheet_1797016356717.jpg',
    matteHex: '#A7A7A7',
    alt: 'Three gothic hand-drawn character head expressions showing a sly smirk, narrowed suspicious glare, and wide gap-toothed grin on a flat gray background',
    description:
      'Three bust-up acting studies anchored by heavy sketchy brows and dark sunken eye sockets, demonstrating emotional range from quiet calculation to mischievous glee.',
    showProportionGuide: false,
    defaultTolerance: 34,
    specs: {
      pose: '3-Beat Head Sheet',
      ratio: 'Bust Close-Up',
      ground: 'Flat Solid #B8B8B8',
      focalProp: 'Weathered Collar',
    },
  },
  {
    id: 'prop-sheet',
    index: '04',
    title: 'Prop & Material Sheet',
    subtitle: 'Bent spoon, stitched leather boot, and striped patch',
    category: 'Surface Detail',
    aspectRatio: '4:3',
    src: '/src/assets/images/prisoner_prop_sheet_1797016356728.jpg',
    matteHex: '#A8A8A8',
    alt: 'Isolated hand-drawn gothic props featuring a bent metal prison spoon, scuffed dark lace-up boot, and torn blue-gray striped pocket patch on a flat gray background',
    description:
      'Isolated surface and hatching callouts detailing the scratched tin spoon curvature, heavy stitched boot welt, and frayed blue-gray cotton ticking weave.',
    showProportionGuide: false,
    defaultTolerance: 34,
    specs: {
      pose: 'Isolated Callouts',
      ratio: '1 : 1 Detail Scale',
      ground: 'Flat Solid #B8B8B8',
      focalProp: 'Spoon · Boot · Patch',
    },
  },
];

export const PALETTE_SWATCHES: PaletteSwatch[] = [
  {
    name: 'Scratch Ink',
    role: 'Primary Outline',
    hex: '#141618',
    usage: 'Bold nib contours, pupils, hair mass, and cross-hatch shadows',
  },
  {
    name: 'Weathered Indigo',
    role: 'Uniform Dark Stripe',
    hex: '#465662',
    usage: 'Horizontal prison jacket stripes and boot welt shading',
  },
  {
    name: 'Dusty Cellblock',
    role: 'Uniform Base Cloth',
    hex: '#6E7F8A',
    usage: 'Faded 1960s denim-gray jacket panels and rolled trouser cuffs',
  },
  {
    name: 'Parchment Pallor',
    role: 'Skin Midtone',
    hex: '#D4CFC4',
    usage: 'Desaturated bone-toned complexion contrasted against dark eye rings',
  },
  {
    name: 'Tarnished Tin',
    role: 'Metal Prop',
    hex: '#8F9398',
    usage: 'Slightly bent prison spoon highlights and scuffed steel reflections',
  },
  {
    name: 'Studio Key Gray',
    role: 'Chroma Backdrop',
    hex: '#B8B8B8',
    usage: 'Uniform shadowless background specified for clean sprite extraction',
  },
];

export const ART_DIRECTION_NOTES = [
  {
    index: '01',
    title: 'Proportions & Silhouette',
    body: 'Disproportionately large cranium (~40% of total standing height) tapering sharply into a narrow jaw, slim shoulders, and sturdy rolled-cuff boots for instant mid-distance silhouette recognition.',
  },
  {
    index: '02',
    title: 'Nib Linework & Hatching',
    body: 'Variable-pressure scratchy black ink contours paired with directional vintage pen cross-hatching tucked inside sleeve creases, neck shadows, and orbital under-eye sockets.',
  },
  {
    index: '03',
    title: '1960s Costume & Prop',
    body: 'Frayed dusty blue-gray horizontal-striped prison jacket with chipped cuffs, ankle-rolled trousers, heavy lace-up leather boots, and a single slightly bent metal spoon as narrative focal prop.',
  },
  {
    index: '04',
    title: 'Sprite-Ready Flat Ground',
    body: 'Zero floor shadow, zero ground line, and uniform medium-gray (#B8B8B8) matte isolation allow deterministic border-seeded flood-fill keying without eroding interior gray steel or fabric tones.',
  },
];
