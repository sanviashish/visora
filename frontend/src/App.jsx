import { useState } from 'react'
import {
  ArrowUpRight,
  ArrowDown,
  Armchair,
  CarFront,
  Utensils,
  BedDouble,
  Menu,
  X,
  Box,
} from 'lucide-react'
import Viewer from './Viewer'

const industries = [
  [
    'Furniture',
    Armchair,
    'Try a new finish',
    'Rotate the Forma lounge chair, compare four fabrics and preview its size in your room on supported devices.',
  ],
  [
    'Restaurants',
    Utensils,
    'Explore a dish before ordering',
    'Scan a table QR code to see a dish in 3D, check the ingredients and compare restaurant-verified portion sizes.',
  ],
  [
    'Automobiles',
    CarFront,
    'Compare trims up close',
    'Explore paint colours and wheels, compare specifications and request a test drive from a dealer.',
  ],
  [
    'Hotels',
    BedDouble,
    'Step inside a room',
    'Take a 360° tour, compare room layouts and check the view before choosing a stay.',
  ],
]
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
  const [, SymbolIcon, title, description] = industries[selected]
  return (
    <div id="home">
      <header>
        <div className="wrap bar">
          <Logo />
          <nav id="nav" className={open ? 'open' : ''}>
            {['Industries', 'How it works', 'Pricing'].map((name, i) => (
              <a
                key={name}
                onClick={() => setOpen(false)}
                href={['#industries', '#how', '#pricing'][i]}
              >
                {name}
              </a>
            ))}
          </nav>
          <a className="pill" href="#demo" onClick={() => setOpen(false)}>
            Try 3D demo <ArrowUpRight size={17} />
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
          <div className="copy">
            <div className="eyebrow">
              <Box size={18} />
              Interactive 3D & AR
            </div>
            <h1>
              See it before
              <br />
              you <em>choose.</em>
            </h1>
            <p>
              Explore products in 3D, place them in your space and step inside
              rooms from your browser.
            </p>
            <a className="primary" href="#industries">
              Explore industries <ArrowDown size={18} />
            </a>
          </div>
          <Viewer />
        </section>
        <section id="industries">
          <div className="tabs">
            {industries.map(([name, Icon], i) => (
              <button
                key={name}
                aria-pressed={i === selected}
                onClick={() => setSelected(i)}
              >
                <Icon size={23} />
                {name}
              </button>
            ))}
          </div>
          <div className="detail">
            <div>
              <div className="eyebrow">
                <SymbolIcon size={19} />
                {selected ? 'Planned experience' : 'Live demo'}
              </div>
              <h2>{title}</h2>
            </div>
            <div>
              <p>{description}</p>
              {!selected && (
                <a className="link" href="#demo">
                  View the chair <ArrowUpRight size={17} />
                </a>
              )}
            </div>
          </div>
        </section>
        <section id="how" className="block-section">
          <h2>How the demo works</h2>
          <div className="grid gap-8 md:grid-cols-3">
            {['Drag to explore', 'Switch finishes', 'Place in your room'].map(
              (name, i) => (
                <article key={name}>
                  <h3>{name}</h3>
                  <p>
                    {
                      [
                        'Drag the chair to rotate it. Pinch or scroll to zoom, and use the reset button to return to the original view.',
                        'Choose a fabric swatch to change the upholstery while keeping the same viewing angle.',
                        'On a supported phone, tap “View in my room” and allow camera access. If AR is unavailable, the 3D viewer stays open.',
                      ][i]
                    }
                  </p>
                </article>
              ),
            )}
          </div>
        </section>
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
