import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Environment, Lightformer, RoundedBox, Float, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { ArrowDown, ArrowUpRight, Download, Moon, Sun } from 'lucide-react'
import './index.css'

gsap.registerPlugin(ScrollTrigger)

const APK_URL = 'https://github.com/Vansh-Patel31/FlickWave/releases/latest/download/FlickWave.apk'
const GITHUB_URL = 'https://github.com/Vansh-Patel31/FlickWave'
const SCREEN_SIZE = { width: 1080, height: 2340 }

class WebGLErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { failed: false }
  }

  static getDerivedStateFromError() {
    return { failed: true }
  }

  componentDidCatch(error) {
    console.warn('WebGL scene unavailable:', error)
  }

  render() {
    return this.state.failed
      ? (
        <div className="scene-fallback">
          <div className="fallback-phone" />
        </div>
      )
      : this.props.children
  }
}

function rounded(ctx, x, y, width, height, radius) {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
}

function drawArtwork(ctx, x, y, size, colors, title, index = 0) {
  const gradient = ctx.createLinearGradient(x, y, x + size, y + size)
  gradient.addColorStop(0, colors[0])
  gradient.addColorStop(0.52, colors[1])
  gradient.addColorStop(1, colors[2])
  ctx.save()
  rounded(ctx, x, y, size, size, size * 0.16)
  ctx.clip()
  ctx.fillStyle = gradient
  ctx.fillRect(x, y, size, size)
  ctx.globalAlpha = 0.24
  ctx.strokeStyle = '#F4F4F6'
  ctx.lineWidth = Math.max(2, size * 0.012)
  for (let ring = 0; ring < 5; ring += 1) {
    ctx.beginPath()
    ctx.arc(x + size * (0.25 + ring * 0.12), y + size * 0.35, size * (0.16 + ring * 0.1), 0, Math.PI * 2)
    ctx.stroke()
  }
  ctx.globalAlpha = 0.94
  ctx.fillStyle = '#FFFFFF'
  ctx.font = `700 ${Math.round(size * 0.095)}px "Plus Jakarta Sans", sans-serif`
  ctx.fillText(title.toUpperCase(), x + size * 0.09, y + size * (0.85 + (index % 2) * 0.03))
  ctx.restore()
}

function makeScreenTexture(theme = 'dark', variant = 'home') {
  const canvas = document.createElement('canvas')
  canvas.width = SCREEN_SIZE.width
  canvas.height = SCREEN_SIZE.height
  const ctx = canvas.getContext('2d')
  const dark = theme !== 'light'
  const ink = dark ? '#F5F5F7' : '#141418'
  const muted = dark ? '#8A8A94' : '#6F6F79'
  const surface = dark ? '#16161B' : '#FFFFFF'

  ctx.fillStyle = dark ? '#09090B' : '#F6F6F8'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  if (variant === 'lyrics') {
    const atmosphere = ctx.createRadialGradient(540, 1080, 100, 540, 1080, 880)
    atmosphere.addColorStop(0, dark ? '#241418' : '#ECECEF')
    atmosphere.addColorStop(1, dark ? '#09090B' : '#F6F6F8')
    ctx.fillStyle = atmosphere
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    drawArtwork(ctx, 415, 240, 250, ['#E50914', '#4A181C', '#111114'], 'Afterlight')
    ctx.fillStyle = ink
    ctx.font = '700 44px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText('Afterlight  ·  Sable', 540, 570)
    const lyrics = [
      ['leave the city sleeping', muted, 50],
      ['a little light stays on', muted, 50],
      ['we carry on, we carry on', ink, 62],
      ['through the quiet afterglow', muted, 50],
      ['until the morning finds us', muted, 50],
    ]
    lyrics.forEach(([line, color, size], index) => {
      ctx.fillStyle = color
      ctx.font = `700 ${size}px "Plus Jakarta Sans", sans-serif`
      ctx.fillText(line, 540, 940 + index * 146)
    })
    ctx.textAlign = 'left'
  } else if (variant === 'player') {
    const atmosphere = ctx.createRadialGradient(540, 740, 120, 540, 740, 1040)
    atmosphere.addColorStop(0, '#331518')
    atmosphere.addColorStop(0.48, '#17171B')
    atmosphere.addColorStop(1, '#09090B')
    ctx.fillStyle = atmosphere
    ctx.fillRect(0, 0, canvas.width, canvas.height)
    ctx.fillStyle = ink
    ctx.font = '700 36px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('9:41', 66, 94)
    ctx.textAlign = 'center'
    ctx.font = '600 26px "JetBrains Mono", monospace'
    ctx.fillStyle = muted
    ctx.fillText('NOW PLAYING', 540, 172)
    drawArtwork(ctx, 145, 290, 790, ['#C4252E', '#3A3A44', '#101014'], 'Night Drive')
    ctx.textAlign = 'left'
    ctx.fillStyle = ink
    ctx.font = '700 56px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('Night Drive', 145, 1198)
    ctx.fillStyle = muted
    ctx.font = '500 34px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('FlickWave Originals', 145, 1258)

    ctx.strokeStyle = '#3F3F46'
    ctx.lineWidth = 6
    ctx.beginPath()
    ctx.moveTo(145, 1380)
    ctx.lineTo(935, 1380)
    ctx.stroke()
    ctx.strokeStyle = '#E50914'
    ctx.beginPath()
    ctx.moveTo(145, 1380)
    ctx.lineTo(565, 1380)
    ctx.stroke()
    ctx.fillStyle = '#FFFFFF'
    ctx.beginPath()
    ctx.arc(565, 1380, 13, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = muted
    ctx.font = '500 26px "JetBrains Mono", monospace'
    ctx.fillText('01:48', 145, 1438)
    ctx.textAlign = 'right'
    ctx.fillText('03:58', 935, 1438)
    ctx.textAlign = 'center'
    ctx.fillStyle = ink
    ctx.font = '600 42px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('‹‹        Ⅱ        ››', 540, 1630)
    ctx.textAlign = 'left'
  } else {
    ctx.fillStyle = ink
    ctx.font = '800 52px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('FlickWave', 65, 128)
    ctx.fillStyle = '#E50914'
    ctx.beginPath()
    ctx.arc(1000, 110, 10, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = surface
    rounded(ctx, 54, 172, 972, 90, 45)
    ctx.fill()
    ctx.fillStyle = muted
    ctx.font = '500 28px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('Search your music', 94, 228)

    const shortcuts = [
      ['Shuffle All', 238],
      ['Favorites', 194],
      ['Wrapped', 176],
    ]
    let chipX = 54
    shortcuts.forEach(([label, width], index) => {
      ctx.fillStyle = index === 0 ? '#E50914' : surface
      rounded(ctx, chipX, 298, width, 66, 33)
      ctx.fill()
      ctx.fillStyle = index === 0 ? '#FFFFFF' : ink
      ctx.font = '600 24px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(label, chipX + 26, 340)
      chipX += width + 15
    })

    ctx.fillStyle = ink
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('Recently Added', 54, 444)
    const covers = [
      [['#D4D4D8', '#52525B', '#18181B'], 'Nocturne'],
      [['#E50914', '#4A181C', '#111114'], 'Afterlight'],
      [['#A1A1AA', '#3F3F46', '#18181B'], 'Stillwater'],
    ]
    covers.forEach(([colors, title], index) => {
      const x = 54 + index * 326
      drawArtwork(ctx, x, 486, 292, colors, title, index)
      ctx.fillStyle = ink
      ctx.font = '600 26px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(title, x, 814)
    })
    ctx.fillStyle = ink
    ctx.font = '700 38px "Plus Jakarta Sans", sans-serif'
    ctx.fillText('Ready to Play', 54, 906)
    const tracks = [
      ['Night Drive', 'FlickWave Originals', 'FLAC'],
      ['Glass Horizon', 'Mira Vale', 'MP3'],
      ['No Noise', 'Lumen', 'FLAC'],
      ['Afterlight', 'Sable', 'MP3'],
    ]
    tracks.forEach(([title, artist, format], index) => {
      const y = 944 + index * 176
      drawArtwork(ctx, 54, y, 132, [
        ['#AFAFB5', '#414147', '#101012'],
        ['#E50914', '#5A191E', '#141416'],
        ['#92929A', '#36363C', '#0F0F11'],
        ['#D4D4D8', '#49494F', '#121214'],
      ][index], title, index)
      ctx.fillStyle = ink
      ctx.font = '600 32px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(title, 218, y + 56)
      ctx.fillStyle = muted
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif'
      ctx.fillText(artist, 218, y + 98)
      ctx.fillStyle = dark ? '#B9B9C1' : '#6E6E76'
      ctx.font = '600 18px "JetBrains Mono", monospace'
      ctx.textAlign = 'right'
      ctx.fillText(format, 1018, y + 76)
      ctx.textAlign = 'left'
    })
  }

  ctx.fillStyle = dark ? 'rgba(20,20,24,0.92)' : 'rgba(255,255,255,0.94)'
  rounded(ctx, 38, 2168, 1004, 132, 66)
  ctx.fill()
  ctx.strokeStyle = dark ? 'rgba(255,255,255,0.14)' : 'rgba(0,0,0,0.08)'
  ctx.lineWidth = 2
  ctx.stroke()
  const tabs = ['Home', 'Library', 'Playlists', 'Search', 'Settings']
  tabs.forEach((tab, index) => {
    const x = 135 + index * 203
    ctx.fillStyle = index === 0 ? '#E50914' : muted
    ctx.beginPath()
    ctx.arc(x, 2207, index === 0 ? 8 : 6, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = index === 0 ? ink : muted
    ctx.font = '600 19px "Plus Jakarta Sans", sans-serif'
    ctx.textAlign = 'center'
    ctx.fillText(tab, x, 2266)
  })
  ctx.textAlign = 'left'

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

function AmbientRings({ scrollProgress }) {
  const ringRef = useRef()
  const ringTwoRef = useRef()

  useFrame((state, delta) => {
    const p = scrollProgress.current
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.08
      ringRef.current.rotation.x = THREE.MathUtils.damp(ringRef.current.rotation.x, 1.15 + p * 0.9, 3, delta)
      ringRef.current.rotation.y = THREE.MathUtils.damp(ringRef.current.rotation.y, 0.3 + Math.sin(state.clock.elapsedTime * 0.25) * 0.15, 3, delta)
    }
    if (ringTwoRef.current) {
      ringTwoRef.current.rotation.z -= delta * 0.05
      ringTwoRef.current.rotation.x = THREE.MathUtils.damp(ringTwoRef.current.rotation.x, 1.35 - p * 0.6, 3, delta)
    }
  })

  return (
    <group position={[0, 0, -2.5]}>
      <mesh ref={ringRef}>
        <torusGeometry args={[3.9, 0.012, 16, 120]} />
        <meshBasicMaterial color="#ffffff" transparent opacity={0.1} />
      </mesh>
      <mesh ref={ringTwoRef}>
        <torusGeometry args={[4.75, 0.01, 16, 120]} />
        <meshBasicMaterial color="#e50914" transparent opacity={0.14} />
      </mesh>
    </group>
  )
}

function Phone({ pose, theme, variant }) {
  const group = useRef()
  const screen = useRef()
  const screenshotTexture = useRef()
  const texture = useMemo(() => makeScreenTexture(theme, theme === 'light' ? 'home' : variant), [theme, variant])
  const pointer = useRef({ x: 0, y: 0 })

  useEffect(() => () => texture.dispose(), [texture])

  useEffect(() => {
    const onMove = (event) => {
      pointer.current.x = (event.clientX / window.innerWidth - 0.5) * 0.12
      pointer.current.y = (event.clientY / window.innerHeight - 0.5) * 0.07
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useEffect(() => {
    const screenshot = theme === 'light' ? 'light.jpg' : `${variant}.jpg`
    const image = new Image()
    image.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = SCREEN_SIZE.width
      canvas.height = SCREEN_SIZE.height
      canvas.getContext('2d').drawImage(image, 0, 0, canvas.width, canvas.height)
      const realTexture = new THREE.CanvasTexture(canvas)
      realTexture.colorSpace = THREE.SRGBColorSpace
      realTexture.anisotropy = 8
      screenshotTexture.current?.dispose()
      screenshotTexture.current = realTexture
      if (screen.current) {
        screen.current.material.map = realTexture
        screen.current.material.needsUpdate = true
      }
    }
    image.src = `${import.meta.env.BASE_URL}screens/${screenshot}`
    return () => {
      image.onload = null
      screenshotTexture.current?.dispose()
      screenshotTexture.current = null
    }
  }, [theme, variant])

  useFrame((state, delta) => {
    if (!group.current) return
    const target = pose.current
    group.current.position.x = THREE.MathUtils.damp(group.current.position.x, target.x, 4.2, delta)
    group.current.position.y = THREE.MathUtils.damp(
      group.current.position.y,
      target.y + Math.sin(state.clock.elapsedTime * 0.7) * 0.04,
      4.2,
      delta
    )
    group.current.position.z = THREE.MathUtils.damp(group.current.position.z, target.z, 4.2, delta)
    group.current.rotation.x = THREE.MathUtils.damp(group.current.rotation.x, target.rx + pointer.current.y, 4.2, delta)
    group.current.rotation.y = THREE.MathUtils.damp(group.current.rotation.y, target.ry + pointer.current.x, 4.2, delta)
    group.current.rotation.z = THREE.MathUtils.damp(group.current.rotation.z, target.rz, 4.2, delta)
    const scale = THREE.MathUtils.damp(group.current.scale.x, target.scale, 4.2, delta)
    group.current.scale.setScalar(scale)
  })

  return (
    <group ref={group} position={[1.9, -0.05, 0]} scale={0.72} rotation={[0.04, -0.32, 0.02]}>
      {/* Titanium Chassis */}
      <RoundedBox args={[3, 6.42, 0.24]} radius={0.34} smoothness={8}>
        <meshPhysicalMaterial color="#1f1f26" metalness={0.92} roughness={0.22} clearcoat={0.55} clearcoatRoughness={0.18} />
      </RoundedBox>
      {/* Back Glass */}
      <RoundedBox args={[2.91, 6.31, 0.03]} radius={0.3} smoothness={8} position={[0, 0, -0.125]}>
        <meshPhysicalMaterial color="#0b0b0e" metalness={0.5} roughness={0.2} clearcoat={0.85} />
      </RoundedBox>
      {/* Camera Island */}
      <group position={[-0.92, 2.28, -0.185]}>
        <RoundedBox args={[0.96, 1.14, 0.12]} radius={0.2} smoothness={6}>
          <meshStandardMaterial color="#17171c" metalness={0.8} roughness={0.22} />
        </RoundedBox>
        {[
          [-0.22, 0.27, -0.068],
          [0.22, 0.27, -0.068],
          [-0.22, -0.19, -0.068],
          [0.22, -0.19, -0.068],
        ].map((position, index) => (
          <mesh key={index} position={position}>
            <circleGeometry args={[0.135, 32]} />
            <meshStandardMaterial color="#070709" metalness={0.7} roughness={0.12} />
          </mesh>
        ))}
      </group>
      {/* Front Bezel Glass */}
      <RoundedBox args={[2.91, 6.31, 0.045]} radius={0.3} smoothness={8} position={[0, 0, 0.125]}>
        <meshPhysicalMaterial color="#050507" metalness={0.18} roughness={0.06} clearcoat={1} />
      </RoundedBox>
      {/* Active Screen */}
      <mesh ref={screen} position={[0, 0, 0.153]}>
        <planeGeometry args={[2.82, 6.17]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      {/* Punch Hole Camera */}
      <mesh position={[0.63, 2.96, 0.164]}>
        <circleGeometry args={[0.072, 32]} />
        <meshBasicMaterial color="#060608" />
      </mesh>
      {/* Side Buttons */}
      <mesh position={[-1.51, 1.65, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.58, 0.028, 0.05]} />
        <meshStandardMaterial color="#52525b" metalness={0.92} roughness={0.24} />
      </mesh>
      <mesh position={[-1.51, 0.88, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.82, 0.028, 0.05]} />
        <meshStandardMaterial color="#52525b" metalness={0.92} roughness={0.24} />
      </mesh>
      <mesh position={[1.51, 1.2, 0]} rotation={[0, 0, Math.PI / 2]}>
        <boxGeometry args={[0.76, 0.028, 0.05]} />
        <meshStandardMaterial color="#52525b" metalness={0.92} roughness={0.24} />
      </mesh>
      {/* Subtle Crimson Accent Edge */}
      <mesh position={[1.505, 0, 0.008]}>
        <boxGeometry args={[0.012, 4.9, 0.02]} />
        <meshBasicMaterial color="#e50914" transparent opacity={0.35} />
      </mesh>
    </group>
  )
}

function StudioEnvironment() {
  return (
    <Environment resolution={256} background={false}>
      <Lightformer form="rect" intensity={5.5} color="#f4f4f6" position={[0, 7, 4]} scale={[10, 1.4, 1]} />
      <Lightformer form="rect" intensity={3.8} color="#ffffff" position={[-6, 1.5, 2]} rotation={[0, 0, Math.PI / 7]} scale={[1.2, 8.5, 1]} />
      <Lightformer form="rect" intensity={3.2} color="#e50914" position={[5.5, 0.5, 2]} rotation={[0, 0, -Math.PI / 9]} scale={[0.25, 7.5, 1]} />
      <Lightformer form="rect" intensity={2.2} color="#9ca3af" position={[0, -6, -2]} scale={[9, 0.8, 1]} />
    </Environment>
  )
}

function Scene({ pose, theme, variant, scrollProgress }) {
  return (
    <Canvas dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }} camera={{ position: [0, 0, 10.5], fov: 36 }}>
      <ambientLight intensity={0.4} />
      <StudioEnvironment />
      <AmbientRings scrollProgress={scrollProgress} />
      <Sparkles count={28} scale={[12, 8, 6]} size={1.6} speed={0.25} opacity={0.28} color="#f5f5f7" />
      <Suspense fallback={null}>
        <Float speed={1.1} rotationIntensity={0.08} floatIntensity={0.12}>
          <Phone pose={pose} theme={theme} variant={variant} />
        </Float>
      </Suspense>
    </Canvas>
  )
}

function GlassTabs() {
  const tabs = ['Home', 'Library', 'Playlists', 'Search', 'Settings']
  const [active, setActive] = useState(0)
  const dragging = useRef(false)
  const setFromPointer = (event) => {
    const rect = event.currentTarget.getBoundingClientRect()
    const index = Math.floor(((event.clientX - rect.left) / rect.width) * tabs.length)
    setActive(Math.min(tabs.length - 1, Math.max(0, index)))
  }
  return (
    <div
      className="glass-tabs"
      onPointerDown={(event) => {
        dragging.current = true
        event.currentTarget.setPointerCapture(event.pointerId)
        setFromPointer(event)
      }}
      onPointerMove={(event) => {
        if (dragging.current) setFromPointer(event)
      }}
      onPointerUp={() => {
        dragging.current = false
      }}
    >
      <span className="tab-glow" style={{ transform: `translateX(${active * 100}%)` }} />
      {tabs.map((tab, index) => (
        <button type="button" key={tab} className={active === index ? 'active' : ''} onClick={() => setActive(index)}>
          {tab}
        </button>
      ))}
    </div>
  )
}

function App() {
  const [release, setRelease] = useState({ tag: 'v2.6.3', size: '5.84 MB', checksum: 'NOT PUBLISHED' })
  const [theme, setTheme] = useState('dark')
  const [variant, setVariant] = useState('home')
  const progressBarRef = useRef()
  const scrollProgress = useRef(0)
  const pose = useRef({ x: 1.9, y: -0.05, z: 0, rx: 0.04, ry: -0.32, rz: 0.02, scale: 0.72 })

  useEffect(() => {
    const controller = new AbortController()
    fetch('https://api.github.com/repos/Vansh-Patel31/FlickWave/releases/latest', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : Promise.reject(new Error(`Release lookup failed: ${response.status}`))))
      .then((data) => {
        const apk = data.assets?.find((asset) => asset.name?.toLowerCase().endsWith('.apk'))
        setRelease({
          tag: data.tag_name || 'v2.6.3',
          size: apk?.size ? `${(apk.size / 1048576).toFixed(2)} MB` : '5.84 MB',
          checksum: apk?.digest?.replace(/^sha256:/, '') || 'NOT PUBLISHED',
        })
      })
      .catch((error) => {
        if (error.name !== 'AbortError') console.warn('Using bundled release metadata:', error)
      })
    return () => controller.abort()
  }, [])

  useEffect(() => {
    const lenis = new Lenis({ duration: 1.1, smoothWheel: true })
    lenis.on('scroll', ScrollTrigger.update)

    let rafId
    const raf = (time) => {
      lenis.raf(time)
      rafId = requestAnimationFrame(raf)
    }
    rafId = requestAnimationFrame(raf)

    const isMobile = window.innerWidth < 768

    const progressTrigger = ScrollTrigger.create({
      trigger: document.body,
      start: 'top top',
      end: 'bottom bottom',
      onUpdate: (self) => {
        scrollProgress.current = self.progress
        if (progressBarRef.current) {
          progressBarRef.current.style.width = `${self.progress * 100}%`
        }
      },
    })

    const chapters = isMobile
      ? [
          { id: '#chapter-glass', x: 0, y: 1.25, z: -0.5, rx: 0.05, ry: -0.18, rz: 0, scale: 0.46, variant: 'home' },
          { id: '#chapter-engine', x: 0, y: 1.25, z: -0.5, rx: 0.04, ry: 0.28, rz: 0, scale: 0.46, variant: 'player' },
          { id: '#chapter-lyrics', x: 0, y: 1.25, z: -0.5, rx: -0.02, ry: -0.22, rz: 0, scale: 0.46, variant: 'lyrics' },
          { id: '#spec-sheet', x: 0, y: -5.5, z: -4, rx: 0, ry: 0, rz: 0, scale: 0.08, variant: 'home' },
        ]
      : [
          { id: '#chapter-glass', x: 2.35, y: 0, z: 0.2, rx: -0.03, ry: -0.24, rz: -0.03, scale: 0.66, variant: 'home' },
          { id: '#chapter-engine', x: -2.4, y: 0, z: 0.25, rx: 0.03, ry: 0.36, rz: 0.02, scale: 0.66, variant: 'player' },
          { id: '#chapter-lyrics', x: 2.35, y: 0, z: 0.2, rx: -0.02, ry: -0.28, rz: -0.02, scale: 0.66, variant: 'lyrics' },
          { id: '#spec-sheet', x: 0, y: -5.5, z: -4.5, rx: 0.2, ry: 0, rz: 0, scale: 0.1, variant: 'home' },
        ]

    if (isMobile) {
      pose.current = { x: 0, y: 1.35, z: -0.6, rx: 0.06, ry: -0.22, rz: 0, scale: 0.48 }
    }

    const motions = chapters.map(({ id, variant: nextVariant, ...target }) =>
      gsap.to(pose.current, {
        ...target,
        ease: 'none',
        scrollTrigger: {
          trigger: id,
          start: 'top center',
          end: 'bottom center',
          scrub: 1,
          onEnter: () => setVariant(nextVariant),
          onEnterBack: () => setVariant(nextVariant),
        },
      })
    )

    const revealCards = gsap.utils.toArray('.chapter-card, .specs-panel')
    const reveals = revealCards.map((el) =>
      gsap.fromTo(
        el,
        { y: 36, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: el,
            start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        }
      )
    )

    ScrollTrigger.refresh()
    return () => {
      cancelAnimationFrame(rafId)
      progressTrigger.kill()
      motions.forEach((motion) => motion.scrollTrigger?.kill())
      motions.forEach((motion) => motion.kill())
      reveals.forEach((tween) => tween.scrollTrigger?.kill())
      reveals.forEach((tween) => tween.kill())
      lenis.destroy()
    }
  }, [])

  return (
    <div className={`app ${theme === 'light' ? 'theme-light-preview' : ''}`}>
      <div className="bg-grid" aria-hidden="true" />
      <div className="scroll-progress" aria-hidden="true">
        <div className="scroll-progress-bar" ref={progressBarRef} />
      </div>

      <div className="navbar-wrap">
        <header className="navbar">
          <a className="brand" href="#hero" aria-label="FlickWave home">
            <img src={`${import.meta.env.BASE_URL}logo.png`} alt="FlickWave logo" />
            <span>FlickWave</span>
            <span className="brand-badge">{release.tag}</span>
          </a>
          <nav className="nav-links" aria-label="Main navigation">
            <a href="#chapter-glass">Glass UI</a>
            <a href="#chapter-engine">Engine</a>
            <a href="#chapter-lyrics">Lyrics</a>
            <a href="#spec-sheet">Specs</a>
          </nav>
          <a className="nav-cta" href={APK_URL}>
            Download <Download size={14} />
          </a>
        </header>
      </div>

      <div className="scene-layer" aria-hidden="true">
        <div className="scene-glow" />
        <WebGLErrorBoundary>
          <Scene pose={pose} theme={theme} variant={variant} scrollProgress={scrollProgress} />
        </WebGLErrorBoundary>
      </div>

      <main>
        <section className="section hero" id="hero">
          <div className="hero-inner">
            <div className="eyebrow">
              <span className="eyebrow-dot" />
              Open-Source Android Music Player
            </div>
            <h1>
              Offline sound,
              <br />
              <em>sculpted in glass.</em>
            </h1>
            <p className="hero-subtitle">
              A fast, ad-free local music player built with native optical Liquid Glass,
              keyless synced lyrics, and zero telemetry.
            </p>
            <div className="hero-actions">
              <a className="btn btn-primary" href={APK_URL}>
                Download APK <Download size={16} />
              </a>
              <a className="btn btn-secondary" href={GITHUB_URL} target="_blank" rel="noreferrer">
                View on GitHub <ArrowUpRight size={16} />
              </a>
            </div>
          </div>

          <div className="hero-meta">
            <div className="hero-pills">
              <span className="meta-pill">Signed {release.tag}</span>
              <span className="meta-pill">{release.size}</span>
              <span className="meta-pill">Android 8.0+</span>
              <span className="meta-pill">GNU GPL-3.0</span>
            </div>
            <a className="scroll-hint" href="#chapter-glass">
              Scroll to explore <ArrowDown size={15} />
            </a>
          </div>
        </section>

        <section className="section chapter" id="chapter-glass">
          <div className="chapter-card">
            <div className="chapter-kicker">
              <strong>01</strong> Optical Liquid Glass
            </div>
            <h2>
              One surface.
              <br />
              <em>Five destinations.</em>
            </h2>
            <p className="chapter-text">
              Smooth, fluid navigation designed to feel like light passing through glass.
              Tap or drag the capsule below to test the interaction.
            </p>
            <div className="playground">
              <div className="playground-label">
                <span>Interactive Preview</span>
                <span>Drag or Tap</span>
              </div>
              <GlassTabs />
            </div>
          </div>
        </section>

        <section className="section chapter chapter-right" id="chapter-engine">
          <div className="chapter-card">
            <div className="chapter-kicker">
              <strong>02</strong> Pure Offline Engine
            </div>
            <h2>
              Every transition.
              <br />
              <em>Zero interruption.</em>
            </h2>
            <p className="chapter-text">
              Built around your local library with gapless playback, crisp audio processing,
              and smart filtering that keeps voice notes out of your playlists.
            </p>
            <div className="feature-grid">
              <div className="feature-item">
                <span>Playback</span>
                <b>Media3 1.10.2</b>
              </div>
              <div className="feature-item">
                <span>Equalizer</span>
                <b>5-Band AudioFX EQ</b>
              </div>
              <div className="feature-item">
                <span>Smart Filter</span>
                <b>No Calls / Notes</b>
              </div>
              <div className="feature-item">
                <span>Privacy</span>
                <b>Zero Tracking</b>
              </div>
            </div>
          </div>
        </section>

        <section className="section chapter" id="chapter-lyrics">
          <div className="chapter-card">
            <div className="chapter-kicker">
              <strong>03</strong> Synced Lyrics & Themes
            </div>
            <h2>
              Words in time.
              <br />
              <em>Light by choice.</em>
            </h2>
            <p className="chapter-text">
              Synced lyrics fetch automatically without an API key and cache locally for offline listening.
              Switch the live 3D phone preview between Obsidian and Paper.
            </p>
            <div className="theme-switch">
              <button type="button" className={theme === 'dark' ? 'selected' : ''} onClick={() => setTheme('dark')}>
                <Moon size={15} /> Obsidian
              </button>
              <button type="button" className={theme === 'light' ? 'selected' : ''} onClick={() => setTheme('light')}>
                <Sun size={15} /> Paper
              </button>
            </div>
            <div className="tag-row">
              <span className="tag">LRCLIB.NET</span>
              <span className="tag">100% Offline Cache</span>
              <span className="tag">No API Key</span>
            </div>
          </div>
        </section>

        <section className="section specs-section" id="spec-sheet">
          <div className="specs-panel">
            <div className="specs-header">
              <div>
                <div className="chapter-kicker">
                  <strong>04</strong> Specifications & Download
                </div>
                <h2>
                  Specifics,
                  <br />
                  <em>not promises.</em>
                </h2>
              </div>
              <a className="btn btn-secondary" href={`${GITHUB_URL}/releases/latest`} target="_blank" rel="noreferrer">
                Latest Release <ArrowUpRight size={15} />
              </a>
            </div>

            <div className="specs-grid">
              <div className="spec-list">
                <div className="spec-row">
                  <span>Release</span>
                  <b>{release.tag}</b>
                </div>
                <div className="spec-row">
                  <span>Package</span>
                  <b>FlickWave.apk · {release.size}</b>
                </div>
                <div className="spec-row">
                  <span>Platform</span>
                  <b>Android 8.0+</b>
                </div>
                <div className="spec-row">
                  <span>Tech Stack</span>
                  <b>Kotlin · Jetpack Compose · Media3 · Room · Hilt</b>
                </div>
                <div className="spec-row">
                  <span>License</span>
                  <b>GNU GPL-3.0</b>
                </div>
                <div className="spec-row">
                  <span>SHA-256</span>
                  <b>{release.checksum}</b>
                </div>
              </div>

              <div className="download-box">
                <h3>Ready to listen?</h3>
                <p>Free to use, open to inspect. No accounts, no ads, and zero telemetry.</p>
                <a className="btn btn-primary" href={APK_URL}>
                  Download FlickWave.apk <Download size={16} />
                </a>
                <a className="scroll-hint" href={GITHUB_URL} target="_blank" rel="noreferrer">
                  Browse source code <ArrowUpRight size={14} />
                </a>
              </div>
            </div>

            <footer className="footer">
              <a className="footer-brand" href="#hero">
                <img src={`${import.meta.env.BASE_URL}logo.png`} alt="FlickWave" />
                <span>FlickWave</span>
              </a>
              <span>
                Built by Vansh Patel <span className="footer-dot">·</span> @Vansh-Patel31
              </span>
              <a href="https://github.com/Vansh-Patel31/BitChord" target="_blank" rel="noreferrer">
                Glass inspiration: BitChord <ArrowUpRight size={13} />
              </a>
            </footer>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
