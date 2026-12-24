import { useEffect, useRef } from 'react'
import {
  WebGLRenderer,
  Scene,
  PerspectiveCamera,
  SphereGeometry,
  Mesh,
  MeshBasicMaterial,
  TextureLoader,
  SRGBColorSpace,
} from 'three'
export default function Panorama({ spin, reset, file }) {
  const box = useRef(null),
    controller = useRef({})
  useEffect(() => {
    const el = box.current
    const renderer = new WebGLRenderer({ canvas: el, antialias: true })
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    const scene = new Scene(),
      camera = new PerspectiveCamera(73, 1, 0.1, 100)
    const geometry = new SphereGeometry(10, 72, 48)
    geometry.scale(-1, 1, 1)
    const texture = new TextureLoader().load(file)
    texture.colorSpace = SRGBColorSpace
    const material = new MeshBasicMaterial({ map: texture })
    const sphere = new Mesh(geometry, material)
    sphere.rotation.y = -Math.PI / 2
    scene.add(sphere)
    let yaw = 0,
      pitch = -0.14,
      drag = null,
      last = 0
    const ctrl = controller.current
    ctrl.reset = () => {
      yaw = 0
      pitch = -0.14
      camera.fov = 73
      camera.updateProjectionMatrix()
    }
    function size() {
      renderer.setSize(el.clientWidth, el.clientHeight, false)
      camera.aspect = el.clientWidth / el.clientHeight
      camera.updateProjectionMatrix()
    }
    const observer = new ResizeObserver(size)
    observer.observe(el)
    size()
    el.onpointerdown = (e) => {
      el.setPointerCapture(e.pointerId)
      drag = [e.clientX, e.clientY]
    }
    el.onpointermove = (e) => {
      if (!drag) return
      yaw += (e.clientX - drag[0]) * 0.005
      pitch = Math.max(
        -1.47,
        Math.min(1.47, pitch + (e.clientY - drag[1]) * 0.005),
      )
      drag = [e.clientX, e.clientY]
    }
    el.onlostpointercapture = () => {
      drag = null
    }
    el.onkeydown = (e) => {
      if (e.key.startsWith('Arrow')) {
        e.preventDefault()
        yaw += e.key === 'ArrowRight' ? -0.12 : e.key === 'ArrowLeft' ? 0.12 : 0
        pitch = Math.min(
          1.47,
          Math.max(
            -1.47,
            pitch +
              (e.key === 'ArrowUp' ? 0.1 : e.key === 'ArrowDown' ? -0.1 : 0),
          ),
        )
      }
    }
    el.onwheel = (e) => {
      e.preventDefault()
      camera.fov = Math.max(40, Math.min(85, camera.fov + e.deltaY * 0.05))
      camera.updateProjectionMatrix()
    }
    renderer.setAnimationLoop((t) => {
      if (ctrl.spin && !drag) yaw -= Math.min(50, t - last) * 0.00017
      last = t
      camera.rotation.set(pitch, yaw, 0, 'YXZ')
      renderer.render(scene, camera)
    })
    return () => {
      observer.disconnect()
      renderer.setAnimationLoop(null)
      texture.dispose()
      geometry.dispose()
      material.dispose()
      renderer.dispose()
      ctrl.reset = null
    }
  }, [file])
  useEffect(() => {
    controller.current.spin = spin
  }, [spin])
  useEffect(() => {
    controller.current.reset?.()
  }, [reset])
  return (
    <canvas
      className="pano"
      tabIndex={0}
      aria-label="Suite panorama. Drag or use arrow keys to look around."
      ref={box}
    />
  )
}
