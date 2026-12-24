import type { Clip } from "@/data/clips";
import durations from "@/data/vfx-durations.json";

/**
 * Elemental effects on the /vfx page: 10 elements, 10 effects each.
 *
 * vfx-durations.json is written by scripts/build_vfx_clips.py and lists the
 * effects whose videos exist in /public/media/vfx/<id>/. An effect without an
 * entry there is simply not shown, so titles and copy can be edited here
 * without touching media.
 */

/** One category on the /vfx page. Its id is also the #anchor, so keep it unique across all categories. */
export interface Family {
  id: string;
  label: string;
  color: string;
  blurb: string;
}

export const FAMILIES: Family[] = [
  { id: "ember", label: "Ember", color: "#FF8A3D", blurb: "Meteors, lava and burning ground." },
  { id: "frost", label: "Frost", color: "#8FD0FF", blurb: "Ice spires, snow and shattering crystal." },
  { id: "storm", label: "Storm", color: "#A9A0FF", blurb: "Lightning, wind and thunderclouds." },
  { id: "void", label: "Void", color: "#D65CFF", blurb: "Black suns, rifts and things with eyes." },
  { id: "tide", label: "Tide", color: "#3FE0DC", blurb: "Whirlpools, waves and sea beasts." },
  { id: "stone", label: "Stone", color: "#D8B184", blurb: "Mountains, boulders and splitting ground." },
  { id: "thorn", label: "Thorn", color: "#FF8FD0", blurb: "Roots, vines and blossom." },
  { id: "divine", label: "Divine", color: "#FFD766", blurb: "Falling blades, halos and light." },
  { id: "grave", label: "Grave", color: "#5CF0A0", blurb: "Bones, bells and blood." },
  { id: "machine", label: "Machine", color: "#FF6B6B", blurb: "Lasers, gears and heavy explosions." },
];

/** Every element holds the same ten slots, in this order. */
const SLOTS = ["Ultimate", "Ultimate", "Ultimate", "Impact", "Impact", "Impact", "Beam & line", "Slash", "Area", "Aura"];

// id | title | what happens
const ROWS: Record<string, string> = {
  ember: `
fallen-star | Fallen Star | A cracked meteor drops out of the sky, bursts on impact and leaves a molten crater.
volcano-throat | Volcano Throat | A rock cone splits open and throws up a column of lava.
hell-gate | Hell Gate | An iron gate swings open and fire pours out of it.
world-anvil | World Anvil | A giant hammer strikes an anvil and sprays molten sparks.
magma-wyrm | Magma Wyrm | A lava serpent arcs overhead and dives into the ground.
coal-burst | Coal Burst | Coals are sucked into a tight knot, then thrown outward.
furnace-beam | Furnace Beam | A blast of fire is driven through a row of iron rings.
cinder-cleave | Cinder Cleave | A wide slash that leaves a wall of burning ground behind it.
ring-of-pyres | Ring of Pyres | Fire pillars stand up one after another around the target.
ashen-king | Ashen King | An aura with a crown of embers and a cloak of ash.`,
  frost: `
glacier-maw | Glacier Maw | Rows of ice spikes close on the target like a pair of jaws.
frozen-cathedral | Frozen Cathedral | Ice spires build a whole cathedral, then it shatters.
avalanche | Avalanche | A wall of snow rolls over the target.
icicle-fall | Icicle Fall | One giant icicle drops and splits apart.
shatter-bloom | Shatter Bloom | An ice flower opens its petals, then shatters.
hail-comet | Hail Comet | An ice ball skims in from the side with a frost trail.
whiteout-beam | Whiteout Beam | A blizzard cone that leaves a crust of ice behind.
winter-crescent | Winter Crescent | Ice blades stand up along the arc of the slash.
permafrost | Permafrost | An ice shard drops and the ground freezes outward in plates.
winter-crown | Winter Crown | An aura of slowly circling ice shards and cold breath.`,
  storm: `
thunder-pillar | Thunder Pillar | Lightning strikes a stone column and blows it apart.
sky-split | Sky Split | The cloud ceiling tears open and light pours down.
twin-tornado | Twin Tornado | Two funnels circle each other and merge.
storm-drum | Storm Drum | Two hammers beat a giant drum and lightning strikes on the beat.
ball-lightning | Ball Lightning | A charged orb swells and collapses, and arcs jump out of it.
tesla-cage | Tesla Cage | Coils arc to each other and an electric cage snaps shut.
rail-bolt | Rail Bolt | A dead straight bolt with forks splitting off its sides.
thunderclap-cleave | Thunderclap Cleave | A wind slash, followed by delayed bolts along its arc.
chain-cataclysm | Chain Cataclysm | Lightning jumps from pylon to pylon until they all blow.
stormcaller | Stormcaller | An aura with a small thunderhead turning overhead.`,
  void: `
eclipse | Eclipse | A black sun swallows the light, then collapses inside its corona.
event-horizon | Event Horizon | A bent disc of light spins around a black core.
thousand-eyes | Thousand Eyes | A cloud full of eyes opens overhead and fires down on the target.
obelisk-row | Obelisk Row | Rune pillars march up in a line and the last one fires.
mirror-break | Mirror Break | Space cracks like glass and falls out of its frame.
night-nails | Night Nails | Black spikes stab in from every side.
void-lance | Void Lance | A black spear with a violet edge.
rift-tear | Rift Tear | A slash that leaves an open hole in the air.
gravity-well | Gravity Well | Rocks float up from the ground, then slam back down.
abyss-mantle | Abyss Mantle | An aura of dark arms curling behind the player.`,
  tide: `
maelstrom | Maelstrom | A whirlpool opens and climbs into a towering water spout.
leviathan | Leviathan | A sea beast breaches, arcs over and crashes back down.
tsunami | Tsunami | A curling wave rises and breaks over the area.
anchor-drop | Anchor Drop | A ship's anchor slams down and its chain breaks up after it.
kraken-slam | Kraken Slam | Tentacles rise and smash down in turn.
bubble-crush | Bubble Crush | A sphere of water traps the target, then crushes it.
pressure-lance | Pressure Lance | A water cannon drives a high pressure jet through a row of rings.
riptide-cleave | Riptide Cleave | A slash shaped like a breaking wave.
geyser-field | Geyser Field | Water vents blow one after another across the area.
deep-current | Deep Current | An aura of water ribbons circling the player.`,
  stone: `
mountain-rise | Mountain Rise | A mountain peak punches up through the floor.
sandglass | Sandglass | A giant hourglass breaks and releases a sandstorm.
monolith-ring | Monolith Ring | Standing stones slide in and crush the target between them.
titan-slam | Titan Slam | A giant stone fist drops and slabs of ground flip up around it.
boulder-crash | Boulder Crash | A boulder bounces in and breaks apart on the target.
geode-burst | Geode Burst | A rock splits open and crystals shoot out of it.
quake-line | Quake Line | The ground rips forward in a line of jagged rock.
canyon-cleave | Canyon Cleave | A giant stone axe comes down and splits the floor open.
sand-tomb | Sand Tomb | A sand pit spins open and a buried pyramid rises out of it.
stone-colossus | Stone Colossus | An aura of floating rock armour plates.`,
  thorn: `
world-tree | World Tree | Trunk, roots and canopy grow all at once.
grave-bloom | Grave Bloom | A black thorn flower snaps shut, then bursts open.
petal-cyclone | Petal Cyclone | A blossom storm with a cutting wall of wind.
seed-bomb | Seed Bomb | A seed pod splits and throws out a starburst of vines.
bamboo-strike | Bamboo Strike | Bamboo stalks spear up in a cluster.
spore-blast | Spore Blast | A giant mushroom swells, pops and throws out smaller ones.
root-lance | Root Lance | Twisted roots drive forward through the ground.
vine-lash | Vine Lash | Thorned vines whip across the ground and flowers burst where they land.
root-crush | Root Crush | Roots knot over the area and squeeze.
wild-heart | Wild Heart | An aura with spirit antlers and circling leaves.`,
  divine: `
heavens-blade | Heaven's Blade | A giant sword drops out of the sky, point first.
judgement-scales | Judgement Scales | Stars land on a giant set of scales, tip it both ways and burst.
wings-of-dawn | Wings of Dawn | Feathered wings unfold and fire their feathers.
halo-vice | Halo Vice | Three halos tighten around the target.
dawn-break | Dawn Break | A small sun lifts off the floor and flares into rays.
star-shatter | Star Shatter | A faceted star falls and breaks into smaller stars.
sun-spear | Sun Spear | A spear of light with a trail of rings.
seraph-cleave | Seraph Cleave | Two crossed cuts edged with feathers.
cathedral-rose | Cathedral Rose | A stained glass rose window draws itself in light.
saint | Saint | An aura of white wings and turning halos.`,
  grave: `
death-knell | Death Knell | A ghost bell swings and tolls three times.
blood-chalice | Blood Chalice | A giant cup tips over and pours out a red flood.
bone-cage | Bone Cage | Ribs close up from the ground around the target.
coffin-rise | Coffin Rise | A coffin stands up and its lid blows off.
guillotine | Guillotine | A framed blade drops and the floor splits under it.
skull-blast | Skull Blast | A skull flies in, bites and explodes.
spine-lance | Spine Lance | Vertebrae whip out across the ground in a line.
reapers-harvest | Reaper's Harvest | A full circle scythe sweep.
soul-well | Soul Well | A ring of graves opens and a spiral of souls climbs out.
bone-regent | Bone Regent | An aura with a bone crown and soul smoke.`,
  machine: `
orbital-cannon | Orbital Cannon | A target ring locks on and a satellite beam lands.
mushroom-cloud | Mushroom Cloud | A blast with a full smoke column and cap.
clockwork-crush | Clockwork Crush | Two huge gears grind together over the target.
drill-breach | Drill Breach | A drill bursts up through the floor.
piston-punch | Piston Punch | Hydraulic rams slam down and vent steam.
reactor-breach | Reactor Breach | A reactor shakes its shielding loose, then the core blows it apart.
laser-grid | Laser Grid | Emitters drop in a ring and close a cage of lasers over the target.
plasma-cleave | Plasma Cleave | Three stacked cuts with a hot metal edge.
missile-rain | Missile Rain | A salvo of missiles comes down on smoke trails.
overdrive | Overdrive | An aura of turning gears, heat vents and floating armour plates.`,
};

const LENGTH = durations as Record<string, number>;

export const vfxClips: Clip[] = FAMILIES.flatMap((f) =>
  ROWS[f.id].trim().split("\n").flatMap((row, slot) => {
    const [id, title, desc] = row.split("|").map((s) => s.trim());
    if (!(id in LENGTH)) return [];
    return [{
      id,
      title,
      desc,
      set: `${f.label} set`,
      group: f.id,
      kind: SLOTS[slot],
      color: f.color,
      ratio: "16/9" as const,
      duration: LENGTH[id],
      tools: ["Models: Blender", "VFX: Roblox Studio"],
      src: `/media/vfx/${id}/clip.mp4`,
      thumb: `/media/vfx/${id}/thumb.mp4`,
      poster: `/media/vfx/${id}/poster.webp`,
      small: `/media/vfx/${id}/small.webp`,
    }];
  })
);
