import { useState } from 'react'
import { ArrowUpRight, ArrowRight, Menu, X, Box } from 'lucide-react'
import PhotoSpin from './PhotoSpin'
import { demos as collection, classics } from './demos'
import Business from './Business'
import Viewer from './Viewer'

const plans = [
  ['Launch', '0', '5 items', 'Basic 3D viewing'],
  ['Starter', '499', '25 items', 'QR codes and engagement reports'],
  ['Growth', '1,499', '100 items', 'AR, custom branding and 3 staff accounts'],
  ['Professional', '3,999', '500 items', 'Multiple locations and API access'],
  ['Enterprise', null, 'Custom catalogue', 'White-label integrations'],
]
function Logo() {
  return (
    <a className="logo" href="#home">
      <span aria-hidden="true">
        <i />
        <i />
      </span>
      Visora
    </a>
  )
}
export default function App() {
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(0)
  const [classic, setClassic] = useState(false)
  const demos = classic ? classics : collection
  const item = demos[selected]
  function choose(i) {
    setSelected(i)
    if (window.innerWidth <= 850)
      document.getElementById('demo')?.scrollIntoView({ block: 'center' })
  }
  return (
    <div id="home" style={{ '--accent': item.accent }}>
      <header>
        <div className="wrap bar">
          <Logo />
          <nav id="nav" className={open ? 'open' : ''}>
            <a href="/stores" className="vs-find">
              Find stores
            </a>
            {['Industries', 'Photo studio', 'Pricing'].map((name, i) => (
              <a
                key={name}
                onClick={() => setOpen(false)}
                href={['#industries', '#studio', '#pricing'][i]}
              >
                {name}
              </a>
            ))}
          </nav>
          <Business />
          <a className="pill" href="#studio" onClick={() => setOpen(false)}>
            Try your photos <ArrowUpRight size={17} />
          </a>
          <button
            className="mobile"
            aria-label="Toggle menu"
            aria-expanded={open}
            aria-controls="nav"
            onClick={() => setOpen(!open)}
          >
            {open ? <X /> : <Menu />}
          </button>
        </div>
      </header>
      <main className="wrap">
        <section className="hero">
          <div className="copy" key={item.name}>
            <div className="eyebrow">
              <Box size={18} />
              {item.name} · Interactive 3D
            </div>
            <h1>
              {item.headline[0]}
              <br />
              <em>{item.headline[1]}</em>
            </h1>
            <p>{item.copy}</p>
            {!classic && (
              <small>
                3D interpretation from one photo · Approximate scale
              </small>
            )}
            <button
              className="primary"
              onClick={() => choose((selected + 1) % 4)}
            >
              Next demo <ArrowRight size={19} />
            </button>
            <button
              className="collection-toggle"
              onClick={() => setClassic(!classic)}
            >
              {classic ? 'Photo collection' : 'View earlier demos'}
            </button>
          </div>
          <Viewer
            demos={demos}
            key={item.title}
            index={selected}
            onSelect={setSelected}
          />
        </section>
        <section
          id="industries"
          className="rail"
          aria-label="Choose an industry"
        >
          {demos.map((d, i) => (
            <button
              key={d.name}
              aria-pressed={i === selected}
              onClick={() => choose(i)}
              style={{ '--tone': d.accent }}
            >
              <img
                alt=""
                src={
                  (classic ? '/showcase/thumb' : '/collection/thumb') +
                  i +
                  '.webp'
                }
              />
              <span>
                {d.name}
                <small>{d.title}</small>
              </span>
              <ArrowUpRight size={17} />
            </button>
          ))}
        </section>
        <PhotoSpin />
        <section className="block-section" id="pricing">
          <h2>Proposed plans</h2>
          <p>
            Monthly pricing for businesses. Subscriptions are not yet available.
          </p>
          {plans.map(([name, price, limit, feature]) => (
            <div className="plan" key={name}>
              <strong>{name}</strong>
              <span>{limit}</span>
              <span>{feature}</span>
              <b>{price ? '₹' + price : 'Custom'}</b>
            </div>
          ))}
        </section>
      </main>
      <footer className="wrap bar">
        <Logo />
        <a href="#home">Back to top ↑</a>
      </footer>
    </div>
  )
}
