import { labels, storePath } from './labels'
import { useEffect, useRef, useState } from 'react'
import { db } from './db'
import './spin.css'
const store = () => db.storage.from('visora-spins')
async function sheet(files) {
  if (files.length < 6 || files.length > 24)
    throw Error('Choose 6–24 photos of one item.')
  const canvas = document.createElement('canvas')
  canvas.width = 1920
  canvas.height = 480 * Math.ceil(files.length / 4)
  const ctx = canvas.getContext('2d')
  for (const [i, file] of files.entries()) {
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 12582912
    )
      throw Error('Choose JPG, PNG or WebP up to 12 MB each.')
    const img = await createImageBitmap(file)
    const n = Math.min(img.width, img.height)
    ctx.drawImage(
      img,
      (img.width - n) / 2,
      (img.height - n) / 2,
      n,
      n,
      (i % 4) * 480,
      Math.floor(i / 4) * 480,
      480,
      480,
    )
    img.close()
  }
  const blob = await new Promise((r) => canvas.toBlob(r, 'image/webp', 0.78))
  if (blob?.type !== 'image/webp' || blob.size > 3145728)
    throw Error('Try fewer photos in Chrome or Edge.')
  return blob
}
export function Rotate({ src, count, title }) {
  const [frame, set] = useState(0),
    drag = useRef(null)
  const go = (n) => set(((n % count) + count) % count)
  return (
    <div className="vr-view">
      <div
        role="img"
        aria-label={title + ' • angle ' + (frame + 1)}
        style={{
          backgroundImage: 'url(' + src + ')',
          backgroundSize: '400% ' + 100 * Math.ceil(count / 4) + '%',
          backgroundPosition:
            ((frame % 4) * 100) / 3 +
            '% ' +
            (Math.floor(frame / 4) * 100) / (Math.ceil(count / 4) - 1) +
            '%',
        }}
        onPointerDown={(e) => {
          drag.current = [e.clientX, frame]
          e.currentTarget.setPointerCapture(e.pointerId)
        }}
        onPointerMove={(e) => {
          if (drag.current)
            go(drag.current[1] + Math.round((drag.current[0] - e.clientX) / 18))
        }}
        onLostPointerCapture={() => (drag.current = null)}
      />
      <div>
        <button aria-label="Previous angle" onClick={() => go(frame - 1)}>
          ←
        </button>
        <span>
          Drag to rotate · {frame + 1} / {count}
        </span>
        <button aria-label="Next angle" onClick={() => go(frame + 1)}>
          →
        </button>
      </div>
    </div>
  )
}
export function Code({ id, master = false }) {
  const [png, set] = useState('')
  const link = location.origin + (master ? storePath(id) : '/?dish=' + id)
  useEffect(() => {
    import('qrcode')
      .then((m) => m.default.toDataURL(link, { width: 900, margin: 4 }))
      .then(set)
      .catch(() => set('error'))
  }, [link])
  return (
    <div className="vr-code">
      {png && png !== 'error' ? (
        <a href={png} download={'Visora-' + id + '.png'}>
          <img width="132" alt={master ? 'Store QR' : 'Product QR'} src={png} />
          {master ? 'Download master QR ↓' : 'Download QR ↓'}
        </a>
      ) : png === 'error' ? (
        'QR unavailable'
      ) : (
        'Preparing QR…'
      )}
      <a href={link} target="_blank" rel="noreferrer">
        Open public view ↗
      </a>
    </div>
  )
}
export function Publish({ item, saved, disabled }) {
  const [draft, setDraft] = useState(null),
    [busy, lock] = useState(false),
    [msg, tell] = useState('')
  useEffect(
    () => () => {
      if (draft) URL.revokeObjectURL(draft.url)
    },
    [draft],
  )
  async function run(fn) {
    lock(true)
    tell('')
    try {
      await fn()
    } catch (e) {
      tell(e.message)
    } finally {
      lock(false)
    }
  }
  function choose(e) {
    const files = [...e.target.files].sort((a, b) =>
      a.name.localeCompare(b.name, 'en', { numeric: true }),
    )
    e.target.value = ''
    setDraft(null)
    run(async () => {
      const blob = await sheet(files)
      setDraft({ blob, count: files.length, url: URL.createObjectURL(blob) })
    })
  }
  function change(publish) {
    run(async () => {
      const path = publish ? crypto.randomUUID() + '.webp' : null
      if (path) {
        const { error } = await store().upload(path, draft.blob, {
          cacheControl: '0',
        })
        if (error) throw error
      }
      let q = db
        .from('products')
        .update({ spin_file: path, spin_count: path ? draft.count : null })
        .eq('id', item.id)
      q = item.spin_file
        ? q.eq('spin_file', item.spin_file)
        : q.is('spin_file', null)
      const { data, error } = await q.select().single()
      if (error) {
        if (path) await store().remove([path])
        throw error
      }
      saved(data)
      setDraft(null)
      if (item.spin_file) {
        const result = await store().remove([item.spin_file])
        if (result.error) tell('Saved. Old image needs storage cleanup.')
      }
    })
  }
  return (
    <details className="vr-panel">
      <summary>
        {item.spin_file ? 'Published · Get QR' : 'Private · Add 360° photos'}
      </summary>
      {item.spin_file && (
        <>
          <Code id={item.spin_key} />
          <button disabled={busy || disabled} onClick={() => change(false)}>
            Unpublish
          </button>
        </>
      )}
      <label>
        Choose 6–24 photos in order (01, 02, …). Keep the plate centred and
        cover a full circle.
        <input
          disabled={busy || disabled}
          type="file"
          multiple
          accept="image/png,image/jpeg,image/webp"
          onChange={choose}
        />
      </label>
      {draft && (
        <>
          <Rotate
            key={draft.url}
            src={draft.url}
            count={draft.count}
            title={item.name}
          />
          <p>
            Anyone with the link can see the business, item, price and photos.
          </p>
          <button
            className="primary"
            disabled={busy || disabled}
            onClick={() => change(true)}
          >
            {item.spin_file
              ? 'Replace photos · Keep QR'
              : 'Publish & create QR'}
          </button>
        </>
      )}
      <p role="status">{busy ? 'Working…' : msg}</p>
    </details>
  )
}
export function Dish({ token }) {
  const [dish, set] = useState(null),
    [error, fail] = useState('')
  useEffect(() => {
    let active = true,
      url
    async function load() {
      if (!db) throw Error('Viewer connection unavailable.')
      const { data, error } = await db.rpc('visora_dish', { q: token })
      if (error) throw Error('Could not load this item. Check your connection.')
      if (!data)
        throw Error('This item is unavailable. Please ask the business.')
      const file = await store().download(data.file)
      if (file.error) throw Error('Photos unavailable. Please retry.')
      if (active) {
        url = URL.createObjectURL(file.data)
        set({ ...data, url })
        document.title = data.dish + ' · ' + data.venue
      }
    }
    load().catch((e) => {
      if (active) fail(e.message)
    })
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [token])
  return (
    <div className="vr-page">
      <article>
        <small>VISORA / {labels(dish?.industry)[0].toUpperCase()} · 360°</small>
        {dish ? (
          <>
            <p>{dish.venue}</p>
            <h1>{dish.dish}</h1>
            <strong>
              ₹{Number(dish.price).toLocaleString('en-IN')}
              {dish.industry === 'Hotels' ? ' / night' : ''}
            </strong>
            <Rotate src={dish.url} count={dish.frames} title={dish.dish} />
            {dish.slug && (
              <a className="vs-back" href={storePath(dish.slug)}>
                Explore {dish.venue} · {labels(dish.industry)[0]} ↗
              </a>
            )}
          </>
        ) : (
          <p role="status">{error || 'Loading item…'}</p>
        )}
        {error && <button onClick={() => location.reload()}>Retry</button>}
      </article>
    </div>
  )
}
