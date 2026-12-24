import { useState, useRef, useEffect } from 'react'
import { RotateCcw, Scan, Check, Rotate3D } from 'lucide-react'
import '@google/model-viewer'

const finishes = [
  ['Tangerine', '#f96428'],
  ['Sage', '#8caa92'],
  ['Ivory', '#efdfc3'],
  ['Cobalt', '#365de3'],
]
const angle = '34deg 70deg 100%'
export default function Viewer() {
  const ref = useRef(null)
  const [color, setColor] = useState(0)
  const [status, setStatus] = useState('loading')
  const [message, setMessage] = useState('')
  useEffect(() => {
    const el = ref.current
    function ready() {
      setStatus('ready')
    }
    function fail() {
      setStatus('error')
    }
    function ar(e) {
      setMessage(
        e.detail.status === 'failed' ? 'AR unavailable. Continue in 3D.' : '',
      )
    }
    el.addEventListener('load', ready)
    el.addEventListener('error', fail)
    el.addEventListener('ar-status', ar)
    if (el.loaded) ready()
    return () => {
      el.removeEventListener('load', ready)
      el.removeEventListener('error', fail)
      el.removeEventListener('ar-status', ar)
    }
  }, [])
  useEffect(() => {
    if (status === 'ready') {
      const material = ref.current.model.materials.find(
        (m) => m.name === 'Fabric',
      )
      material?.pbrMetallicRoughness.setBaseColorFactor(finishes[color][1])
    }
  }, [color, status])
  function reset() {
    ref.current.cameraOrbit = angle
    ref.current.fieldOfView = '30deg'
    ref.current.jumpCameraToGoal()
  }
  return (
    <div className="stage" id="demo">
      <div className="orbit"></div>
      <model-viewer
        ref={ref}
        src="/forma.glb"
        alt="Forma lounge chair with a chrome frame and ribbed upholstery"
        camera-controls=""
        disable-pan=""
        interaction-prompt="none"
        camera-orbit={angle}
        field-of-view="30deg"
        shadow-intensity="1.4"
        shadow-softness=".85"
        exposure="1.15"
        ar=""
        ar-modes="webxr scene-viewer quick-look"
        ar-scale="fixed"
      >
        <button slot="ar-button" className="ar">
          <Scan size={18} />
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
      <div className="hint">
        <Rotate3D size={18} /> Drag to rotate
      </div>
      <button
        className="reset"
        onClick={reset}
        aria-label="Reset camera"
        title="Reset camera"
      >
        <RotateCcw size={17} />
      </button>
      <div className="controls">
        <div>
          <strong>Forma Lounge</strong>
          <small aria-live="polite">
            {message || finishes[color][0] + ' fabric'}
          </small>
        </div>
        <div className="swatches">
          {finishes.map(([name, hex], i) => (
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
      </div>
    </div>
  )
}
