import { useState, useEffect, useRef } from 'react'
import { Search, MapPin, ArrowUpRight, Phone, Mail } from 'lucide-react'
import { db } from './db'
import { sectors, labels, storePath } from './labels'
function Mark({ shop }) {
  return shop.store_logo ? (
    <img className="vs-logo" src={shop.store_logo} alt="" />
  ) : (
    <span className="vs-logo">{shop.name.slice(0, 2).toUpperCase()}</span>
  )
}
function Thumb({ item }) {
  const ref = useRef(null)
  const [url, set] = useState('')
  useEffect(() => {
    let active = true,
      src
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        observer.disconnect()
        db.storage
          .from('visora-spins')
          .download(item.spin_file)
          .then(({ data }) => {
            if (active && data) {
              src = URL.createObjectURL(data)
              set(src)
            }
          })
          .catch(() => {})
      },
      { rootMargin: '80px' },
    )
    observer.observe(ref.current)
    return () => {
      active = false
      observer.disconnect()
      if (src) URL.revokeObjectURL(src)
    }
  }, [item.spin_file])
  return (
    <div
      className="vs-thumb"
      ref={ref}
      style={
        url
          ? {
              backgroundImage: 'url(' + url + ')',
              backgroundSize:
                '400% ' + Math.ceil(item.spin_count / 4) * 100 + '%',
            }
          : {}
      }
    >
      <span>360°</span>
    </div>
  )
}
function Results({ slug, term, sector, page, move }) {
  const [data, set] = useState(null),
    [message, tell] = useState(''),
    [filter, search] = useState('')
  useEffect(() => {
    let active = true
    const id = setTimeout(
      async () => {
        try {
          if (!db) throw Error()
          const r = slug
            ? await db.rpc('visora_store', { handle: slug })
            : await db.rpc('visora_directory', { term, sector, page_no: page })
          if (!active) return
          if (r.error) throw Error()
          if (!r.data)
            return tell('Store unavailable. The owner may have unpublished it.')
          document.title = (slug ? r.data.name : 'Find stores') + ' · Visora'
          set(r.data)
        } catch {
          if (active)
            tell('Could not load stores. Check your connection and retry.')
        }
      },
      slug ? 0 : 250,
    )
    return () => {
      active = false
      clearTimeout(id)
    }
  }, [slug, term, sector, page])
  if (!data)
    return (
      <div className="vs-muted" role="status">
        {message || 'Loading…'}{' '}
        {message && <button onClick={() => location.reload()}>Retry</button>}
      </div>
    )
  if (!slug)
    return (
      <>
        <div className="vs-grid">
          {data.slice(0, 12).map((b) => (
            <a
              className="vs-card vs-shop"
              key={b.store_slug}
              href={storePath(b.store_slug)}
            >
              <div className="vs-row">
                <Mark shop={b} />
                <ArrowUpRight />
              </div>
              <small>{b.industry}</small>
              <h2>{b.name}</h2>
              <p>{b.store_address || labels(b.industry)[0]}</p>
            </a>
          ))}
        </div>
        {!data.length && (
          <p className="vs-muted">
            No published stores found. Try another name or category.
          </p>
        )}
        <div className="vs-row">
          {page > 0 && (
            <button onClick={() => move(page - 1)}>← Previous</button>
          )}
          {data.length > 12 && (
            <button onClick={() => move(page + 1)}>Next →</button>
          )}
        </div>
      </>
    )
  const [title, , plural] = labels(data.industry)
  const matches = data.items.filter((i) =>
    i.name.toLowerCase().includes(filter.trim().toLowerCase()),
  )
  return (
    <>
      <div className="vs-hero">
        <Mark shop={data} />
        <div>
          <small>{data.industry}</small>
          <h1>{data.name}</h1>
          {data.store_address && (
            <p>
              <MapPin size={17} />
              {data.store_address}
            </p>
          )}
          <div className="vs-contact">
            {data.store_phone && (
              <a href={'tel:' + data.store_phone}>
                <Phone size={16} />
                {data.store_phone}
              </a>
            )}
            {data.store_email && (
              <a href={'mailto:' + data.store_email}>
                <Mail size={16} />
                {data.store_email}
              </a>
            )}
          </div>
        </div>
      </div>
      <div className="vs-row">
        <h2>
          {title} · {data.items.length}
        </h2>
        <Field label={'Search ' + plural} value={filter} change={search} />
      </div>
      <div className="vs-grid">
        {matches.map((i) => (
          <a key={i.spin_key} className="vs-card" href={'/?dish=' + i.spin_key}>
            <Thumb item={i} />
            <div className="vs-caption">
              <h2>{i.name}</h2>
              <div className="vs-row">
                <strong>
                  ₹{Number(i.price_inr).toLocaleString('en-IN')}
                  {data.industry === 'Hotels' ? ' / night' : ''}
                </strong>
                <ArrowUpRight />
              </div>
            </div>
          </a>
        ))}
      </div>
      {!matches.length && (
        <p className="vs-muted">
          {data.items.length
            ? 'No matching ' + plural + '.'
            : 'No ' + plural + ' published yet.'}
        </p>
      )}
    </>
  )
}
function Field({ label, value, change }) {
  return (
    <label className="vs-search">
      <Search size={20} />
      <input
        type="search"
        value={value}
        placeholder={label}
        aria-label={label}
        maxLength={100}
        onChange={(e) => change(e.target.value)}
      />
    </label>
  )
}
export default function Stores({ slug }) {
  const [term, search] = useState(''),
    [sector, choose] = useState(''),
    [page, move] = useState(0)
  return (
    <div className="vs-page">
      <div className="vs-wrap">
        <div className="vs-row vs-top">
          <a className="logo" href="/">
            <span>
              <i />
              <i />
            </span>
            Visora
          </a>
          <a href={slug ? '/stores' : '/'}>{slug ? 'All stores' : 'Home'} ↗</a>
        </div>
        {!slug && (
          <>
            <small>VISORA / DIRECTORY</small>
            <h1>Find a business</h1>
            <Field
              label="Search by business name"
              value={term}
              change={(s) => {
                search(s)
                move(0)
              }}
            />
            <div className="vs-tags">
              {['', ...Object.keys(sectors)].map((n) => (
                <button
                  key={n}
                  aria-pressed={sector === n}
                  onClick={() => {
                    choose(n)
                    move(0)
                  }}
                >
                  {n || 'All'}
                </button>
              ))}
            </div>
          </>
        )}
        <Results
          key={JSON.stringify([term, sector, page])}
          {...{ term, sector, page, move, slug }}
        />
      </div>
    </div>
  )
}
