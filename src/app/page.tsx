import Link from "next/link";
import {
  ArrowRight, MapPin, Check, FileText, Mail, Clapperboard,
  Swords, Bot, Boxes, Gauge, Coins, Cpu, Sparkles,
} from "lucide-react";
import ParticleField from "@/components/ParticleField";
import VideoThumb from "@/components/VideoThumb";
import ArchiveGrid from "@/components/ArchiveGrid";
import ClipShowcase, { OldClipLinks } from "@/components/ClipShowcase";
import FilmPlayer from "@/components/FilmPlayer";
import Reveal from "@/components/Reveal";
import { coverSet, getProject, projects, robloxProjects, unityProjects } from "@/data/projects";
import { animationClips } from "@/data/clips";
import { dummyRemembers, lastLamp } from "@/data/film";
import { COLLECTIONS, libraryClips, vfxFeatured } from "@/data/vfx-library";
import { LinkedinIcon } from "@/components/BrandIcons";

const MAIL =
  "https://mail.google.com/mail/?view=cm&fs=1&to=hussnain.devcodes@gmail.com&su=Let%27s%20work%20together";
const LINKEDIN = "https://www.linkedin.com/in/hussnain-sajjad-4129302b7";

const heroGame = getProject("bloom-prison")!;

export default function Home() {
  return (
    <main id="main">
      {/* ============ HERO ============ */}
      <section className="hero" id="home">
        <ParticleField />
        <div className="hero-glow" aria-hidden />
        <div className="container hero-inner">
          <Reveal className="hero-copy">
            <span className="hud-label hero-eyebrow">{"// Gameplay · VFX · Animation"}</span>
            <h1 className="hero-title">
              I build <span className="neon glitch" data-text="worlds">worlds</span>.<br />
              I make them <span className="neon-mag">move</span>.
            </h1>
            <p className="hero-lead">
              Hussnain Sajjad. I build gameplay systems, combat VFX and animation for
              Roblox and Unity, from prototype to shipped game.
            </p>
            <div className="hero-cta">
              <Link className="btn btn-primary" href="#work" data-cursor="VIEW">
                Explore the games <ArrowRight size={18} />
              </Link>
              <Link className="btn btn-ghost" href="/vfx" data-cursor="PLAY">
                <Clapperboard size={16} /> Watch the VFX
              </Link>
            </div>
            <div className="hero-stack">
              <span>Unity / C#</span><i>/</i><span>Roblox / Luau</span><i>/</i><span>Blender</span>
            </div>
          </Reveal>

          <Reveal delay={120} className="hero-media">
            <div className="holo hud-frame">
              <div className="holo-bar">
                <span className="holo-dot" /><span className="holo-dot" /><span className="holo-dot" />
                <span className="holo-file">{heroGame.name.toUpperCase()}.FEED</span>
                <span className="holo-live"><span className="stat-dot" /> LIVE</span>
              </div>
              <div className="holo-screen">
                <VideoThumb src={heroGame.previewVideo} poster={heroGame.cover || heroGame.poster} alt={`${heroGame.name} gameplay`} mode="view" priority srcSet={coverSet(heroGame)} sizes="(max-width: 960px) 100vw, 600px" />
                <span className="holo-scan" aria-hidden />
              </div>
              <div className="holo-meta">
                <span>{"// ENGINE: Roblox Studio"}</span>
                <span>{"// LANG: Luau"}</span>
                <span>{"// STATUS: In Development"}</span>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ HIGHLIGHTS ============ */}
      <section className="highlights" aria-label="Highlights">
        <div className="container">
          <div className="hl-strip">
            <div className="hl-cell"><div className="hl-num">{projects.length}</div><div className="hl-label">Games in the archive</div></div>
            <div className="hl-cell"><div className="hl-num">55K+</div><div className="hl-label">Installs at UFD Studios</div></div>
            <div className="hl-cell"><div className="hl-num">5,000+</div><div className="hl-label">Installs on 4 Reaction</div></div>
            <div className="hl-cell"><div className="hl-num mag">{libraryClips.length + animationClips.length}</div><div className="hl-label">VFX and animation clips</div></div>
          </div>
        </div>
      </section>

      {/* ============ GAMES ARCHIVE ============ */}
      <section className="section archive" id="work">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// THE GAME ARCHIVE · 01"}</span>
            <h2 className="section-title neon">Games <span className="st-sub">{"// Roblox + Unity"}</span></h2>
            <div className="arch-tags">
              <span className="hud-label">{robloxProjects.length} Roblox · Luau</span>
              <span className="hud-label">{unityProjects.length} Unity · C#</span>
              <span className="hud-label">Case studies open in place</span>
            </div>
          </Reveal>
          <ArchiveGrid />
        </div>
      </section>

      {/* ============ CUTSCENE ============ */}
      <section className="section archive theme-film" id="cutscene">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// CUTSCENE · 02"}</span>
            <h2 className="section-title neon-mag">Cutscenes <span className="st-sub">{"// Roblox"}</span></h2>
            <div className="arch-tags mag">
              <span className="hud-label">2 films</span>
              <span className="hud-label">Filmed in Roblox Studio</span>
            </div>
          </Reveal>
          <article className="film-block">
            <FilmPlayer film={lastLamp} />
            <div className="film-info">
              <div>
                <h3>{lastLamp.title}</h3>
                <div className="arch-tags mag film-facts">
                  {lastLamp.facts.map((f) => <span className="hud-label" key={f}>{f}</span>)}
                </div>
                <p className="film-story">
                  A lighthouse keeper once fell asleep. The lamp went out, and the ship Solace was lost.
                  Thirty years later its bell comes for him, and it only moves in the dark.
                </p>
                <p className="film-warn">With sound. One soft flash of lightning, no fast flashing.</p>
              </div>
              <dl className="film-made">
                <dt>Models</dt><dd>Python, built as painted solids in Studio</dd>
                <dt>Staging and filming</dt><dd>Roblox Studio, Luau</dd>
                <dt>Mist, breath, water</dt><dd>Drawn by code in Studio</dd>
                <dt>Lens effects</dt><dd>Python, added afterwards</dd>
                <dt>Sound</dt><dd>Free recordings, plus rain, wind, sea and bells made in code</dd>
              </dl>
              <div className="film-credit">
                <p>Story, characters, set, animation, camera and light were made for this film.</p>
                <p>Light beam textures: good_evening and Ozzypig (Roblox). Sound recordings: freesound.org (CC0).</p>
              </div>
            </div>
          </article>
          <article className="film-block film-second">
            <FilmPlayer film={dummyRemembers} sizes="(max-width: 1000px) 100vw, 720px" />
            <div className="film-info">
              <div>
                <h3>{dummyRemembers.title}</h3>
                <div className="arch-tags mag film-facts">
                  {dummyRemembers.facts.map((f) => <span className="hud-label" key={f}>{f}</span>)}
                </div>
                <p className="film-story">
                  A fighter has trained on the same wooden golem for years. It took every hit, and it
                  remembers every one. One evening it starts to fight back.
                </p>
                <p className="film-warn">Silent film, no dialogue. Contains flashing lights.</p>
              </div>
              <dl className="film-made">
                <dt>Models</dt><dd>Blender</dd>
                <dt>Movement and camera</dt><dd>Python, baked to keyframes</dd>
                <dt>Light, VFX, filming</dt><dd>Roblox Studio, Luau</dd>
                <dt>Abilities</dt><dd>11 from my <Link className="film-link" href="/vfx#abilities">VFX library</Link>, 2 rebuilt for the film</dd>
              </dl>
              <div className="film-credit">
                <p>
                  Story, camera, lighting, effects and most of the animation were made for this film. Some
                  ability poses use free Roblox toolbox animations by other creators.
                </p>
                <details>
                  <summary>Animation credits</summary>
                  <p>Toolbox animations uploaded by {dummyRemembers.toolboxCredits.join(", ")}.</p>
                </details>
              </div>
            </div>
          </article>
        </div>
      </section>

      {/* ============ VFX: a taste, the library itself is /vfx ============ */}
      <section className="section archive alt" id="vfx">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// VFX LIBRARY · 03"}</span>
            <h2 className="section-title neon-mag">VFX <span className="st-sub">{"// Roblox"}</span></h2>
            <div className="arch-tags mag">
              {COLLECTIONS.map((c) => (
                <span className="hud-label" key={c.id}>{c.groups.reduce((n, g) => n + g.clips.length, 0)} {c.title}</span>
              ))}
              <span className="hud-label">Built in Roblox Studio</span>
            </div>
          </Reveal>
          <ClipShowcase label="VFX" clips={vfxFeatured} />
          <OldClipLinks here={[...vfxFeatured, ...animationClips].map((c) => c.id)} />
          <div className="vdoors">
            {COLLECTIONS.map((c) => (
              <div className="vdoor" key={c.id}>
                <h3><Link href={`/vfx#${c.id}`} data-cursor="VIEW">{c.title} <ArrowRight size={18} /></Link></h3>
                <div className="vdoor-cats">
                  {c.groups.map((g) => (
                    <Link key={g.id} href={`/vfx#${g.id}`} prefetch={false}>
                      <i style={{ background: g.color }} aria-hidden />{g.label}
                    </Link>
                  ))}
                </div>
              </div>
            ))}
          </div>
          <Link className="btn btn-primary btn-mag" href="/vfx" data-cursor="VIEW">
            <Clapperboard size={18} /> Open the VFX library
          </Link>
        </div>
      </section>

      {/* ============ ANIMATION ============ */}
      <section className="section archive theme-anim" id="animation">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// ANIMATION REEL · 04"}</span>
            <h2 className="section-title neon-mag">Animation <span className="st-sub">{"// Blender"}</span></h2>
            <div className="arch-tags mag">
              <span className="hud-label">{animationClips.length} Clips</span>
              <span className="hud-label">Animated in Blender</span>
              <span className="hud-label">Shown clean, then with VFX</span>
            </div>
          </Reveal>
          <ClipShowcase
            label="Animation"
            theme="theme-anim"
            clips={animationClips}
            tabs={[{ group: "heizou", label: "Heizou combat kit" }, { group: "ability", label: "Ability kit" }]}
          />
        </div>
      </section>

      {/* ============ SKILLS MATRIX ============ */}
      <section className="section hud-grid" id="systems">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// TECHNICAL CAPABILITIES"}</span>
            <h2 className="section-title">Systems I engineer.</h2>
          </Reveal>
          <div className="matrix">
            {[
              { icon: <Swords size={18} />, title: "Combat & Gameplay", items: ["Free-flow combat", "Weapon abilities", "Hit detection", "Game loops"], proj: "Bloom Prison" },
              { icon: <Sparkles size={18} />, title: "VFX & Animation", items: ["Combat VFX", "Marker-driven effects", "Combo animation", "Blender to Roblox"], proj: "Heizou combat kit" },
              { icon: <Bot size={18} />, title: "AI & Game Logic", items: ["Enemy AI", "Boss behaviours", "Spawning", "State machines"], proj: "Bloom Prison" },
              { icon: <Boxes size={18} />, title: "Progression & Inventory", items: ["XP & unlocks", "Inventory", "Shops", "Save data"], proj: "Steal a Viral Squishy" },
              { icon: <Coins size={18} />, title: "Economy & Monetization", items: ["IAP", "Ads", "In-game economy", "Rebirth loops"], proj: "Roll For Brainrot" },
              { icon: <Gauge size={18} />, title: "Performance & Optimization", items: ["Profiling", "Draw-call budgets", "Streaming", "Mobile perf"], proj: "Roll Down" },
              { icon: <Cpu size={18} />, title: "Gameplay Programming", items: ["Unity / C#", "Roblox / Luau", "Physics", "Platform integration"], proj: "4 Reaction" },
            ].map((m, i) => (
              <Reveal key={m.title} delay={i * 50}>
                <div className="matrix-card hud-frame">
                  <div className="matrix-head"><span className="mx-ico">{m.icon}</span><h3>{m.title}</h3></div>
                  <ul>{m.items.map((it) => <li key={it}>{it}</li>)}</ul>
                  <div className="matrix-proj"><span className="hud-label">Proven in</span> {m.proj}</div>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ EXPERIENCE ============ */}
      <section className="section" id="experience">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// PROFESSIONAL HISTORY"}</span>
            <h2 className="section-title">Where I&apos;ve shipped games.</h2>
          </Reveal>
          <div className="exp-list">
            {[
              { date: "2026 to Present", current: true, co: "ZhenStudio", role: "Roblox Game Developer", tags: "Gameplay · UI · Weapons · Cutscenes · Performance", metric: "155K+ visits" },
              { date: "2024 to 2025", co: "UFD Studios", role: "Junior Unity Game Developer", tags: "Mobile · WebGL · IAP · Ads · Analytics", metric: "55K+ installs" },
              { date: "2024", co: "AIRIDev", role: "Unity 3D Developer Intern", tags: "Gameplay · Physics · Optimization", metric: "Internship" },
            ].map((e, i) => (
              <Reveal key={e.co} delay={i * 60}>
                <div className="exp-row hud-frame">
                  <div className={`er-date${e.current ? " er-current" : ""}`}>{e.date}</div>
                  <div>
                    <div className="er-co">{e.co}</div>
                    <div className="er-role">{e.role}</div>
                    <div className="er-tags">{e.tags}</div>
                  </div>
                  <span className="er-metric">{e.metric}</span>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ============ ABOUT ============ */}
      <section className="section" id="about">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// OPERATOR PROFILE"}</span>
            <h2 className="section-title">About.</h2>
          </Reveal>
          <Reveal className="about-lite">
            <p>
              I&apos;m a game developer working across Unity/C# and Roblox/Luau. I enjoy building the
              systems behind a game, from player controls and combat to progression, monetization,
              and platform integration, then optimizing and polishing until it ships.
            </p>
            <div className="about-facts">
              <span className="about-fact"><MapPin size={16} /> Based in Pakistan</span>
              <span className="about-fact"><Check size={16} /> Available for remote work</span>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ RESEARCH ============ */}
      <section className="section" id="research">
        <div className="container">
          <Reveal className="section-head">
            <span className="section-index">{"// RESEARCH / EXPERIMENTAL WORK"}</span>
            <h2 className="section-title">Beyond games.</h2>
          </Reveal>
          <Reveal className="pub hud-frame">
            <div className="pub-icon"><FileText size={22} /></div>
            <div>
              <h3>Meta-Space: Pioneering Education in the Metaverse</h3>
              <div className="pub-venue">Unreal Engine 4 · MetaHuman · Agora · IJIST, UET Peshawar</div>
              <p>
                My final-year research project: an immersive virtual classroom built in Unreal Engine 4,
                with MetaHuman avatars for presence and Agora SDK for real-time voice and file sharing.
              </p>
              <a className="link-btn primary" href="https://journal.50sea.com/index.php/IJIST/article/view/768" target="_blank" rel="noopener" data-cursor="OPEN">
                <FileText size={16} /> Read the paper <ArrowRight size={15} />
              </a>
            </div>
          </Reveal>
        </div>
      </section>

      {/* ============ CONTACT / TRANSMISSION ============ */}
      <section className="section" id="contact">
        <div className="container">
          <Reveal className="contact-term hud-frame">
            <div className="term-bar">
              <span className="holo-dot" /><span className="holo-dot" /><span className="holo-dot" />
              <span className="term-title">transmission@hussnain:~</span>
            </div>
            <div className="term-body">
              <p className="term-line"><span className="term-prompt">$</span> open_connection --to &quot;hussnain-sajjad&quot;</p>
              <h2 className="term-head">Ready to build something?</h2>
              <p className="term-sub">
                Open to game development roles, freelance projects, and interesting collaborations.
              </p>
              <div className="contact-actions">
                <a className="btn btn-primary" href={MAIL} target="_blank" rel="noopener" data-cursor="EMAIL">
                  <Mail size={18} /> Email me
                </a>
                <a className="btn btn-ghost" href={LINKEDIN} target="_blank" rel="noopener" data-cursor="OPEN">
                  <LinkedinIcon size={18} /> LinkedIn
                </a>
              </div>
            </div>
          </Reveal>
        </div>
      </section>
    </main>
  );
}
