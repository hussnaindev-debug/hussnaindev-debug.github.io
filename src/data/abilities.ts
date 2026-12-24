import type { Clip } from "@/data/clips";
import type { Family } from "@/data/vfx";
import durations from "@/data/ability-durations.json";

/**
 * Anime abilities on the /vfx page: 50 moves on an R6 character.
 *
 * ability-durations.json is written by scripts/build_vfx_clips.py and lists
 * the abilities whose videos exist in /public/media/abilities/<id>/. One
 * without an entry there is not shown.
 *
 * The body animations are free Roblox toolbox clips by other creators, so
 * every ability carries that credit. Do not drop it.
 */

export const ABILITY_TYPES: Family[] = [
  { id: "blades", label: "Blades", color: "#FF6B7F", blurb: "Cuts, crescents and spinning steel." },
  { id: "orbs", label: "Orbs", color: "#5DB2FF", blurb: "Charged spheres that pull, throw, grind or erase." },
  { id: "fire", label: "Fire", color: "#FF9A4D", blurb: "Seven kinds of fire, from a held arrow to a beast." },
  { id: "beams", label: "Beams & Lightning", color: "#FFE066", blurb: "Thin lances, heavy beams and lightning dashes." },
  { id: "spirits", label: "Spirits & Giants", color: "#B690FF", blurb: "Summons, guardians and oversized fists." },
  { id: "domains", label: "Domains", color: "#FF7AC6", blurb: "Moves that take over the whole scene." },
  { id: "impacts", label: "Impacts", color: "#C9D8EA", blurb: "Pure force, and what it does to the ground, the air and the sky." },
  { id: "flow", label: "Rush & Flow", color: "#5FE3B0", blurb: "Tricks, rapid hits and moves that travel." },
];

// id | title | kind of move | what happens
const ROWS: Record<string, string> = {
  blades: `
hairline-cut | Hairline Cut | Slash | One flick of the hand and thin red cuts cross the whole scene. A beat later the stone pillars slide apart.
web-of-cuts | Web of Cuts | Ground | A palm slam draws a glowing web of cuts across the floor, then the ground bursts up along it.
water-wheel | Water Wheel | Slash | A flipping sword cut draws a full wheel of water that lands in a splash crown.
moon-crescents | Moon Crescents | Slash | Sword swings shed spinning crescents, and the last one lands under an eclipsed moon.
black-crescent | Black Crescent | Projectile | The blade drinks black flame, then sends a tall crescent ploughing through a stone pillar.
cyclone-blades | Cyclone Blades | Tornado | A full spin with the sword climbs into a green whirlwind that lifts the target and drops it.`,
  orbs: `
hollow-violet | Hollow Violet | Projectile | Red and blue orbs are forced together into a huge violet sphere that erases a trench as it rolls.
azure-pull | Azure Pull | Orb | A blue orb opens in the air, drags in rocks, floor slabs and the target, then implodes.
scarlet-repulse | Scarlet Repulse | Projectile | A tiny red orb charges at the fingertips, then swells and throws the target through a boulder.
spiral-orb | Spiral Orb | Melee | A spinning orb winds up in the palm, then grinds into the target and throws it down a corkscrew.
spirit-sphere | Spirit Sphere | Projectile | Light gathers overhead into a huge sphere that sinks onto the target and ends in a pillar of light.
wind-saw | Wind Saw | Projectile | A spinning wind blade is thrown flat, cuts through a pillar and opens into a storm around the target.`,
  fire: `
flame-tiger | Flame Tiger | Creature | An overhead strike lets a tiger of fire out of the blade, and its jaws close on the target.
furnace-arrow | Furnace Arrow | Projectile | A bow of flame is drawn and held. One thin arrow, then a pillar of fire climbs over the target.
dragon-fireball | Dragon Fireball | Projectile | A deep breath, then a fireball the size of a house that ends in a wall of flames.
blazing-fist | Blazing Fist | Projectile | A burning punch launches a giant fist of flame that explodes on the target.
blazing-leg | Blazing Leg | Kick | Spinning kicks leave arcs of fire behind the foot, and the last one launches the target.
blast-howitzer | Blast Howitzer | Burst | Explosions from both palms spin into a corkscrew of fire that dives into the ground.
frost-and-flame | Frost and Flame | Ground | One sweep freezes the target in a wave of ice, the next floods it with fire and ends in steam.`,
  beams: `
wave-cannon | Wave Cannon | Beam | Energy builds in both hands, then a thick blue beam carries the target across the field.
blood-lance | Blood Lance | Beam | Drops of blood are squeezed into a tiny ball, then fired as a thin red beam that cuts down pillars.
drill-beam | Drill Beam | Beam | A yellow beam with a violet spiral around it drills through the target and blows up the boulder behind.
thunder-blade | Thunder Blade | Dash | Lightning crawls off the hand, carves a glowing scar in the ground during the dash, then stabs through the target.
thunderclap-flash | Thunderclap Flash | Dash | One held breath, a zigzag of lightning and a single cut, then a bolt drops from the sky.
godspeed | Godspeed | Dash | Lightning-fast hits from every side draw a star around the target.`,
  spirits: `
titan-guardian | Titan Guardian | Summon | A giant armoured spirit rises over the caster and swings a blade that splits the ground.
shadow-hounds | Shadow Hounds | Summon | Two hounds climb out of a pool of shadow and corner the target, then huge fangs snap shut from below.
spirit-barrage | Spirit Barrage | Summon | A golden guardian steps out of the caster, lands a flurry of punches and ends on one long straight.
shadow-army | Shadow Army | Summon | Armoured shadow soldiers rise out of the ground and charge together.
cloud-giant | Cloud Giant | Giant | The arm inflates into a giant fist wrapped in cloud, then drops on the target.
hundred-palms | Hundred Palms | Giant | A golden statue with a wheel of arms appears and hammers giant palms into the ground.`,
  domains: `
boundless-void | Boundless Void | Domain | Both fighters are swallowed by a starry void with a burning ring, until it shatters like glass.
shrine-of-malice | Shrine of Malice | Domain | A horned shrine rises from a red pool, the light goes and a storm of cuts closes on the target.
black-coffin | Black Coffin | Trap | Black rune walls close around the target, spears of light pierce them and the coffin falls apart.
time-stop | Time Stop | Time | Colour drains out of the world, a giant clock stops and knives hang in the air until time runs again.
psychic-meteor | Psychic Meteor | Ground | Chunks of the floor tear loose, pack into one meteor overhead and come down on the target.
blade-vault | Blade Vault | Barrage | Golden portals open in the air and fire swords, spears and axes at the target.`,
  impacts: `
black-spark | Black Spark | Melee | A punch lands and, a split second later, red and black lightning bursts out of the contact point.
serious-punch | Serious Punch | Melee | A slow wind-up and one punch that opens a hole in the cloud ceiling and lets the sun through.
quake-punch | Quake Punch | Melee | The punch hits the air itself, which cracks like glass, shatters and breaks up the ground.
rock-fist | Rock Fist | Melee | Light is drawn into the fist, then a giant golden fist punches through a boulder.
air-smash | Air Smash | Melee | One punch pushes out rings of green pressure that blow the target and the rubble away.
almighty-push | Almighty Push | Burst | Everything goes quiet, then a dome of force shoves the floor, the rocks and the target outward.
golden-awakening | Golden Awakening | Aura | The aura flickers and fails, then ignites with a pillar of light and floating rocks.`,
  flow: `
ice-dragon | Ice Dragon | Creature | An ice dragon coils through the sky and dives, freezing the target in a block of crystals.
petal-storm | Petal Storm | Swarm | The blade breaks into petals that wind through the air, close into a sphere and burst.
swap-clap | Swap Clap | Movement | One clap swaps two positions, so the falling boulder lands on the target instead.
rubber-gatling | Rubber Gatling | Barrage | Stretching arms hammer the target with rapid punches before one big finisher.
compass-needle | Compass Needle | Barrage | A snowflake compass opens underfoot, and a flurry of shock rings ends in a giant blossom.
stream-fist | Stream Fist | Barrage | Flowing strikes wrap the target in ribbons of water that rise into a column.`,
};

const LENGTH = durations as Record<string, number>;

export const abilityClips: Clip[] = ABILITY_TYPES.flatMap((f) =>
  ROWS[f.id].trim().split("\n").flatMap((row) => {
    const [id, title, kind, desc] = row.split("|").map((s) => s.trim());
    if (!(id in LENGTH)) return [];
    return [{
      id,
      title,
      desc,
      set: f.label,
      group: f.id,
      kind,
      color: f.color,
      ratio: "16/9" as const,
      duration: LENGTH[id],
      tools: ["Models: Blender", "VFX: Roblox Studio", "Body animation: Roblox toolbox, other creators"],
      src: `/media/abilities/${id}/clip.mp4`,
      thumb: `/media/abilities/${id}/thumb.mp4`,
      poster: `/media/abilities/${id}/poster.webp`,
      small: `/media/abilities/${id}/small.webp`,
    }];
  })
);
