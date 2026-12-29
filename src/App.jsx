import { lazy, Suspense, useEffect, useLayoutEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { heroProgress } from './three/progress.js'

// Heavy graphics load after the page is interactive, in their own chunks.
const HeroScene = lazy(() => import('./three/HeroScene.jsx'))
const ProjectDemo = lazy(() => import('./remotion/ProjectDemo.jsx'))

gsap.registerPlugin(ScrollTrigger)
// Phones resize the viewport when the address bar hides; don't recalculate every time.
ScrollTrigger.config({ ignoreMobileResize: true })

const menuLinks = [
  { href: '#about', label: 'About' },
  { href: '#work', label: 'Work' },
  { href: '#othermatter', label: 'Other Matter' },
  { href: '#services', label: 'Services' },
  { href: '#journey', label: 'Journey' },
  { href: '#contact', label: 'Contact' },
]

const EMAIL = 'hello@patelviren.com'

// Clipboard API needs a secure context; fall back to a hidden textarea.
async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    const ta = document.createElement('textarea')
    ta.value = text
    ta.setAttribute('readonly', '')
    ta.style.cssText = 'position:fixed;opacity:0;pointer-events:none'
    document.body.appendChild(ta)
    ta.select()
    let ok = false
    try {
      ok = document.execCommand('copy')
    } catch {
      ok = false
    }
    ta.remove()
    return ok
  }
}

/* Email link plus a Copy button, for visitors without a mail app. */
function EmailCopy({ className = '', tabIndex }) {
  const [state, setState] = useState('idle') // idle | copied | failed
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const onCopy = async () => {
    const ok = await copyText(EMAIL)
    setState(ok ? 'copied' : 'failed')
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setState('idle'), 2200)
  }
  const label = state === 'copied' ? 'Copied ✓' : state === 'failed' ? 'Press Ctrl+C' : 'Copy'
  return (
    <div className={`email-copy ${className}`}>
      <a href={`mailto:${EMAIL}`} tabIndex={tabIndex}>
        {EMAIL}
      </a>
      <button
        type="button"
        className={`copy-btn ${state}`}
        onClick={onCopy}
        tabIndex={tabIndex}
        aria-label={`Copy email address ${EMAIL}`}
        data-cursor="Copy"
      >
        {label}
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {state === 'copied' ? 'Email address copied to clipboard' : state === 'failed' ? 'Could not copy. Select the address and copy it manually.' : ''}
      </span>
    </div>
  )
}

/* ---------- contact form (Formspree) ---------- */
const FORM_ENDPOINT = 'https://formspree.io/f/xaejaqgo'

function ContactForm() {
  const [status, setStatus] = useState('idle') // idle | sending | sent | error
  const [error, setError] = useState('')
  const onSubmit = async (e) => {
    e.preventDefault()
    const form = e.currentTarget
    setStatus('sending')
    setError('')
    try {
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
      if (res.ok) {
        form.reset()
        setStatus('sent')
        return
      }
      const data = await res.json().catch(() => ({}))
      setError(data.errors?.map((x) => x.message).join(' ') || '')
      setStatus('error')
    } catch {
      setStatus('error')
    }
  }
  return (
    <form id="contact-form" className={`contact-form ${status}`} action={FORM_ENDPOINT} method="POST" onSubmit={onSubmit}>
      <input type="hidden" name="_subject" value="New message from patelviren.com" />
      <input type="text" name="_gotcha" className="hp" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <label className="field">
        <span>Your name</span>
        <input name="name" required maxLength={100} autoComplete="name" placeholder="Jane Doe" />
      </label>
      <label className="field">
        <span>Your email</span>
        <input name="email" type="email" required maxLength={150} autoComplete="email" inputMode="email" placeholder="jane@company.com" />
      </label>
      <label className="field full">
        <span>Tell me about your project</span>
        <textarea name="message" required rows={4} maxLength={5000} placeholder="What are you building, and when do you need it?" />
      </label>
      <div className="form-foot full">
        <button type="submit" className="btn magnetic" disabled={status === 'sending'} data-cursor="Send">
          {status === 'sending' ? 'Sending…' : 'Send message'} <Arrow />
        </button>
        <p className="form-status" role="status" aria-live="polite">
          {status === 'sent' && 'Thanks, your message is on its way. I’ll reply within a day or two.'}
          {status === 'error' && (error || `Sorry, that didn’t send. Please try again, or email ${EMAIL}.`)}
        </p>
      </div>
    </form>
  )
}

/* ---------- data ---------- */
const OTHERMATTER = {
  name: 'Other Matter',
  site: 'https://theothermatter.com/',
  instagram: 'https://www.instagram.com/_othermatter_/',
  handle: '@_othermatter_',
}

const projects = [
  {
    no: '01',
    kind: 'Fashion e-commerce',
    name: 'Softbox',
    text: 'A clothing store in real-time 3D. Five garments float under studio softboxes; visitors turn and recolour each piece, relight the set themselves and shop from a full bag and checkout.',
    stack: ['Three.js', 'WebGL', 'JavaScript'],
    tags: ['Real-time 3D', 'Other Matter'],
    shots: [
      ['/images/work/softbox-1.webp', 'Softbox home page: a red puffer jacket floating in 3D'],
      ['/images/work/softbox-2.webp', 'A Softbox garment seen up close'],
      ['/images/work/softbox-3.webp', 'The Softbox set, which visitors relight themselves'],
    ],
    theme: 'softbox',
    url: 'https://softbox-clothing.vercel.app/',
    studio: true,
  },
  {
    no: '02',
    kind: 'Manufacturer & exporter',
    name: 'Rudra Diamond Tools',
    text: 'A new website for Rudra Diamond Tools by Vishwa Engineering, makers of diamond sieves, loupes and grading tools since 1995, built to win buyers from search worldwide.',
    stack: ['Next.js', 'TypeScript', 'SEO'],
    tags: ['Since 1995', 'Other Matter'],
    shots: [
      ['/images/work/rudra-1.webp', 'Rudra Diamond Tools home page'],
      ['/images/work/rudra-2.webp', 'Rudra tools grouped by job'],
      ['/images/work/rudra-3.webp', 'Where Rudra tools ship'],
    ],
    theme: 'rudra',
    url: 'https://rudradiamondtools.com/',
    studio: true,
  },
  {
    no: '03',
    kind: 'Concept · Luxury real estate',
    name: 'Maison Lueur',
    text: 'A scroll-driven film of a villa above the sea. The house wakes room by room as you scroll, through nine chapters, then a floor plan you can click and short films of its materials.',
    stack: ['Three.js', 'Remotion', 'HyperFrames', 'Next.js'],
    tags: ['Scroll film', 'Other Matter'],
    shots: [
      ['/images/work/lueur-1.webp', 'Maison Lueur opening screen: the villa on a hillside above the sea at blue hour'],
      ['/images/work/lueur-2.webp', 'La Suite: the main bedroom lit by its bedside lamps'],
      ['/images/work/lueur-3.webp', 'La Maison: the villa opened up, with every room labelled'],
    ],
    theme: 'lueur',
    url: 'https://maison-lueur-ecru.vercel.app/',
    studio: true,
  },
  {
    no: '04',
    kind: 'Concept · Architecture',
    name: 'Skyroot Tower',
    text: 'An interactive 3D website for a concept 32-floor tower set in 2077. Visitors fly around the building as they scroll, switch between morning and night, open any floor as a cutaway plan and stand inside any room.',
    stack: ['Three.js', 'WebGL', 'Vite'],
    tags: ['Real-time 3D', 'Other Matter'],
    shots: [
      ['/images/work/skyroot-1.webp', 'Skyroot Tower home page: the tower lit at night'],
      ['/images/work/skyroot-2.webp', 'Floor 17 of Skyroot Tower, its plan beside the tower in morning light'],
      ['/images/work/skyroot-3.webp', 'Floor 28, a sky villa, opened as a 3D cutaway with its plan'],
    ],
    theme: 'skyroot',
    url: 'https://skyroot-tower.vercel.app/',
    studio: true,
  },
  {
    no: '05',
    kind: 'Concept · Architecture & interiors',
    name: 'Lintel',
    text: 'A website for a concept architecture and interiors studio. Scrolling flies visitors over the pool of a villa at dusk, through its front door and into five 360° photographed rooms. They can also try four finishes on the house, from dusk to night.',
    stack: ['Three.js', 'Remotion', 'HyperFrames', 'Vite'],
    tags: ['Scroll film', 'Other Matter'],
    shots: [
      ['/images/work/lintel-1.webp', 'Lintel home page: a cedar and glass villa at dusk with the studio name behind it'],
      ['/images/work/lintel-2.webp', 'The open front door of the villa, with the photographed rooms behind it'],
      ['/images/work/lintel-3.webp', 'The finish picker, showing the villa in lime render at night'],
    ],
    theme: 'lintel',
    url: 'https://lintel-studio-ruddy.vercel.app/',
    studio: true,
  },
  {
    no: '06',
    kind: 'Home bakery store',
    name: 'Chocoza',
    text: 'The online store for Chocoza, a home bakery: NYC-style cookies and handmade chocolate that visitors spin in 3D, with every order sent straight to WhatsApp.',
    stack: ['Next.js', 'Three.js', 'Tailwind'],
    tags: ['Handmade', 'Other Matter'],
    shots: [
      ['/images/work/chocoza-1.webp', 'Chocoza home page: a chocolate chip cookie above the name CHOCOZA'],
      ['/images/work/chocoza-2.webp', 'A cookie broken open with melted chocolate, in 3D'],
      ['/images/work/chocoza-3.webp', 'The Choco Orange cookie tin, with prices and Add buttons'],
    ],
    theme: 'choco',
    url: 'https://chocoza-two.vercel.app/',
    studio: true,
  },
  {
    no: '07',
    kind: 'Private productivity',
    name: 'OneVault',
    text: 'A personal digital vault for passwords, notes, expenses and reminders.',
    stack: ['React', 'Supabase', 'Tailwind'],
    tags: ['Secure', 'Private'],
    theme: 'vault',
  },
]

const services = [
  { no: '01', title: 'Websites', text: 'Modern, responsive experiences built around the brand.', bits: ['Landing pages', 'Portfolios', 'Brand sites'] },
  { no: '02', title: 'Web Apps', text: 'Functional products with authentication, databases and polished UX.', bits: ['Dashboards', 'Auth & data', 'SaaS tools'] },
  { no: '03', title: 'E-commerce', text: 'Fast storefronts and product experiences designed to convert.', bits: ['Storefronts', 'CMS', 'Checkout flows'] },
]

const stack = [
  { icon: '⚛', name: 'React' },
  { icon: 'N', name: 'Next.js' },
  { icon: 'TS', name: 'TypeScript' },
  { icon: 'JS', name: 'JavaScript' },
  { icon: '≋', name: 'Tailwind' },
  { icon: 'ϟ', name: 'Supabase' },
  { icon: '⌘', name: 'GitHub' },
  { icon: '▲', name: 'Vercel' },
]

const journey = [
  { year: '2021', title: 'Full Stack Web Development Course', sub: 'Where code started' },
  { year: '2021 — 2025', title: 'Projects & Freelance Work', sub: 'Real clients, real products' },
  { year: '2026', title: 'Frontend Developer', sub: 'Building bigger things' },
]

const statement =
  'I’m Viren Patel, a frontend developer from Navsari, India. I help brands and individuals turn ideas into fast, responsive and memorable web experiences — where clean code meets thoughtful design, and every scroll feels intentional.'

/* ---------- helpers ---------- */
// Letters are split for animation but stay real text in the DOM,
// so search engines and screen readers read each heading once.
const Chars = ({ text, className = '' }) => (
  <span className={`split ${className}`}>
    {[...text].map((c, i) => (
      <span className="char" key={i}>
        {c === ' ' ? '\u00A0' : c}
      </span>
    ))}
  </span>
)

const Words = ({ text }) => (
  <>
    {text.split(' ').map((w, i) => (
      <span className="word" key={i}>
        {w}{' '}
      </span>
    ))}
  </>
)

const Arrow = () => (
  <span className="arrow" aria-hidden="true">
    ↗
  </span>
)

/* Plays the HyperFrames showreel only while it is on screen. */
function Showreel({ reduce }) {
  const ref = useRef(null)
  useEffect(() => {
    const v = ref.current
    if (!v || reduce) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {})
        else v.pause()
      },
      { threshold: 0.25 },
    )
    io.observe(v)
    return () => io.disconnect()
  }, [reduce])
  return (
    <video
      ref={ref}
      className="reel-video"
      muted
      loop
      playsInline
      preload="metadata"
      controls={reduce}
      poster="/videos/showreel-poster.jpg"
      width="1280"
      height="720"
      aria-label="Showreel: Design, develop, deliver. OneVault and Chocoza projects, the tools I use, and my name, Viren Patel."
    >
      <source src="/videos/showreel-720.webm" type="video/webm" />
      <source src="/videos/showreel-720.mp4" type="video/mp4" />
    </video>
  )
}

/* ---------- app ---------- */
export default function App() {
  const root = useRef(null)
  const [loaded, setLoaded] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  // 3D and live demos only mount in the browser, after hydration.
  const [client, setClient] = useState({ ready: false, reduce: false, webgl: false })
  useEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let webgl = false
    try {
      const c = document.createElement('canvas')
      webgl = !!(c.getContext('webgl2') || c.getContext('webgl'))
    } catch {
      webgl = false
    }
    setClient({ ready: true, reduce, webgl })
  }, [])

  /* mobile menu: lock scroll + Escape to close */
  const menuWasOpen = useRef(false)
  useEffect(() => {
    const lenis = window.__lenis
    if (menuOpen) {
      lenis?.stop()
      document.documentElement.classList.add('menu-open')
    } else if (menuWasOpen.current) {
      lenis?.start()
      document.documentElement.classList.remove('menu-open')
    }
    menuWasOpen.current = menuOpen
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [menuOpen])

  useLayoutEffect(() => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.classList.toggle('reduce', reduce)

    /* smooth scroll */
    let lenis
    const raf = (t) => lenis?.raf(t * 1000)
    if (!reduce) {
      lenis = new Lenis({ lerp: 0.09, smoothWheel: true })
      lenis.on('scroll', ScrollTrigger.update)
      gsap.ticker.add(raf)
      gsap.ticker.lagSmoothing(0)
      lenis.stop()
      window.__lenis = lenis
    }

    const anchorClick = (e) => {
      const a = e.target.closest('a[href^="#"]')
      if (!a) return
      const id = a.getAttribute('href')
      const el = id === '#' ? null : document.querySelector(id)
      if (!el) return
      e.preventDefault()
      if (lenis) {
        lenis.start()
        lenis.scrollTo(el, { duration: 1.6, force: true })
      }
      else el.scrollIntoView()
    }
    document.addEventListener('click', anchorClick)

    const ctx = gsap.context(() => {
      /* ---------- preloader ---------- */
      const counter = { v: 0 }
      const intro = gsap.timeline({
        onComplete: () => {
          lenis?.start()
          setLoaded(true)
        },
      })
      if (reduce) {
        gsap.set('.loader', { display: 'none' })
        setLoaded(true)
      } else {
        intro
          .to(counter, {
            v: 100,
            duration: 1.2,
            ease: 'power2.inOut',
            onUpdate: () => {
              const el = document.querySelector('.loader-count')
              if (el) el.textContent = String(Math.round(counter.v)).padStart(3, '0')
            },
          })
          .to('.loader-bar i', { scaleX: 1, duration: 1.2, ease: 'power2.inOut' }, 0)
          .to('.loader-inner', { yPercent: -120, opacity: 0, duration: 0.5, ease: 'power3.in' })
          .to('.loader-panel', { yPercent: -100, duration: 0.9, stagger: 0.07, ease: 'expo.inOut' }, '-=0.15')
          .set('.loader', { display: 'none' })
          .from('.hero-title .char', { yPercent: 115, rotate: 8, duration: 1.1, stagger: 0.018, ease: 'expo.out' }, '-=0.55')
          .from('.hero-fade', { y: 30, opacity: 0, duration: 1, stagger: 0.08, ease: 'power3.out' }, '-=0.9')
          .from('.hero-photo', { yPercent: 18, opacity: 0, duration: 1.6, ease: 'expo.out' }, '-=1.4')
          .from('.halo', { scale: 0.3, opacity: 0, duration: 1.8, ease: 'expo.out' }, '<')
          .from('.hero-3d', { opacity: 0, duration: 2, ease: 'power2.out' }, '<')
          .from('.photo-tag', { scale: 0.6, opacity: 0, y: 20, stagger: 0.12, duration: 0.9, ease: 'back.out(2)' }, '-=0.9')
          .from('.nav', { yPercent: -120, duration: 1, ease: 'expo.out' }, '-=1.4')
      }

      if (reduce) return

      /* ---------- progress + nav ---------- */
      gsap.to('.progress', { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.3 } })
      let navHidden = false
      ScrollTrigger.create({
        start: 120,
        end: 'max',
        onUpdate: (self) => {
          const hide = self.direction === 1
          if (hide === navHidden) return
          navHidden = hide
          gsap.to('.nav', { yPercent: hide ? -110 : 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' })
        },
        onLeaveBack: () => {
          navHidden = false
          gsap.to('.nav', { yPercent: 0, duration: 0.6, ease: 'power3.out', overwrite: 'auto' })
        },
      })

      /* ---------- section themes (nav color) ---------- */
      gsap.utils.toArray('[data-theme]').forEach((s) => {
        ScrollTrigger.create({
          trigger: s,
          start: 'top 40px',
          end: 'bottom 40px',
          onToggle: (self) => self.isActive && document.body.setAttribute('data-nav', s.dataset.theme),
        })
      })

      /* ---------- hero: zoom-out + split ---------- */
      const heroTl = gsap.timeline({
        scrollTrigger: {
          trigger: '.hero',
          start: 'top top',
          end: () => (innerWidth < 900 ? '+=55%' : '+=120%'),
          scrub: true,
          pin: true,
          invalidateOnRefresh: true,
          onUpdate: (self) => (heroProgress.value = self.progress),
        },
      })
      heroTl
        .to('.hero-line-1', { xPercent: -18, ease: 'none' }, 0)
        .to('.hero-line-2', { xPercent: 14, ease: 'none' }, 0)
        .to('.hero-line-3', { xPercent: -10, ease: 'none' }, 0)
        .to('.hero-title', { opacity: 0, filter: 'blur(12px)', ease: 'power1.in' }, 0)
        .to('.hero-sub', { y: -80, opacity: 0, ease: 'none' }, 0)
        .to('.hero-photo', { yPercent: 14, scale: 1.06, filter: 'grayscale(0.7) brightness(0.55)', ease: 'none' }, 0)
        .to('.halo', { scale: 1.9, opacity: 0, ease: 'none' }, 0)
        .to('.tag-1', { x: -120, y: -80, opacity: 0, ease: 'none' }, 0)
        .to('.tag-2', { x: 120, y: 60, opacity: 0, ease: 'none' }, 0)
        .to('.hero-3d', { opacity: 0.25, ease: 'power1.in' }, 0.4)
        .to('.hero-grid', { yPercent: 30, ease: 'none' }, 0)
        .to('.hero-inner', { scale: 0.86, borderRadius: 48, ease: 'none' }, 0.2)
        .to('.hero-meta', { opacity: 0, ease: 'none' }, 0)

      /* mouse parallax on orb */
      const qx = gsap.quickTo('.orb-wrap', 'x', { duration: 1, ease: 'power3' })
      const qy = gsap.quickTo('.orb-wrap', 'y', { duration: 1, ease: 'power3' })
      const onMove = (e) => {
        qx((e.clientX / innerWidth - 0.5) * 24)
        qy((e.clientY / innerHeight - 0.5) * 16)
      }
      window.addEventListener('mousemove', onMove)

      /* ---------- marquee with velocity skew ---------- */
      gsap.utils.toArray('.marquee-row').forEach((row, i) => {
        gsap.fromTo(
          row,
          { xPercent: i % 2 ? -40 : 0 },
          {
            xPercent: i % 2 ? 0 : -40,
            ease: 'none',
            scrollTrigger: { trigger: '.marquee', start: 'top bottom', end: 'bottom top', scrub: 0.6 },
          },
        )
      })
      const skew = gsap.quickTo('.marquee-row', 'skewX', { duration: 0.5, ease: 'power3' })
      ScrollTrigger.create({
        trigger: '.marquee',
        start: 'top bottom',
        end: 'bottom top',
        onUpdate: (self) => skew(gsap.utils.clamp(-14, 14, self.getVelocity() / -250)),
        onLeave: () => skew(0),
        onLeaveBack: () => skew(0),
      })

      /* ---------- showreel: video card tips flat in 3D ---------- */
      gsap.fromTo(
        '.reel-frame',
        { rotationX: 42, scale: 0.74, yPercent: 8, transformPerspective: 1400, transformOrigin: '50% 100%' },
        {
          rotationX: 0,
          scale: 1,
          yPercent: 0,
          ease: 'none',
          scrollTrigger: { trigger: '.reel', start: 'top bottom', end: 'center 55%', scrub: true },
        },
      )
      gsap.from('.reel-head > *', {
        y: 60,
        opacity: 0,
        stagger: 0.08,
        duration: 1,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.reel', start: 'top 75%', toggleActions: 'play none none reverse' },
      })

      /* ---------- othermatter: letters flip up in 3D ---------- */
      gsap.fromTo(
        '.om-char',
        { rotationX: -95, yPercent: 40, opacity: 0, transformPerspective: 900, transformOrigin: '50% 100% -40px' },
        {
          rotationX: 0,
          yPercent: 0,
          opacity: 1,
          stagger: 0.04,
          ease: 'none',
          scrollTrigger: { trigger: '.om', start: 'top 80%', end: 'top 15%', scrub: true },
        },
      )
      gsap.from('.om-card', {
        y: 120,
        rotationX: 25,
        opacity: 0,
        stagger: 0.12,
        duration: 1.2,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.om-grid', start: 'top 85%', toggleActions: 'play none none reverse' },
      })

      /* ---------- statement word reveal ---------- */
      gsap.fromTo(
        '.statement .word',
        { opacity: 0.2, y: 10 },
        {
          opacity: 1,
          y: 0,
          stagger: 0.05,
          ease: 'none',
          scrollTrigger: { trigger: '.statement', start: 'top 75%', end: 'bottom 45%', scrub: true },
        },
      )
      gsap.from('.statement-label', {
        x: -40,
        opacity: 0,
        scrollTrigger: { trigger: '.statement', start: 'top 80%', toggleActions: 'play none none reverse' },
      })

      /* ---------- horizontal work ---------- */
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px)', () => {
        const track = document.querySelector('.work-track')
        const dist = () => track.scrollWidth - innerWidth
        const h = gsap.to(track, {
          x: () => -dist(),
          ease: 'none',
          scrollTrigger: {
            trigger: '.work',
            start: 'top top',
            end: () => '+=' + dist(),
            scrub: 1,
            pin: true,
            invalidateOnRefresh: true,
          },
        })
        gsap.utils.toArray('.project').forEach((p) => {
          gsap.fromTo(
            p.querySelector('.project-visual'),
            { clipPath: 'inset(18% 22% 18% 22% round 28px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 28px)',
              ease: 'none',
              scrollTrigger: { trigger: p, containerAnimation: h, start: 'left 95%', end: 'left 35%', scrub: true },
            },
          )
          gsap.fromTo(
            p.querySelector('.mock'),
            { xPercent: 18, rotate: 6 },
            {
              xPercent: -12,
              rotate: -3,
              ease: 'none',
              scrollTrigger: { trigger: p, containerAnimation: h, start: 'left right', end: 'right left', scrub: true },
            },
          )
          gsap.from(p.querySelectorAll('.project-info > *'), {
            y: 50,
            opacity: 0,
            stagger: 0.06,
            ease: 'power3.out',
            scrollTrigger: { trigger: p, containerAnimation: h, start: 'left 60%', toggleActions: 'play none none reverse' },
          })
        })
        gsap.to('.work-count i', {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { trigger: '.work', start: 'top top', end: () => '+=' + dist(), scrub: true },
        })
      })
      mm.add('(max-width: 899px)', () => {
        gsap.utils.toArray('.project').forEach((p) => {
          gsap.from(p, { y: 80, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: p, start: 'top 85%' } })
        })
      })

      /* ---------- stacking service cards ---------- */
      const cards = gsap.utils.toArray('.service')
      cards.forEach((card, i) => {
        if (i === cards.length - 1) return
        gsap.to(card.querySelector('.service-card'), {
          scale: 0.88,
          rotateX: 8,
          filter: 'brightness(0.45)',
          ease: 'none',
          scrollTrigger: { trigger: cards[i + 1], start: 'top bottom', end: 'top 12%', scrub: true },
        })
      })
      cards.forEach((card) => {
        gsap.fromTo(
          card,
          { rotationX: -38, yPercent: 18, transformPerspective: 1400, transformOrigin: '50% 100%' },
          { rotationX: 0, yPercent: 0, ease: 'none', scrollTrigger: { trigger: card, start: 'top bottom', end: 'top 30%', scrub: true } },
        )
      })
      gsap.from('.services-head .char', {
        yPercent: 110,
        stagger: 0.02,
        duration: 0.9,
        ease: 'expo.out',
        scrollTrigger: { trigger: '.services-head', start: 'top 80%', toggleActions: 'play none none reverse' },
      })

      /* ---------- tech stack: scatter -> assemble ---------- */
      gsap.fromTo(
        '.ring',
        { rotationY: 70, rotationX: -18 },
        { rotationY: -290, rotationX: -8, ease: 'none', scrollTrigger: { trigger: '.stack', start: 'top bottom', end: 'bottom top', scrub: 1 } },
      )
      gsap.from('.ring-stage', {
        scale: 0.6,
        yPercent: 20,
        ease: 'power2.out',
        scrollTrigger: { trigger: '.stack', start: 'top 85%', end: 'top 25%', scrub: 1 },
      })
      gsap.fromTo(
        '.stack-big',
        { xPercent: 20 },
        { xPercent: -30, ease: 'none', scrollTrigger: { trigger: '.stack', start: 'top bottom', end: 'bottom top', scrub: true } },
      )

      /* ---------- journey ---------- */
      gsap.fromTo(
        '.journey-line i',
        { scaleY: 0 },
        { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.journey-list', start: 'top 70%', end: 'bottom 60%', scrub: true } },
      )
      gsap.utils.toArray('.milestone').forEach((m) => {
        gsap.from(m.querySelectorAll('.ms-year, .ms-body'), {
          x: (i) => (i ? 60 : -60),
          opacity: 0,
          duration: 1,
          ease: 'expo.out',
          scrollTrigger: { trigger: m, start: 'top 78%', toggleActions: 'play none none reverse' },
        })
        ScrollTrigger.create({
          trigger: m,
          start: 'top 62%',
          end: 'bottom 62%',
          toggleClass: 'active',
        })
      })

      /* ---------- contact: text fill + magnetic ---------- */
      gsap.fromTo(
        '.contact-title .fill',
        { backgroundSize: '0% 100%' },
        {
          backgroundSize: '100% 100%',
          ease: 'none',
          stagger: 0.3,
          scrollTrigger: { trigger: '.contact', start: 'top 70%', end: 'center 50%', scrub: true },
        },
      )
      gsap.from('.contact-circle', {
        scale: 0,
        rotate: -180,
        ease: 'none',
        scrollTrigger: { trigger: '.contact', start: 'top 80%', end: 'center 55%', scrub: true },
      })

      /* ---------- footer curtain + giant name ---------- */
      gsap.from('.footer-name .char', {
        yPercent: 100,
        stagger: 0.03,
        ease: 'none',
        scrollTrigger: { trigger: '.footer', start: 'top 95%', end: 'bottom bottom', scrub: true },
      })

      /* ---------- generic reveals ---------- */
      gsap.utils.toArray('.reveal').forEach((el) => {
        gsap.from(el, {
          y: 60,
          opacity: 0,
          duration: 1.1,
          ease: 'expo.out',
          scrollTrigger: { trigger: el, start: 'top 88%', toggleActions: 'play none none reverse' },
        })
      })

      return () => window.removeEventListener('mousemove', onMove)
    }, root)

    /* ---------- cursor + magnetic ---------- */
    const fine = window.matchMedia('(pointer: fine)').matches
    let cleanupCursor = () => {}
    if (fine && !reduce) {
      const dot = document.querySelector('.cursor-dot')
      const ring = document.querySelector('.cursor-ring')
      const dx = gsap.quickTo(dot, 'x', { duration: 0.1 })
      const dy = gsap.quickTo(dot, 'y', { duration: 0.1 })
      const rx = gsap.quickTo(ring, 'x', { duration: 0.45, ease: 'power3' })
      const ry = gsap.quickTo(ring, 'y', { duration: 0.45, ease: 'power3' })
      const move = (e) => {
        dx(e.clientX)
        dy(e.clientY)
        rx(e.clientX)
        ry(e.clientY)
        const hover = e.target.closest('a, button, [data-cursor]')
        document.body.classList.toggle('cursor-hover', !!hover)
        const label = hover?.dataset.cursor || ''
        ring.querySelector('span').textContent = label
        document.body.classList.toggle('cursor-label', !!label)
      }
      window.addEventListener('mousemove', move)

      const mags = document.querySelectorAll('.magnetic')
      const handlers = [...mags].map((m) => {
        const mx = gsap.quickTo(m, 'x', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
        const my = gsap.quickTo(m, 'y', { duration: 0.6, ease: 'elastic.out(1, 0.4)' })
        const mv = (e) => {
          const r = m.getBoundingClientRect()
          mx((e.clientX - r.left - r.width / 2) * 0.35)
          my((e.clientY - r.top - r.height / 2) * 0.35)
        }
        const out = () => {
          mx(0)
          my(0)
        }
        m.addEventListener('mousemove', mv)
        m.addEventListener('mouseleave', out)
        return () => {
          m.removeEventListener('mousemove', mv)
          m.removeEventListener('mouseleave', out)
        }
      })
      /* 3D tilt towards the pointer, with a moving glare */
      const tilts = [...document.querySelectorAll('[data-tilt]')].map((el) => {
        const strength = Number(el.dataset.tilt) || 10
        gsap.set(el, { transformPerspective: 1000 })
        const tx = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3' })
        const ty = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3' })
        const mv = (e) => {
          const r = el.getBoundingClientRect()
          const px = (e.clientX - r.left) / r.width
          const py = (e.clientY - r.top) / r.height
          tx((px - 0.5) * strength * 2)
          ty((0.5 - py) * strength * 2)
          el.style.setProperty('--gx', `${px * 100}%`)
          el.style.setProperty('--gy', `${py * 100}%`)
        }
        const out = () => {
          tx(0)
          ty(0)
        }
        el.addEventListener('mousemove', mv)
        el.addEventListener('mouseleave', out)
        return () => {
          el.removeEventListener('mousemove', mv)
          el.removeEventListener('mouseleave', out)
        }
      })
      cleanupCursor = () => {
        window.removeEventListener('mousemove', move)
        handlers.forEach((h) => h())
        tilts.forEach((h) => h())
      }
    }

    document.fonts?.ready.then(() => ScrollTrigger.refresh())

    return () => {
      ctx.revert()
      cleanupCursor()
      document.removeEventListener('click', anchorClick)
      gsap.ticker.remove(raf)
      lenis?.destroy()
    }
  }, [])

  return (
    <div ref={root} className={loaded ? 'is-loaded' : ''}>
      {/* loader */}
      <div className="loader" aria-hidden="true">
        <div className="loader-panel" />
        <div className="loader-panel" />
        <div className="loader-panel" />
        <div className="loader-inner">
          <div className="loader-top">
            <span>VP</span>
            <span>Ideas into interfaces</span>
          </div>
          <div className="loader-count">000</div>
          <div className="loader-bar">
            <i />
          </div>
        </div>
      </div>

      <div className="cursor-ring" aria-hidden="true">
        <span />
      </div>
      <div className="cursor-dot" aria-hidden="true" />
      <div className="progress" aria-hidden="true" />
      <div className="grain" aria-hidden="true" />

      {/* nav */}
      <header className="nav">
        <a href="#top" className="brand">
          <b>VP</b> <span>Viren Patel</span>
        </a>
        <nav aria-label="Main">
          {menuLinks.slice(0, 5).map((l) => (
            <a key={l.href} href={l.href}>
              {l.label}
            </a>
          ))}
        </nav>
        <a href="#contact" className="pill magnetic">
          Let’s talk <Arrow />
        </a>
        <button
          type="button"
          className={`burger ${menuOpen ? 'open' : ''}`}
          aria-label={menuOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          onClick={() => setMenuOpen((o) => !o)}
        >
          <span />
          <span />
        </button>
      </header>

      {/* mobile menu */}
      <div id="mobile-menu" className={`menu ${menuOpen ? 'open' : ''}`} aria-hidden={!menuOpen}>
        <nav aria-label="Mobile">
          {menuLinks.map((l, i) => (
            <a
              key={l.href}
              href={l.href}
              tabIndex={menuOpen ? 0 : -1}
              style={{ transitionDelay: menuOpen ? `${0.15 + i * 0.06}s` : '0s' }}
              onClick={() => setMenuOpen(false)}
            >
              <small>0{i + 1}</small>
              {l.label}
            </a>
          ))}
        </nav>
        <div className="menu-foot">
          <EmailCopy tabIndex={menuOpen ? 0 : -1} />
          <span>Navsari, India</span>
        </div>
      </div>

      <main>
        {/* hero */}
        <section className="hero" id="top" data-theme="dark">
          <div className="hero-inner">
            <div className="hero-grid" />
            <div className="hero-3d" aria-hidden="true">
              {client.ready && client.webgl && !client.reduce && (
                <Suspense fallback={null}>
                  <HeroScene />
                </Suspense>
              )}
            </div>
            <div className="orb-wrap">
              <div className="halo" />
              <img
                className="hero-photo"
                src="/images/viren-patel-1000.webp"
                srcSet="/images/viren-patel-640.webp 640w, /images/viren-patel-1000.webp 1000w"
                sizes="(max-width: 899px) 90vw, 46vw"
                width="1000"
                height="1082"
                alt="Viren Patel, frontend developer from Navsari, India"
                fetchPriority="high"
                decoding="async"
              />
              <span className="photo-tag tag-1">
                <i /> Available for projects
              </span>
              <span className="photo-tag tag-2">React · Next.js</span>
            </div>

            <div className="hero-content">
              <p className="eyebrow hero-fade">Frontend focused developer</p>
              <h1 className="hero-title">
                <span className="line hero-line-1">
                  <Chars text="I build digital" />
                </span>
                <span className="line hero-line-2">
                  <Chars text="experiences that" />
                </span>
                <span className="line hero-line-3">
                  <Chars text="move people." className="serif" />
                </span>
              </h1>
              <div className="hero-sub">
                <p className="hero-fade">Websites, web apps and digital products crafted with clean code and great design.</p>
                <div className="hero-ctas hero-fade">
                  <a href="#work" className="btn magnetic" data-cursor="Go">
                    View my work <Arrow />
                  </a>
                  <a href="#contact" className="link">
                    Get in touch
                  </a>
                </div>
              </div>
            </div>

            <div className="hero-meta hero-fade">
              <span>21° 10′ N · 72° 49′ E</span>
              <span>Navsari, India</span>
              <span className="scroll-hint">
                Scroll <i />
              </span>
            </div>
          </div>
        </section>

        {/* marquee */}
        <section className="marquee" aria-hidden="true" data-theme="dark">
          <div className="marquee-row">
            {Array.from({ length: 3 }).map((_, i) => (
              <span key={i}>
                Design <em>✦</em> Develop <em>✦</em> Deliver <em>✦</em>{' '}
              </span>
            ))}
          </div>
          <div className="marquee-row outline">
            {Array.from({ length: 3 }).map((_, i) => (
              <span key={i}>
                React <em>✦</em> Next.js <em>✦</em> Motion <em>✦</em>{' '}
              </span>
            ))}
          </div>
        </section>

        {/* showreel (rendered with HyperFrames, see video/showreel) */}
        <section className="reel" id="reel" data-theme="dark">
          <div className="reel-head">
            <p className="eyebrow">Showreel</p>
            <h2>
              Ideas in <span className="serif">motion.</span>
            </h2>
          </div>
          <div className="reel-frame" data-tilt="6">
            <Showreel reduce={client.reduce} />
            <span className="glare" aria-hidden="true" />
          </div>
        </section>

        {/* statement */}
        <section className="statement" id="about" data-theme="dark">
          <p className="statement-label eyebrow">( About — 5+ years )</p>
          <p className="statement-text">
            <Words text={statement} />
          </p>
        </section>

        {/* work */}
        <section className="work" id="work" data-theme="light">
          <div className="work-track">
            <div className="work-intro">
              <p className="eyebrow">Selected work</p>
              <h2>
                Real projects.
                <br />
                <span className="serif">Real impact.</span>
              </h2>
              <p>A selection of products and websites I’ve built, each solving a real problem with code and thoughtful design.</p>
              <div className="work-count">
                <span>01 — {String(projects.length).padStart(2, '0')}</span>
                <i />
              </div>
            </div>

            {projects.map((p) => (
              <article className={`project ${p.theme}`} key={p.name}>
                <div className="project-visual" data-cursor="View">
                  <div className="project-bg-name">{p.name}</div>
                  <div className="mock" data-tilt="9">
                    {p.shots ? (
                      // real screenshots of the live site, crossfading
                      <div className="demo-player shots" style={{ '--n': p.shots.length }}>
                        {p.shots.map(([src, alt], i) => (
                          <img key={src} src={src} alt={alt} width="1280" height="800" loading="lazy" decoding="async" style={{ '--i': i }} />
                        ))}
                      </div>
                    ) : client.ready ? (
                      <Suspense fallback={<div className="demo-player" />}>
                        <ProjectDemo theme={p.theme} reduce={client.reduce} />
                      </Suspense>
                    ) : (
                      <div className="demo-player" />
                    )}
                    <span className="glare" aria-hidden="true" />
                  </div>
                  {p.tags.map((t, i) => (
                    <span className={`chip chip-${i}`} key={t}>
                      {t}
                    </span>
                  ))}
                </div>
                <div className="project-info">
                  <p className="eyebrow">
                    {p.no} / {String(projects.length).padStart(2, '0')} · {p.kind}
                  </p>
                  <h3>{p.name}</h3>
                  <p>{p.text}</p>
                  {p.stack.length > 0 && (
                    <ul>
                      {p.stack.map((s) => (
                        <li key={s}>{s}</li>
                      ))}
                    </ul>
                  )}
                  {p.studio && (
                    <p className="project-studio">
                      By <a href="#othermatter">Other Matter</a>
                    </p>
                  )}
                  {p.url ? (
                    <a href={p.url} className="link" target="_blank" rel="noopener noreferrer" aria-label={`Visit the ${p.name} website (opens in a new tab)`}>
                      Visit the live site <Arrow />
                    </a>
                  ) : (
                    <a href="#contact" className="link" aria-label={`Discuss a project like ${p.name}`}>
                      Discuss a similar project <Arrow />
                    </a>
                  )}
                </div>
              </article>
            ))}

            <div className="work-outro">
              <p className="eyebrow">Next up</p>
              <h3>
                Your project
                <br />
                <span className="serif">could be here.</span>
              </h3>
              <a href="#contact" className="btn dark magnetic" data-cursor="Hi!">
                Start a project <Arrow />
              </a>
            </div>
          </div>
        </section>

        {/* othermatter */}
        <section className="om" id="othermatter" data-theme="dark">
          <div className="om-head">
            <p className="eyebrow reveal">My studio · Founder &amp; lead developer</p>
            <h2 className="om-title" aria-label="Other Matter">
              <span className="om-word" aria-hidden="true">
                {[...'other matter.'].map((c, i) => (
                  <span className={`om-char${c === '.' ? ' om-dot' : ''}`} key={i}>
                    {c === ' ' ? '\u00a0' : c}
                  </span>
                ))}
              </span>
            </h2>
            <p className="om-tag reveal">
              Building beyond ordinary,
              <br />
              <span className="serif">for those beyond ordinary.</span>
            </p>
          </div>
          <div className="om-body">
            <p className="reveal">
              Other Matter is the web studio I founded and lead as its developer. We make interactive 3D websites for businesses that don’t want an
              ordinary one.
            </p>
            <div className="om-links reveal">
              <a href={OTHERMATTER.site} className="link" target="_blank" rel="noopener noreferrer">
                theothermatter.com <Arrow />
              </a>
              <a href={OTHERMATTER.instagram} className="link" target="_blank" rel="noopener noreferrer">
                {OTHERMATTER.handle} <Arrow />
              </a>
            </div>
          </div>
          <a href={OTHERMATTER.site} className="om-site" target="_blank" rel="noopener noreferrer" data-tilt="5" data-cursor="Visit">
            <span className="om-site-bar" aria-hidden="true">
              <i />
              <i />
              <i />
              <span>theothermatter.com</span>
            </span>
            <img src="/images/work/othermatter-1.webp" alt="The Other Matter website: Websites you can push, pull and pick up" width="1280" height="800" loading="lazy" decoding="async" />
            <span className="glare" aria-hidden="true" />
          </a>
          <div className="om-grid">
            {projects
              .filter((p) => p.studio)
              .map((p) => (
                <a key={p.name} href={p.url} className={`om-card ${p.theme}`} target="_blank" rel="noopener noreferrer" data-tilt="8" data-cursor="Visit">
                  {p.shots && <img className="om-card-shot" src={p.shots[0][0]} alt="" width="1280" height="800" loading="lazy" decoding="async" />}
                  <span className="om-card-text">
                    <span className="om-card-kind">{p.kind}</span>
                    <span className="om-card-name">{p.name}</span>
                    <span className="om-card-url">
                      {p.url.replace(/^https?:\/\//, '').replace(/\/$/, '')} <Arrow />
                    </span>
                  </span>
                  <span className="glare" aria-hidden="true" />
                </a>
              ))}
          </div>
        </section>

        {/* services */}
        <section className="services" id="services" data-theme="dark">
          <div className="services-head">
            <p className="eyebrow">What I do</p>
            <h2>
              <Chars text="From idea" />
              <br />
              <Chars text="to product." className="serif" />
            </h2>
          </div>
          {services.map((s) => (
            <div className="service" key={s.no}>
              <div className="service-card">
                <span className="service-no">{s.no}</span>
                <div>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
                <ul>
                  {s.bits.map((b) => (
                    <li key={b}>{b}</li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </section>

        {/* stack */}
        <section className="stack" id="stack" data-theme="light">
          <div className="stack-big" aria-hidden="true">
            Tools I love
          </div>
          <div className="stack-head reveal">
            <p className="eyebrow">Tech stack</p>
            <h2>
              Tools I love <span className="serif">to work with.</span>
            </h2>
          </div>
          <div className="ring-stage">
            <ul className="ring" style={{ '--n': stack.length }}>
              {stack.map((t, i) => (
                <li className="tile" key={t.name} data-cursor={t.name} style={{ '--i': i }}>
                  <span aria-hidden="true">{t.icon}</span>
                  <small>{t.name}</small>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* journey */}
        <section className="journey" id="journey" data-theme="dark">
          <div className="journey-head reveal">
            <p className="eyebrow">My journey</p>
            <h2>
              A journey of <span className="serif">continuous growth.</span>
            </h2>
            <p>From my first line of code to real client work, every step has shaped the way I think, build and solve problems.</p>
          </div>
          <div className="journey-list">
            <div className="journey-line">
              <i />
            </div>
            {journey.map((j) => (
              <div className="milestone" key={j.year}>
                <div className="ms-year">{j.year}</div>
                <span className="ms-dot" />
                <div className="ms-body">
                  <h3>{j.title}</h3>
                  <p>{j.sub}</p>
                </div>
              </div>
            ))}
            <p className="journey-more reveal">
              The journey continues… <Arrow />
            </p>
          </div>
        </section>

        {/* contact */}
        <section className="contact" id="contact" data-theme="dark">
          <p className="eyebrow reveal">Let’s connect</p>
          <h2 className="contact-title">
            <span className="fill">Have an idea?</span>
            <br />
            <span className="fill serif">Let’s build it.</span>
          </h2>
          <div className="contact-row">
            <p className="reveal">I’m open to discussing new projects, creative ideas and opportunities to build something meaningful.</p>
            <a href="#contact-form" className="contact-circle magnetic" data-cursor="Write">
              <span>
                Start a<br />conversation <Arrow />
              </span>
            </a>
          </div>
          <ContactForm />
          <div className="contact-links reveal">
            <EmailCopy className="contact-email" />
            <a href="https://www.linkedin.com/in/virenpatel1906/" target="_blank" rel="me noopener noreferrer">
              LinkedIn <Arrow />
            </a>
            <a href="https://github.com/heyviren" target="_blank" rel="me noopener noreferrer">
              GitHub <Arrow />
            </a>
            <a href="https://www.instagram.com/_m_viren_/" target="_blank" rel="me noopener noreferrer">
              Instagram <Arrow />
            </a>
          </div>
        </section>
      </main>

      <footer className="footer" data-theme="dark">
        <div className="footer-top">
          <span>Build · Learn · Grow · Repeat ∞</span>
          <span>© {new Date().getFullYear()} Viren Patel</span>
          <a href="#top">Back to top ↑</a>
        </div>
        <div className="footer-name">
          <Chars text="VIREN PATEL" />
        </div>
      </footer>
    </div>
  )
}
