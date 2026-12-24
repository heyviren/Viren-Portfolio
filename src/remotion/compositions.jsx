/* Remotion compositions that play live in the Work section as animated
   product demos. Each one loops; everything is driven by the frame number. */
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig, Easing } from 'remotion'

export const DEMO = { width: 1280, height: 800, fps: 30, durationInFrames: 210 }

const display = "'Anta', system-ui, sans-serif"
const mono = "'DM Mono', ui-monospace, monospace"
const serif = "'Instrument Serif', Georgia, serif"
const clamp = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }

// Fade the whole scene in and out so the loop is seamless.
const useLoopFade = () => {
  const frame = useCurrentFrame()
  const { durationInFrames } = useVideoConfig()
  return interpolate(frame, [0, 12, durationInFrames - 14, durationInFrames - 1], [0, 1, 1, 0], clamp)
}

const pop = (frame, fps, delay, cfg = { damping: 14, mass: 0.7 }) => spring({ frame: frame - delay, fps, config: cfg })

/* ---------------- OneVault ---------------- */
const vaultNav = ['Passwords', 'Notes', 'Expenses', 'Reminders']
const bars = [40, 65, 30, 80, 55, 92, 48, 70, 36, 84, 60, 74]

export function OneVaultDemo() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const fade = useLoopFade()
  const active = Math.min(3, Math.floor(interpolate(frame, [20, 170], [0, 4], clamp)))
  const spend = Math.round(interpolate(frame, [30, 110], [0, 24580], { ...clamp, easing: Easing.out(Easing.cubic) }))
  const toast = pop(frame, fps, 120, { damping: 16 })
  const toastOut = interpolate(frame, [175, 190], [0, 1], clamp)
  const lock = pop(frame, fps, 10)
  const shine = interpolate(frame % 90, [0, 90], [-30, 130])

  return (
    <AbsoluteFill style={{ background: '#07090d', fontFamily: mono, color: '#cfd5dd', opacity: fade }}>
      <AbsoluteFill style={{ background: 'radial-gradient(70% 60% at 75% 20%, rgba(201,167,124,0.18), transparent 70%)' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'grid', gridTemplateColumns: '280px 1fr' }}>
        {/* sidebar */}
        <div style={{ borderRight: '1px solid rgba(255,255,255,0.07)', padding: '44px 32px', display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginBottom: 36 }}>
            <div
              style={{
                width: 44,
                height: 44,
                borderRadius: 12,
                background: 'linear-gradient(135deg,#c9a77c,#8a6a45)',
                display: 'grid',
                placeItems: 'center',
                fontSize: 22,
                color: '#07090d',
                transform: `scale(${lock}) rotate(${(1 - lock) * -90}deg)`,
              }}
            >
              ⬢
            </div>
            <b style={{ fontFamily: display, fontWeight: 400, fontSize: 30, color: '#fff' }}>OneVault</b>
          </div>
          {vaultNav.map((n, i) => (
            <div
              key={n}
              style={{
                padding: '14px 18px',
                borderRadius: 12,
                fontSize: 20,
                background: i === active ? 'rgba(201,167,124,0.14)' : 'transparent',
                color: i === active ? '#c9a77c' : 'rgba(207,213,221,0.6)',
                transform: `translateX(${interpolate(pop(frame, fps, 4 + i * 4), [0, 1], [-40, 0])}px)`,
                opacity: pop(frame, fps, 4 + i * 4),
              }}
            >
              {n}
            </div>
          ))}
        </div>

        {/* main */}
        <div style={{ padding: 44, display: 'grid', gridTemplateRows: 'auto 1fr auto', gap: 24 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div style={{ fontSize: 18, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8b919a' }}>Dashboard</div>
            <div style={{ padding: '10px 18px', borderRadius: 99, border: '1px solid rgba(94,224,138,0.4)', color: '#5ee08a', fontSize: 16 }}>
              ● End-to-end encrypted
            </div>
          </div>

          <div
            style={{
              position: 'relative',
              overflow: 'hidden',
              borderRadius: 24,
              padding: 32,
              background: 'rgba(255,255,255,0.04)',
              border: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              flexDirection: 'column',
              transform: `translateY(${interpolate(pop(frame, fps, 16), [0, 1], [60, 0])}px)`,
              opacity: pop(frame, fps, 16),
            }}
          >
            <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${shine - 20}%, rgba(255,255,255,0.06) ${shine}%, transparent ${shine + 20}%)` }} />
            <small style={{ fontSize: 18, color: '#8b919a' }}>Monthly spend</small>
            <strong style={{ fontFamily: display, fontWeight: 400, fontSize: 72, color: '#fff', marginTop: 6 }}>₹ {spend.toLocaleString('en-IN')}</strong>
            <div style={{ flex: 1, display: 'flex', alignItems: 'flex-end', gap: 14, marginTop: 24 }}>
              {bars.map((h, i) => (
                <span
                  key={i}
                  style={{
                    flex: 1,
                    height: `${h * pop(frame, fps, 28 + i * 3, { damping: 12 })}%`,
                    borderRadius: '8px 8px 0 0',
                    background: i === 5 ? 'linear-gradient(to top, rgba(201,167,124,0.4), #e8c89d)' : 'linear-gradient(to top, rgba(201,167,124,0.12), rgba(201,167,124,0.55))',
                  }}
                />
              ))}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 20 }}>
            {[
              ['🔒', Math.round(interpolate(frame, [50, 100], [0, 18], clamp)), 'logins'],
              ['📝', Math.round(interpolate(frame, [56, 106], [0, 42], clamp)), 'notes'],
              ['⏰', Math.round(interpolate(frame, [62, 112], [0, 6], clamp)), 'reminders'],
            ].map(([icon, n, label], i) => (
              <div
                key={label}
                style={{
                  padding: '22px 24px',
                  borderRadius: 20,
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  fontSize: 22,
                  transform: `scale(${interpolate(pop(frame, fps, 44 + i * 6), [0, 1], [0.7, 1])})`,
                  opacity: pop(frame, fps, 44 + i * 6),
                }}
              >
                {icon} <b style={{ fontFamily: display, fontWeight: 400, color: '#fff', fontSize: 30 }}>{n}</b> {label}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* reminder toast */}
      <div
        style={{
          position: 'absolute',
          right: 44,
          top: 110,
          padding: '20px 26px',
          borderRadius: 18,
          background: 'rgba(20,26,36,0.92)',
          border: '1px solid rgba(201,167,124,0.4)',
          boxShadow: '0 30px 60px rgba(0,0,0,0.5)',
          fontSize: 20,
          color: '#fff',
          transform: `translateX(${interpolate(toast, [0, 1], [420, 0]) + toastOut * 420}px)`,
        }}
      >
        ⏰ Reminder · <span style={{ color: '#c9a77c' }}>Pay electricity bill</span>
      </div>
    </AbsoluteFill>
  )
}

/* ---------------- Chocoza ---------------- */
const products = [
  { name: 'Dark 72%', price: '₹ 349', tone: ['#4a2416', '#21100a'] },
  { name: 'Hazelnut', price: '₹ 399', tone: ['#7a4527', '#3a1d10'] },
  { name: 'Sea salt', price: '₹ 379', tone: ['#5d321d', '#2a150c'] },
]

export function ChocozaDemo() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const fade = useLoopFade()

  // cursor path: towards product 2's button, click, then product 3
  const cx = interpolate(frame, [70, 100, 130, 150], [1100, 640, 640, 1000], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  const cy = interpolate(frame, [70, 100, 130, 150], [760, 668, 668, 668], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  const click1 = frame >= 102 && frame < 110
  const click2 = frame >= 152 && frame < 160
  const cart = (frame >= 106 ? 1 : 0) + (frame >= 156 ? 1 : 0)
  const badge = pop(frame, fps, frame >= 156 ? 156 : 106, { damping: 8 })
  const toast = pop(frame, fps, 108, { damping: 15 })
  const toastOut = interpolate(frame, [178, 192], [0, 1], clamp)

  return (
    <AbsoluteFill style={{ background: '#f6ede2', color: '#3a2014', fontFamily: mono, opacity: fade }}>
      {/* nav */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '30px 48px', borderBottom: '1px solid rgba(58,32,20,0.1)' }}>
        <b style={{ fontFamily: serif, fontStyle: 'italic', fontWeight: 400, fontSize: 40 }}>Chocoza</b>
        <div style={{ display: 'flex', gap: 36, fontSize: 18, opacity: 0.75 }}>
          <span>Shop</span>
          <span>Story</span>
          <span>Gifts</span>
        </div>
        <div style={{ position: 'relative', fontSize: 30 }}>
          🛍
          <span
            style={{
              position: 'absolute',
              top: -8,
              right: -14,
              minWidth: 26,
              height: 26,
              borderRadius: 13,
              background: '#9b5b33',
              color: '#fff',
              fontSize: 15,
              display: 'grid',
              placeItems: 'center',
              transform: `scale(${cart ? badge : 0})`,
            }}
          >
            {cart}
          </span>
        </div>
      </div>

      {/* hero line */}
      <div style={{ padding: '40px 48px 0' }}>
        <small style={{ fontSize: 18, opacity: 0.6, letterSpacing: '0.16em', textTransform: 'uppercase' }}>Handmade in small batches</small>
        <div style={{ fontFamily: display, fontSize: 64, lineHeight: 1.05, marginTop: 10, overflow: 'hidden' }}>
          {['Dark,', 'rich,'].map((w, i) => (
            <span key={w} style={{ display: 'inline-block', marginRight: 18, transform: `translateY(${interpolate(pop(frame, fps, 6 + i * 5), [0, 1], [90, 0])}px)` }}>
              {w}
            </span>
          ))}
          <span style={{ display: 'inline-block', fontFamily: serif, fontStyle: 'italic', color: '#9b5b33', transform: `translateY(${interpolate(pop(frame, fps, 16), [0, 1], [90, 0])}px)` }}>
            unforgettable.
          </span>
        </div>
      </div>

      {/* products */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 28, padding: '34px 48px' }}>
        {products.map((p, i) => {
          const s = pop(frame, fps, 24 + i * 7, { damping: 13 })
          const pressed = (i === 1 && click1) || (i === 2 && click2)
          return (
            <div
              key={p.name}
              style={{
                borderRadius: 24,
                background: '#fff',
                padding: 20,
                boxShadow: '0 20px 40px rgba(58,32,20,0.12)',
                transform: `translateY(${interpolate(s, [0, 1], [120, 0])}px) rotate(${interpolate(s, [0, 1], [6, 0])}deg)`,
                opacity: s,
              }}
            >
              <div
                style={{
                  height: 170,
                  borderRadius: 16,
                  background: `linear-gradient(135deg, ${p.tone[0]}, ${p.tone[1]})`,
                  display: 'grid',
                  gridTemplateColumns: 'repeat(4, 1fr)',
                  gap: 8,
                  padding: 18,
                }}
              >
                {Array.from({ length: 8 }).map((_, k) => (
                  <span key={k} style={{ borderRadius: 8, background: 'rgba(255,255,255,0.06)', boxShadow: 'inset 2px 2px 3px rgba(255,255,255,0.12), inset -2px -2px 4px rgba(0,0,0,0.35)' }} />
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', margin: '16px 4px 14px', fontSize: 20 }}>
                <span>{p.name}</span>
                <b style={{ fontWeight: 500 }}>{p.price}</b>
              </div>
              <div
                style={{
                  textAlign: 'center',
                  padding: '12px 0',
                  borderRadius: 99,
                  fontSize: 17,
                  background: pressed ? '#9b5b33' : '#3a2014',
                  color: '#f6ede2',
                  transform: `scale(${pressed ? 0.94 : 1})`,
                }}
              >
                Add to cart
              </div>
            </div>
          )
        })}
      </div>

      {/* toast */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 120,
          padding: '16px 26px',
          borderRadius: 99,
          background: '#3a2014',
          color: '#f6ede2',
          fontSize: 19,
          transform: `translate(-50%, ${interpolate(toast, [0, 1], [-140, 0]) - toastOut * 140}px)`,
        }}
      >
        ✓ Added to cart
      </div>

      {/* cursor */}
      <svg
        width="34"
        height="34"
        viewBox="0 0 24 24"
        style={{ position: 'absolute', left: cx, top: cy, transform: `scale(${click1 || click2 ? 0.85 : 1})`, filter: 'drop-shadow(0 4px 6px rgba(0,0,0,0.3))' }}
      >
        <path d="M4 2l16 9-7 2-3 7z" fill="#fff" stroke="#3a2014" strokeWidth="1.5" strokeLinejoin="round" />
      </svg>
    </AbsoluteFill>
  )
}

/* ---------------- Softbox (Othermatter) ---------------- */
const garments = [
  { tone: '#d9cfc4', shape: 'tee' },
  { tone: '#2b2b2e', shape: 'hoodie' },
  { tone: '#b9a99a', shape: 'tee' },
  { tone: '#e8e2da', shape: 'hoodie' },
]

function Garment({ tone, shape }) {
  const tee = 'M30 18 L52 8 Q60 16 68 8 L90 18 L104 42 L88 50 L84 40 L84 112 L36 112 L36 40 L32 50 L16 42 Z'
  const hoodie = 'M28 24 Q40 6 60 6 Q80 6 92 24 L108 60 L92 66 L86 52 L86 114 L34 114 L34 52 L28 66 L12 60 Z'
  return (
    <svg viewBox="0 0 120 120" style={{ width: '72%', height: '72%' }}>
      <path d={shape === 'tee' ? tee : hoodie} fill={tone} stroke="rgba(0,0,0,0.12)" strokeWidth="1.5" strokeLinejoin="round" />
    </svg>
  )
}

export function SoftboxDemo() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const fade = useLoopFade()
  // the product rail glides sideways, one card at a time
  const slide = interpolate(frame, [70, 100, 130, 160], [0, -1, -1, -2], { ...clamp, easing: Easing.inOut(Easing.cubic) })
  const title = pop(frame, fps, 6, { damping: 16 })

  return (
    <AbsoluteFill style={{ background: '#f1ede7', color: '#1d1d1f', fontFamily: mono, opacity: fade }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '30px 48px' }}>
        <b style={{ fontFamily: display, fontWeight: 400, fontSize: 38, letterSpacing: '-0.02em' }}>softbox</b>
        <div style={{ display: 'flex', gap: 34, fontSize: 18, opacity: 0.7 }}>
          <span>New</span>
          <span>Shop</span>
          <span>About</span>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.25fr', gap: 40, padding: '20px 48px', alignItems: 'center', height: 640 }}>
        <div>
          <small style={{ fontSize: 18, letterSpacing: '0.2em', textTransform: 'uppercase', opacity: 0.55 }}>New collection</small>
          <div style={{ overflow: 'hidden', marginTop: 14 }}>
            <div style={{ fontFamily: display, fontSize: 92, lineHeight: 0.95, transform: `translateY(${interpolate(title, [0, 1], [110, 0])}%)` }}>Soft by</div>
          </div>
          <div style={{ overflow: 'hidden' }}>
            <div style={{ fontFamily: serif, fontStyle: 'italic', fontSize: 104, lineHeight: 1, color: '#8a6f5a', transform: `translateY(${interpolate(pop(frame, fps, 14, { damping: 16 }), [0, 1], [110, 0])}%)` }}>
              design.
            </div>
          </div>
          <div
            style={{
              display: 'inline-block',
              marginTop: 34,
              padding: '16px 30px',
              borderRadius: 99,
              background: '#1d1d1f',
              color: '#f1ede7',
              fontSize: 19,
              opacity: pop(frame, fps, 26),
            }}
          >
            Shop the drop →
          </div>
        </div>

        <div style={{ position: 'relative', height: 520, overflow: 'hidden' }}>
          <div style={{ display: 'flex', gap: 28, transform: `translateX(${slide * 308}px)` }}>
            {garments.map((g, i) => {
              const s = pop(frame, fps, 20 + i * 6, { damping: 14 })
              return (
                <div
                  key={i}
                  style={{
                    flexShrink: 0,
                    width: 280,
                    height: 500,
                    borderRadius: 28,
                    background: i % 2 ? '#e6e0d8' : '#ddd5cb',
                    display: 'grid',
                    placeItems: 'center',
                    transform: `translateY(${interpolate(s, [0, 1], [140, 0])}px) rotate(${interpolate(s, [0, 1], [5, 0])}deg)`,
                    opacity: s,
                  }}
                >
                  <Garment {...g} />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </AbsoluteFill>
  )
}

/* ---------------- Rudra Diamond Tools (Othermatter) ---------------- */
const rudraProducts = ['Diamond Sieve', 'Diamond Loupe', 'Diamond Tweezer', 'Ring Sizer', 'Washing Jar', 'Diamond Tripod']

function Diamond({ size = 120, glow = 1 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100">
      <defs>
        <linearGradient id="rd-g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.5" stopColor="#bcd3ea" />
          <stop offset="1" stopColor="#6d8db0" />
        </linearGradient>
      </defs>
      <g opacity={glow}>
        <path d="M20 36 L35 18 L65 18 L80 36 L50 86 Z" fill="url(#rd-g)" stroke="#e9f2fb" strokeWidth="1.2" />
        <path d="M20 36 L80 36 M35 18 L42 36 L50 86 L58 36 L65 18 M42 36 L50 18 L58 36" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth="1" />
      </g>
    </svg>
  )
}

export function RudraDemo() {
  const frame = useCurrentFrame()
  const { fps } = useVideoConfig()
  const fade = useLoopFade()
  const spin = interpolate(frame, [0, 210], [0, 360])
  const years = Math.round(interpolate(frame, [30, 90], [0, 30], clamp))

  return (
    <AbsoluteFill style={{ background: '#0b1622', color: '#e6eef7', fontFamily: mono, opacity: fade }}>
      <AbsoluteFill style={{ background: 'radial-gradient(60% 70% at 78% 35%, rgba(120,170,220,0.22), transparent 70%)' }} />
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '30px 48px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <b style={{ fontFamily: display, fontWeight: 400, fontSize: 34 }}>
          RUDRA<span style={{ color: '#8fb4da' }}>®</span>
        </b>
        <div style={{ display: 'flex', gap: 32, fontSize: 17, opacity: 0.7 }}>
          <span>Products</span>
          <span>Services</span>
          <span>Global buyers</span>
        </div>
        <div style={{ padding: '10px 20px', borderRadius: 99, border: '1px solid rgba(143,180,218,0.5)', fontSize: 16, color: '#8fb4da' }}>Request a quote</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', padding: '44px 48px 0', alignItems: 'center' }}>
        <div>
          <small style={{ fontSize: 17, letterSpacing: '0.2em', textTransform: 'uppercase', color: '#8fb4da', opacity: pop(frame, fps, 4) }}>
            Navsari, India · Since 1995
          </small>
          <div style={{ fontFamily: display, fontSize: 66, lineHeight: 1.02, marginTop: 14, overflow: 'hidden' }}>
            {['Diamond tools,', 'made to'].map((w, i) => (
              <div key={w} style={{ transform: `translateY(${interpolate(pop(frame, fps, 8 + i * 5, { damping: 16 }), [0, 1], [110, 0])}%)` }}>
                {w}
              </div>
            ))}
            <div style={{ fontFamily: serif, fontStyle: 'italic', color: '#a9c8e6', transform: `translateY(${interpolate(pop(frame, fps, 18, { damping: 16 }), [0, 1], [110, 0])}%)` }}>
              precision.
            </div>
          </div>
          <div style={{ display: 'flex', gap: 40, marginTop: 30, opacity: pop(frame, fps, 30) }}>
            <div>
              <b style={{ fontFamily: display, fontWeight: 400, fontSize: 44 }}>{years}+</b>
              <div style={{ fontSize: 15, opacity: 0.6 }}>years of making tools</div>
            </div>
            <div>
              <b style={{ fontFamily: display, fontWeight: 400, fontSize: 44 }}>12</b>
              <div style={{ fontSize: 15, opacity: 0.6 }}>product lines</div>
            </div>
            <div>
              <b style={{ fontFamily: display, fontWeight: 400, fontSize: 44 }}>🌍</b>
              <div style={{ fontSize: 15, opacity: 0.6 }}>ships worldwide</div>
            </div>
          </div>
        </div>
        <div style={{ display: 'grid', placeItems: 'center', height: 340, perspective: 800 }}>
          <div style={{ transform: `rotateY(${spin}deg) scale(${pop(frame, fps, 10, { damping: 10 })})`, filter: 'drop-shadow(0 0 40px rgba(169,200,230,0.45))' }}>
            <Diamond size={240} />
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 14, padding: '26px 48px' }}>
        {rudraProducts.map((n, i) => {
          const s = pop(frame, fps, 60 + i * 6, { damping: 14 })
          return (
            <div
              key={n}
              style={{
                padding: '18px 12px',
                borderRadius: 16,
                textAlign: 'center',
                fontSize: 15,
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid rgba(255,255,255,0.1)',
                transform: `translateY(${interpolate(s, [0, 1], [60, 0])}px)`,
                opacity: s,
              }}
            >
              {n}
            </div>
          )
        })}
      </div>
    </AbsoluteFill>
  )
}
