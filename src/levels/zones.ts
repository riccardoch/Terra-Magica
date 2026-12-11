import { Grid } from './grid';

/**
 * The places of the one world: bigger than the old levels, with more than one floor, and joined by passages
 * (cells `1`-`9`). Rows count from the usual strip: row 14 is the low ground, negative rows are high up.
 * Lists in the level definitions (people, Lumi's dialogues, animals) follow the columns from left to right.
 */

/* ---------------- The black river ---------------- */
// From the high bank where the story starts down to the dam: the terraces, the hollow under the roots,
// the falls (with a cave behind the water, too high to reach without a tree or a liana), the rapids, the dam.
export const river = new Grid(300, 24)
  .ground(117, 299, 14)
  // the high bank: the passage to the forest, the frog, the first oil
  .ground(0, 47, -4)
  .at(2, -4, '1')
  .at(7, -4, 'C')
  .at(20, -4, 'P')
  .at(23, -4, 'L')
  .at(31, -4, 'T')
  .pool(35, 36, -5)
  .at(38, -4, 'A')
  .at(43, -4, 'm')
  .platform(25, 28, -8)
  .at(26, -8, '*')
  .at(27, -8, '*')
  // the terraces, stepping down with the river
  .ground(48, 57, -1)
  .at(53, -1, 'm')
  .ground(58, 67, 2)
  .pool(60, 64, 1)
  .platform(60, 63, -1)
  .at(62, -1, '*')
  .ground(68, 79, 5)
  .at(69, 5, 'L')
  .at(73, 5, 'N')
  .at(77, 5, 'm')
  // the hollow under the roots: a low tunnel, and a path over its roof
  .ground(80, 116, 5)
  .block(84, 104, -1, 1)
  .platform(80, 82, 2)
  .at(89, 5, 'm')
  .at(97, 5, 'm')
  .at(101, 5, '*')
  .at(88, -1, '*')
  .at(94, -1, '*')
  .at(100, -1, '*')
  .at(107, 5, 'C')
  .at(112, 5, 'L')
  // the falls: a bridge of roots at the rim, stepping stones down, and the cave behind the water
  .platform(117, 127, 5)
  .platform(130, 133, 8)
  .platform(136, 139, 11)
  .at(131, 8, '*')
  .fill(110, 116, 7, 9)
  .at(111, 10, '2')
  .at(114, 10, '*')
  // the lower river: the village shore
  .at(142, 14, 'C')
  .at(148, 14, 'm')
  .at(152, 14, 'N')
  .pool(158, 161)
  .at(170, 14, 'm')
  // a climb for whoever looks up
  .platform(172, 175, 11)
  .platform(177, 180, 8)
  .platform(172, 175, 5)
  .platform(177, 180, 2)
  .island(170, 175, -1)
  .at(178, 8, '*')
  .at(173, 5, '*')
  .at(178, 2, '*')
  // the heron, caught in the oil up on the high rock: off the road, for whoever climbs
  .at(173, -1, 'A')
  // the mole held in the sludge, and under the bank its old burrow: only a digger gets in; you jump out up the shaft as yourself
  .at(182, 14, 'A')
  .fill(176, 183, 15, 17)
  .fill(184, 184, 14, 16, 'd')
  .at(177, 18, 'j')
  // the rapids: oil between the stones, and who guards it
  .pool(186, 189)
  .at(192, 14, 'm')
  .pool(194, 197)
  .platform(195, 196, 10)
  .at(195, 10, '*')
  .pool(201, 205)
  .platform(202, 204, 11)
  .at(208, 14, 'm')
  .at(214, 14, 'N')
  .at(220, 14, 'C')
  // the dam
  .at(228, 14, 'L')
  .at(236, 14, 'G')
  // beyond the dam: a gorge too wide to jump (wings cross it), then the deep pool where the river rests,
  // with a hollow under its far bank for whoever swims down
  .at(242, 14, 'm')
  .at(245, 14, 'L')
  .fill(248, 261, 14, 19)
  .at(264, 14, 'C')
  .fill(267, 277, 14, 17)
  .fill(278, 283, 16, 17)
  .at(271, 18, '*')
  .at(280, 18, '*')
  .at(282, 18, '*')
  .at(287, 14, 'm')
  .at(290, 14, 'E')
  .done();

/* ---------------- The forest of the bulldozers ---------------- */
// You come in from the river, at the east, and walk west: the glade, the sloth's branch and the plateau, the
// clearing where the bulldozers fell the giants. There the road forks: on the ground the building site and the
// Great Bulldozer, under a fallen giant; up the branches the canopy road, that goes on at that height to the pass.
const fo = new Grid(300, 30)
  // the glade: a ledge too high to jump, a Sprout tree to climb it
  .ground(248, 299, 14)
  .at(297, 14, '1')
  .at(293, 14, 'C')
  .at(289, 14, 'P')
  .at(286, 14, 'L')
  .block(274, 278, 10, 13)
  .at(276, 10, '*')
  .at(277, 10, '*')
  .at(268, 14, 'N')
  // the sloth's branch: a Liana hangs from it, up to the plateau
  .at(258, 14, 'T')
  .platform(249, 254, 4)
  .at(251, 4, '*')
  .ground(226, 247, 6)
  .at(241, 6, 'Y')
  .at(234, 6, 'R')
  .at(229, 6, 'A')
  // the clearing: giants, bulldozers, a mud hollow
  .ground(90, 225, 14)
  // two rock terraces under the plateau: whoever comes back from the pass can climb home without magic
  .block(222, 225, 11, 13)
  .block(224, 225, 8, 10)
  .at(219, 14, 'C')
  .at(216, 14, 'Y')
  .at(216, 7, '*')
  .at(210, 14, 'R')
  .at(206, 14, 'L')
  // wild hives: near them the Swarm answers
  .at(199, 14, 'a')
  .at(150, 14, 'a')
  .at(203, 14, 'Y')
  .at(196, 14, 'R')
  .fill(197, 200, 14, 14, 'u')
  .at(190, 14, 'Y')
  .at(190, 7, '*')
  .at(186, 14, 'A')
  .at(182, 14, 'R')
  .at(177, 14, 'Y')
  .at(172, 14, 'N')
  .at(160, 14, 'm')
  .at(154, 14, 'm')
  // branch over branch up to the canopy: a Liana from each to the next
  .platform(163, 170, 5)
  .at(168, 5, '*')
  .platform(158, 166, -3)
  .at(160, -3, '*')
  .platform(162, 170, -11)
  .at(168, -11, '*')
  .platform(156, 166, -18)
  .at(158, -18, '*')
  // the canopy road, going west from crown to crown
  .island(146, 152, -18)
  .at(149, -18, '*')
  .island(136, 142, -17)
  .platform(128, 132, -19)
  .at(130, -19, '*')
  .island(118, 124, -18)
  .platform(110, 114, -20)
  .at(112, -20, '*')
  .platform(98, 104, -19)
  .put(133, 'f', -23)
  .put(108, 'f', -24)
  .island(124, 128, -26)
  // a giant fallen across the building site: its trunk is the roof of the arena
  .block(90, 152, -8, -7)
  // the fence, and the Great Bulldozer: two mud hollows on its way, two branches to get out of it
  .at(148, 14, 'C')
  .at(145, 14, 'L')
  .at(141, 14, 'G')
  .fill(124, 129, 14, 14, 'u')
  .fill(108, 113, 14, 14, 'u')
  .platform(132, 137, 9)
  .platform(116, 121, 9)
  .at(100, 14, 'U')
  .at(94, 14, 'E')
  // the pass: the high ground at the foot of the mountain, at the height of the canopy
  .block(0, 89, -18, 19)
  .platform(90, 93, -18)
  .at(86, -18, 'C')
  .at(82, -18, 'L')
  .at(70, -18, 'Y')
  .at(62, -18, 'R')
  .block(50, 53, -20, -19)
  .at(52, -20, '*')
  // a chasm with a pillar in it: three ways over, for whoever looks for them
  .fill(40, 47, -18, -13)
  .fill(42, 45, -15, -13, '#')
  .at(36, -18, 'Y')
  .at(28, -18, 'R')
  .block(16, 19, -20, -19)
  .at(22, -18, 'm')
  .at(10, -18, 'm')
  .at(2, -18, '2');
export const forest = fo.done();

/* ---------------- The mountain ---------------- */
// You come in from the forest pass, at the east, and climb west: the scree, the wall with the root ledge, the
// high pasture that goes on at that height, the gorge closed by old ice, the west face, the windy ridge, the summit.
const mt = new Grid(260, 48)
  .ground(0, 259, 14)
  // the meadow of the pass
  .at(257, 14, '1')
  .at(253, 14, 'C')
  .at(249, 14, 'P')
  .at(246, 14, 'L')
  .at(238, 14, 'N')
  .put(230, 'q', 10)
  // the scree: steps as tall as a jump
  .ground(205, 224, 11)
  .ground(196, 212, 8)
  .at(208, 8, 'm')
  .ground(186, 203, 5)
  .ground(176, 193, 2)
  .at(180, 2, '*')
  .ground(172, 175, 5)
  .ground(160, 171, 2)
  .at(168, 2, 'C')
  // the wall, ten cells up: a root ledge to hang a Liana from
  .ground(0, 159, -8)
  .platform(160, 163, -8)
  // to the west the mountain goes on up, sheer: the way to the glacier is not open yet
  .block(0, 46, -48, -9)
  // the high pasture
  .at(156, -8, 'L')
  .at(150, -8, '2')
  .at(144, -8, 'A')
  .put(138, 'q', -12)
  .block(130, 133, -10, -9)
  .at(132, -10, '*')
  .at(126, -8, 'm')
  .at(118, -8, 'C')
  // the eagle's spire: a climb for whoever looks up
  .platform(120, 126, -15)
  .platform(124, 130, -22)
  .at(128, -22, '*')
  .platform(133, 135, -24)
  .platform(138, 140, -26)
  .island(143, 149, -28)
  .at(147, -28, 'T')
  // the gorge under the mountain's shoulder, closed by old ice
  .block(60, 106, -30, -14)
  .at(109, -8, 'L')
  .fill(101, 102, -13, -9, 'z')
  .at(92, -8, 'A')
  .at(84, -8, 'm')
  .block(78, 79, -10, -9)
  .at(72, -8, 'm')
  .at(64, -8, 'C')
  // the west face: three ledges, a Liana from each
  .at(50, -8, '*')
  .platform(52, 58, -15)
  .at(55, -15, '*')
  .platform(48, 56, -22)
  .at(50, -22, '*')
  .platform(54, 59, -30)
  // the windy ridge, going east at the top of the shoulder
  .at(63, -30, 'C')
  .fill(70, 72, -30, -28)
  .put(76, 'q', -34)
  .fill(80, 82, -30, -28)
  .fill(86, 89, -30, -28)
  .platform(88, 88, -30)
  .at(84, -30, '*')
  // the summit
  .block(94, 106, -33, -31)
  .at(96, -33, 'L')
  .block(100, 106, -36, -34)
  .at(104, -36, 'E');
export const mountain = mt.done();

/* ---------------- The cave under the roots ---------------- */
// Dug out of solid rock. You come in behind the falls, at the top right, and go down: the first well, the
// gallery of the salamander, the second well, the black lake, the third well, the deep gallery and the flint.
// Coming back up with the fire, three braziers open the stone door to the mountain.
const cv = new Grid(240, 34, '#')
  // the entrance hall
  .fill(214, 238, -32, -30)
  .at(236, -29, '1')
  .at(232, -29, 'C')
  .at(230, -29, 'P')
  .at(224, -29, 'L')
  // the first well: ledges left and right, a jump apart
  .fill(206, 213, -32, -18)
  .platform(211, 213, -26)
  .platform(206, 208, -23)
  .platform(211, 213, -20)
  // the gallery of the salamander
  .fill(118, 205, -21, -18)
  .fill(194, 195, -19, -18, '#')
  .at(188, -17, 'm')
  .pool(178, 181, -18)
  .at(172, -17, 'm')
  .at(165, -17, 'T')
  .at(160, -17, 'b')
  .at(156, -17, 'C')
  // the stone door, and behind it the way up to the mountain
  .at(142, -17, 'G')
  .at(132, -17, '*')
  .at(130, -17, '*')
  .at(121, -17, '2')
  // the second well
  .fill(150, 153, -17, -6)
  .platform(150, 151, -14)
  .platform(152, 153, -11)
  // the corridor to the lake, with a ledge at the foot of the well to climb back up
  .fill(118, 153, -9, -6)
  .platform(150, 151, -8)
  .at(140, -5, 'm')
  .at(130, -5, 'L')
  .at(122, -5, 'C')
  // the great hall and the black lake: oil that no rain can reach, and stones to cross it
  .fill(84, 117, -14, -6)
  .pool(93, 117, -6)
  .platform(113, 114, -7)
  .platform(108, 109, -8)
  .platform(102, 103, -7)
  .platform(97, 98, -9)
  .platform(91, 92, -7)
  .put(106, 'f', -12)
  .put(96, 'f', -13)
  // the shelf of the hall: a brazier behind old ice
  .fill(84, 90, -10, -9, '#')
  .platform(91, 93, -10)
  .fill(88, 88, -14, -11, 'z')
  .at(85, -10, 'b')
  // the west corridor
  .fill(60, 83, -9, -6)
  .at(78, -5, 'm')
  .at(70, -5, 'C')
  // the third well, the deepest
  .fill(60, 63, -5, 13)
  .platform(60, 61, -2)
  .platform(62, 63, 1)
  .platform(60, 61, 4)
  .platform(62, 63, 7)
  .platform(60, 61, 10)
  .block(62, 63, 12, 13)
  // the deep gallery
  .fill(64, 95, 10, 13)
  .at(70, 14, 'm')
  .pool(76, 79, 13)
  .at(84, 14, 'm')
  .fill(88, 89, 12, 13, '#')
  .at(92, 14, 'L')
  // the room of the flint
  .fill(96, 112, 6, 13)
  .at(99, 14, 'C')
  .fill(103, 105, 12, 13, '#')
  .at(104, 12, 'j')
  .at(109, 14, 'b');
export const cave = cv.done();
