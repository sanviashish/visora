import { useState, useRef, useEffect } from 'react'
import { Images } from 'lucide-react'
export default function PhotoSpin() {
  const [frames, setFrames] = useState([]),
    [frame, setFrame] = useState(0),
    [playing, setPlaying] = useState(false),
    [error, setError] = useState('')
  const drag = useRef(null)
  useEffect(
    () => () => frames.forEach((url) => URL.revokeObjectURL(url)),
    [frames],
  )
  useEffect(() => {
    if (!playing || !frames.length) return
    const id = setInterval(
      () => setFrame((i) => (i + 1) % frames.length),
      Math.max(90, 4800 / frames.length),
    )
    return () => clearInterval(id)
  }, [playing, frames])
  function choose(e) {
    const files = Array.from(e.target.files)
    e.target.value = ''
    if (!files.length) return
    if (
      files.length < 2 ||
      files.length > 72 ||
      files.some(
        (f) => !['image/jpeg', 'image/png', 'image/webp'].includes(f.type),
      )
    )
      return setError('Choose 2–72 JPG, PNG or WebP photos together.')
    files.sort((a, b) =>
      a.name.localeCompare(b.name, undefined, { numeric: true }),
    )
    setError('')
    setPlaying(false)
    setFrame(0)
    setFrames(files.map((f) => URL.createObjectURL(f)))
  }
  return (
    <section className="detail" id="studio">
      <div>
        <div className="eyebrow">
          <Images size={18} />
          Photo studio
        </div>
        <h2>Spin your own item.</h2>
        <p>
          Keep the camera still. Turn your item in equal steps and take 24
          photos for one full rotation. Name them 01 to 24 and select them
          together.
        </p>
        <label className="primary">
          Choose photos
          <input
            className="sr-only"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={choose}
          />
        </label>
        <small>Local preview only · No upload or saving</small>
        {error && <p role="alert">{error}</p>}
      </div>
      <div className="film">
        {frames.length ? (
          <>
            <img
              draggable={false}
              alt={'Product angle ' + (frame + 1)}
              src={frames[frame]}
              onError={() => {
                setPlaying(false)
                setError(
                  'Could not display this frame. Try exporting the images as JPG.',
                )
              }}
              onPointerDown={(e) => {
                setPlaying(false)
                e.target.setPointerCapture(e.pointerId)
                drag.current = [e.clientX, frame]
              }}
              onLostPointerCapture={() => (drag.current = null)}
              onPointerMove={(e) => {
                if (drag.current) {
                  const n = frames.length
                  setFrame(
                    (((drag.current[1] +
                      Math.round(
                        ((e.clientX - drag.current[0]) * n) /
                          e.target.clientWidth,
                      )) %
                      n) +
                      n) %
                      n,
                  )
                }
              }}
            />
            <div>
              <button onClick={() => setPlaying(!playing)}>
                {playing ? 'Pause' : 'Play'}
              </button>
              <input
                aria-label="Photo angle"
                type="range"
                min="0"
                max={frames.length - 1}
                value={frame}
                onChange={(e) => {
                  setPlaying(false)
                  setFrame(Number(e.target.value))
                }}
              />
              {frame + 1}/{frames.length}
              <button
                onClick={() => {
                  setPlaying(false)
                  setFrames([])
                  setError('')
                }}
              >
                Clear
              </button>
            </div>
          </>
        ) : (
          <div className="sample">
            {[0, 1, 2].map((i) => (
              <img alt="" key={i} src={'/showcase/angle' + i + '.webp'} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
