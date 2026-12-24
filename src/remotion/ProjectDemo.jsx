/* Plays a Remotion composition live in the page with @remotion/player.
   It plays only while it is on screen, and holds a still frame for "reduce motion". */
import { useEffect, useRef } from 'react'
import { Player } from '@remotion/player'
import { ChocozaDemo, DEMO, OneVaultDemo, RudraDemo, SoftboxDemo } from './compositions.jsx'

const demos = { vault: OneVaultDemo, choco: ChocozaDemo, softbox: SoftboxDemo, rudra: RudraDemo }

export default function ProjectDemo({ theme, reduce = false }) {
  const wrap = useRef(null)
  const player = useRef(null)

  useEffect(() => {
    const p = player.current
    if (!p || !wrap.current) return
    if (reduce) {
      p.seekTo(DEMO.durationInFrames - 30)
      return
    }
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? p.play() : p.pause()), { threshold: 0.2 })
    io.observe(wrap.current)
    return () => io.disconnect()
  }, [reduce])

  return (
    <div ref={wrap} className="demo-player">
      <Player
        ref={player}
        component={demos[theme]}
        durationInFrames={DEMO.durationInFrames}
        fps={DEMO.fps}
        compositionWidth={DEMO.width}
        compositionHeight={DEMO.height}
        style={{ width: '100%', height: '100%' }}
        loop
        controls={false}
        clickToPlay={false}
        doubleClickToFullscreen={false}
        spaceKeyToPlayOrPause={false}
        initiallyMuted
        numberOfSharedAudioTags={0}
        acknowledgeRemotionLicense
      />
    </div>
  )
}
