import { reveal } from './reveal'
import { useEffect, useState, useRef } from 'react'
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
import Signature from './Signature'
const slides = [
  ['chair','From still','to','spin.','Turn product photos into 360° views your customers can explore with a single scan.','the chair','Mustard armchair in a modern lounge'],
  ['burger','On the','', 'menu.','Scan the menu and see what’s on your plate before you order.', 'the burger','Burgers on a wooden serving board'],
  ['coupe','Every line,','every','angle.','Walk around the car from your phone. Turn the body and try a new finish.', 'the car','Black sports car on an open road'],
  ['suite','Step','', 'inside.','Explore the room layout and look around the suite before you book.', 'the suite','Warmly lit hotel suite with a garden view'],
]
function Logo() {
  return (
    <a href="#home" className="iv-logo">
      <Signature />
    </a>
  )
}
export default function App() {
  useEffect(reveal, [])
  const [slide, setSlide] = useState(0)
  const origin = useRef(null)
  const [,title,lead,word,description,cta] = slides[slide]
  function step(n) { setSlide(i => (i+n+slides.length)%slides.length) }
  const [open, setOpen] = useState(false)
  const [selected, setSelected] = useState(0)
  const [classic, setClassic] = useState(true)
  const demos = classic ? classics : collection
  const item = demos[selected]
  function choose(i) {
    setSelected(i)
    if (window.innerWidth <= 850)
      document.getElementById('demo')?.scrollIntoView({ block: 'center' })
  }
  return (
    <div id="home" style={{ '--accent': item.accent }}>
      <div className="iv-start">
        <section className="iv-cover" aria-label="Visora">
          <a className="iv-entry" href="#discover" aria-label="Explore Visora catalogues">
            <img src="/editorial/cover.webp" width="1344" height="756" fetchPriority="high" alt="Visora — See every side. 3D, 360°, AR, Luxury."/>
          </a>
        </section>
        <div className="iv-scene" id="discover" role="region" aria-label="Featured catalogues" aria-roledescription="carousel"
          onKeyDown={e=>{
            if(e.target.closest('header'))return
            if(e.key==='ArrowRight')step(1)
            if(e.key==='ArrowLeft')step(-1)
          }}
          onPointerDown={e=>{
            origin.current=null
            if(!e.isPrimary||e.button!==0||e.target.closest('a,button,header'))return
            origin.current=[e.clientX,e.clientY]
            e.currentTarget.setPointerCapture(e.pointerId)
          }}
          onPointerCancel={()=>origin.current=null}
          onPointerUp={e=>{
            if(!origin.current||!e.isPrimary)return
            const dx=e.clientX-origin.current[0],dy=e.clientY-origin.current[1]
            origin.current=null
            if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.35)step(dx<0?1:-1)
          }}>
          <div className="iv-photos">
            {slides.map(([name,,,,,,alt],i)=><img key={name} src={'/editorial/'+name+'.webp'} alt={alt} draggable="false" aria-hidden={i!==slide} className={i===slide?'active':''}/>)}
          </div>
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
          <div className="iv-content wrap">
            <div aria-live="polite" aria-atomic="true">
              <div className="iv-kicker">Interactive catalogues</div>
              <h1>{title} <br />{lead && lead+' '}<em>{word}</em></h1>
              <p>{description}</p>
            </div>
            <a
              className="iv-cta"
              href="#experience"
              onClick={() => {
                setSelected(slide)
                setClassic(true)
              }}
            >
              Explore {cta} <ArrowUpRight size={20} />
            </a>
          </div>
          <div className="iv-end wrap">
            <span>0{slide+1} / 04</span>
            <div className="iv-tabs">
              {classics.map((d,i)=><button key={d.name} aria-pressed={slide===i} onClick={()=>setSlide(i)}>{d.name}</button>)}
            </div>
            <div className="iv-arrows">
              <button aria-label="Previous catalogue" onClick={()=>step(-1)}>←</button>
              <button aria-label="Next catalogue" onClick={()=>step(1)}>→</button>
            </div>
          </div>
        </div>
      </div>
      <main className="wrap" id="experience">
        <section className="hero">
          <div className="copy" key={item.name}>
            <div className="eyebrow">
              <Box size={18} />
              {item.name} · Interactive 3D
            </div>
            <h2 className="iv-title">
              {item.headline[0]}
              <br />
              <em>{item.headline[1]}</em>
            </h2>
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
              {classic ? 'Photo collection' : 'Design collection'}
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
                  '/editorial/'+slides[i][0]+'.webp'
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
