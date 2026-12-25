import { Rotate } from './Spin'
import { useState, useRef, useEffect } from 'react'
import {
  RotateCcw,
  Scan,
  Check,
  Play,
  Pause,
  Maximize,
  Minimize,
} from 'lucide-react'
const hasGL = Boolean(document.createElement('canvas').getContext('webgl2'))
if (hasGL) await import('@google/model-viewer')
import Panorama from './Panorama'

function Model({ src, item, color, spin, reset }) {
  const ref = useRef(null)
  const [status, setStatus] = useState('loading')
  useEffect(() => {
    const el = ref.current
    const ready = () => setStatus('ready'),
      fail = () => setStatus('error')
    el.addEventListener('load', ready)
    el.addEventListener('error', fail)
    if (el.loaded) ready()
    return () => {
      el.removeEventListener('load', ready)
      el.removeEventListener('error', fail)
    }
  }, [])
  useEffect(() => {
    if (status === 'ready' && item.colors) {
      ref.current.model.materials
        .find((m) => m.name === item.material)
        ?.pbrMetallicRoughness.setBaseColorFactor(item.colors[color][1])
    }
  }, [item, color, status])
  useEffect(() => {
    const el = ref.current
    el.autoRotate = spin
  }, [spin])
  useEffect(() => {
    if (!reset) return
    const el = ref.current
    el.cameraOrbit = item.angle
    el.fieldOfView = '30deg'
    el.resetTurntableRotation()
    el.jumpCameraToGoal()
  }, [item, reset])
  return (
    <>
      <model-viewer
        ref={ref}
        src={src}
        alt={item.title}
        camera-controls=""
        disable-pan=""
        interaction-prompt="none"
        camera-orbit={item.angle}
        field-of-view="30deg"
        shadow-intensity="1.3"
        exposure="1.05"
        rotation-per-second="20deg"
        auto-rotate-delay="300"
        ar={item.material === 'Fabric' ? '' : undefined}
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="fixed"
      >
        <button slot="ar-button" className="ar">
          <Scan size={17} />
          View in my room
        </button>
      </model-viewer>
      {status !== 'ready' && (
        <p role="status">
          {status === 'loading'
            ? 'Loading 3D…'
            : '3D unavailable. Check WebGL and reload.'}
        </p>
      )}
    </>
  )
}
export default function Viewer({ index, onSelect, demos }) {
  const base = demos[index]

  const [photo, setPhoto] = useState(false)
  const [color, setColor] = useState(0),
    [mode, setMode] = useState(0),
    [spin, setSpin] = useState(false),
    [reset, setReset] = useState(0),
    [large, setLarge] = useState(false)
  const tour = index === 3 && mode === 1
  const item =
    index === 1 && mode === 1 && base.photo
      ? { ...base, angle: '0deg 0.1deg 100%' }
      : base
  const src =
    index === 1 && mode === 1 && !base.photo
      ? '/showcase/layers.glb'
      : item.model
  useEffect(() => {
    if (!large) return
    function escape(e) {
      if (e.key === 'Escape') setLarge(false)
    }
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', escape)
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', escape)
    }
  }, [large])
  if (!hasGL && base.model === '/forma.glb')
    return (
      <div id="demo" className="iv-fallback">
        <Rotate src="/editorial/angles.webp" count={12} title={base.title} />
      </div>
    )
  return (
    <div
      className={
        'stage' + (large ? ' enlarged' : '') + (tour ? ' touring' : '')
      }
      id="demo"
    >
      <div className="orbit" />
      {!hasGL ? (
        item.photo ? (
          <img className="reference" src={item.photo} alt={item.title} />
        ) : (
          <img
            className="reference"
            src={'/showcase/thumb' + index + '.webp'}
            alt={item.title}
          />
        )
      ) : photo ? (
        <img
          className="reference"
          src={item.photo}
          alt={item.title + ' reference'}
        />
      ) : tour ? (
        <Panorama
          file={item.photo ? '/collection/hotel.jpg' : '/showcase/suite.jpg'}
          reset={reset}
          spin={spin}
        />
      ) : (
        <Model key={src + item.angle} {...{ src, item, color, spin, reset }} />
      )}
      <div className={'tools' + (photo ? ' still' : '')}>
        {item.photo && (
          <button
            className="compare"
            onClick={() => {
              setSpin(false)
              setPhoto(!photo)
            }}
          >
            {photo ? '3D view' : 'Original photo'}
          </button>
        )}
        {!photo && (
          <>
            <button
              aria-label={spin ? 'Pause rotation' : 'Auto rotate'}
              title={spin ? 'Pause rotation' : 'Auto rotate'}
              onClick={() => setSpin(!spin)}
            >
              {spin ? <Pause size={15} /> : <Play size={15} />}{' '}
              {spin ? 'Pause' : 'Spin'}
            </button>
            <button
              aria-label="Reset camera"
              title="Reset camera"
              onClick={() => {
                setSpin(false)
                setReset(reset + 1)
              }}
            >
              <RotateCcw size={17} />
            </button>
          </>
        )}
        <button
          aria-label={large ? 'Close expanded view' : 'Expand view'}
          onClick={() => setLarge(!large)}
        >
          {large ? <Minimize size={17} /> : <Maximize size={17} />}
        </button>
      </div>
      <div className="controls">
        <div>
          <strong>{item.title}</strong>
          <small>
            {photo
              ? 'Original photograph'
              : item.colors
                ? item.colors[color][0] + ' ' + item.material.toLowerCase()
                : tour
                  ? 'Drag to look around'
                  : index === 1
                    ? 'Vegetarian · Demo'
                    : 'Room model'}
          </small>
        </div>
        {!hasGL ? (
          item.photo ? (
            <img className="reference" src={item.photo} alt={item.title} />
          ) : (
            <img
              className="reference"
              src={'/showcase/thumb' + index + '.webp'}
              alt={item.title}
            />
          )
        ) : photo ? (
          <button className="back3d" onClick={() => setPhoto(false)}>
            Back to 3D
          </button>
        ) : item.colors ? (
          <div className="swatches">
            {item.colors.map(([name, hex], i) => (
              <button
                key={name}
                aria-label={name}
                title={name}
                aria-pressed={i === color}
                onClick={() => setColor(i)}
                style={{ background: hex }}
              >
                {color === i && (
                  <Check size={15} color={i === 2 ? 'black' : 'white'} />
                )}
              </button>
            ))}
          </div>
        ) : (
          <div className="modes">
            {item.modes.map((name, i) => (
              <button
                key={name}
                aria-pressed={mode === i}
                onClick={() => setMode(i)}
              >
                {name}
              </button>
            ))}
          </div>
        )}
      </div>
      {!large && (
        <div className="stepper">
          {demos.map((demo, i) => (
            <button
              key={demo.name}
              aria-label={'Show ' + demo.name}
              aria-pressed={index === i}
              onClick={() => onSelect(i)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
