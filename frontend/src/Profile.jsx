import { useState } from 'react'
import { db } from './db'
import { Code } from './Spin'
import { storePath } from './labels'

async function resize(file) {
  if (
    !['image/png', 'image/jpeg', 'image/webp'].includes(file.type) ||
    file.size > 5000000
  )
    throw Error('Choose a JPG, PNG or WebP under 5 MB.')
  const image = await createImageBitmap(file)
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 192
  const scale = 192 / Math.max(image.width, image.height)
  const w = image.width * scale,
    h = image.height * scale
  canvas.getContext('2d').drawImage(image, (192 - w) / 2, (192 - h) / 2, w, h)
  image.close()
  const logo = canvas.toDataURL('image/webp', 0.82)
  if (!logo.startsWith('data:image/webp;') || logo.length > 50000)
    throw Error('Try a simpler logo in Chrome or Edge.')
  return logo
}
export default function Profile({ business: b, saved, count }) {
  const [logo, setLogo] = useState(b.store_logo || ''),
    [busy, lock] = useState(false),
    [message, tell] = useState('')
  const suggested = b.name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 55)
    .replace(/^-|-$/g, '')
  async function run(action) {
    lock(true)
    tell('')
    try {
      await action()
    } catch (e) {
      tell(e.message)
    } finally {
      lock(false)
    }
  }
  function save(e) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const live = e.nativeEvent.submitter?.value === 'live'
    const val = (k) => String(form.get(k) || '').trim()
    const data = {
      name: val('name'),
      store_address: val('address'),
      store_email: val('email'),
      store_phone: val('phone').replace(/[ ()-]/g, ''),
      store_logo: logo,
      store_live: live,
      store_slug: b.store_slug || (live ? val('slug') : null),
    }
    if (!data.name) return tell('Enter your business name.')
    if (live && !/^(?=.{2,60}$)[a-z0-9]+(-[a-z0-9]+)*$/.test(data.store_slug))
      return tell(
        'Choose a link with 2–60 lowercase letters, numbers or single hyphens.',
      )
    if (data.store_phone && !/^\+?\d{7,15}$/.test(data.store_phone))
      return tell('Enter a valid business phone number including area code.')
    run(async () => {
      const { data: row, error } = await db
        .from('businesses')
        .update(data)
        .eq('id', b.id)
        .select()
        .single()
      if (error)
        throw Error(
          error.code === '23505'
            ? 'Link taken. Add your city to the link.'
            : error.message,
        )
      saved(row)
      tell(
        live
          ? 'Published. Your store is now searchable.'
          : 'Profile saved privately. Individual product QR codes still work.',
      )
    })
  }
  return (
    <details className="vs-profile">
      <summary>
        Store profile & master QR{' '}
        <span>{b.store_live ? 'Live' : 'Private'}</span>
      </summary>
      {b.store_live && (
        <>
          <Code id={b.store_slug} master />
          <a href={storePath(b.store_slug)} target="_blank" rel="noreferrer">
            {location.origin + storePath(b.store_slug)}
          </a>
        </>
      )}
      <form className="vs-form" onSubmit={save}>
        <label>
          Business name
          <input name="name" defaultValue={b.name} maxLength={90} required />
        </label>
        <label>
          Store link · /store/
          <input
            name="slug"
            defaultValue={b.store_slug || suggested}
            readOnly={!!b.store_slug}
            maxLength={60}
          />
        </label>
        <small>
          After first publication the link stays fixed, even if you rename the
          business.
        </small>
        <label>
          Business logo
          <input
            type="file"
            accept="image/png,image/jpeg,image/webp"
            disabled={busy}
            onChange={(e) => {
              const f = e.target.files[0]
              e.target.value = ''
              if (f) run(async () => setLogo(await resize(f)))
            }}
          />
        </label>
        {logo && (
          <div className="vs-row">
            <img className="vs-logo" src={logo} alt="Business logo" />
            <button type="button" onClick={() => setLogo('')}>
              Remove logo
            </button>
          </div>
        )}
        <label>
          Public address
          <input
            name="address"
            maxLength={180}
            defaultValue={b.store_address}
          />
        </label>
        <label>
          Business phone
          <input
            name="phone"
            type="tel"
            placeholder="+91 …"
            maxLength={24}
            defaultValue={b.store_phone}
          />
        </label>
        <label>
          Business email
          <input
            name="email"
            type="email"
            maxLength={160}
            defaultValue={b.store_email}
          />
        </label>
        <small>
          Publishing lists this profile and its contact details in Find stores.
          Only published items appear ({count} now). Private items stay hidden.
          Individual QR links work independently.
        </small>
        {b.store_live ? (
          <>
            <button className="primary" value="live" disabled={busy}>
              Save public profile
            </button>
            <button value="private" disabled={busy}>
              Save & unpublish store
            </button>
          </>
        ) : (
          <>
            <button value="private" disabled={busy}>
              Save private profile
            </button>
            <button className="primary" value="live" disabled={busy}>
              Publish store & create QR
            </button>
          </>
        )}
      </form>
      <p role="status">{busy ? 'Saving…' : message}</p>
    </details>
  )
}
