import Profile from './Profile'
import { labels } from './labels'
import { useEffect, useRef, useState } from 'react'
import { db } from './db'
import { Publish } from './Spin'
import { X, Store } from 'lucide-react'
import './business.css'

const money = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
})

export default function Business() {
  const dialog = useRef(null)
  const [user, setUser] = useState(null)
  useEffect(() => {
    if (!db) return
    const { data } = db.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null)
    })
    return () => data.subscription.unsubscribe()
  }, [])
  return (
    <>
      <button
        className="business-button"
        onClick={() => dialog.current.showModal()}
      >
        <Store size={17} />
        {user ? 'Dashboard' : 'Sign in'}
      </button>
      <dialog ref={dialog} className="business" aria-label="Business account">
        <div className="business-top">
          <span>VISORA / BUSINESS</span>
          <button aria-label="Close" onClick={() => dialog.current.close()}>
            <X />
          </button>
        </div>
        {!db ? (
          <p>
            Check VITE_SUPABASE_URL and VITE_SUPABASE_PUBLISHABLE_KEY in
            frontend/.env.local, then restart Vite.
          </p>
        ) : user ? (
          <Catalogue key={user.id} user={user} />
        ) : (
          <Auth />
        )}
      </dialog>
    </>
  )
}

function Auth() {
  const [signup, setSignup] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  async function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const credentials = Object.fromEntries(new FormData(form))
    setBusy(true)
    setMessage('')
    try {
      const { data, error } = signup
        ? await db.auth.signUp({
            ...credentials,
            options: { emailRedirectTo: window.location.origin + '/' },
          })
        : await db.auth.signInWithPassword(credentials)
      if (error) throw error
      if (!data.session) {
        form.reset()
        setSignup(false)
        setMessage('Check your inbox for a confirmation link, then sign in.')
      }
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <h2>{signup ? 'Create account' : 'Business sign in'}</h2>
      <form onSubmit={submit}>
        <label>
          Email
          <input name="email" type="email" required autoComplete="email" />
        </label>
        <label>
          Password
          <input
            name="password"
            required
            type="password"
            minLength={signup ? 8 : 1}
            placeholder={signup ? 'At least 8 characters' : ''}
            autoComplete={signup ? 'new-password' : 'current-password'}
          />
        </label>
        <button disabled={busy} className="primary">
          {busy ? 'Please wait…' : signup ? 'Create account' : 'Sign in'}
        </button>
      </form>
      <p role="status">{message}</p>
      <button
        className="link"
        disabled={busy}
        onClick={() => {
          setSignup(!signup)
          setMessage('')
        }}
      >
        {signup
          ? 'Already registered? Sign in'
          : 'New to Visora? Create account'}
      </button>
    </>
  )
}

function Catalogue({ user }) {
  const [business, setBusiness] = useState(null)
  const [items, setItems] = useState([])
  const [edit, setEdit] = useState(null)
  const [busy, setBusy] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [message, setMessage] = useState('')
  const [retry, setRetry] = useState(0)
  useEffect(() => {
    let current = true
    async function load() {
      const { data: rows, error } = await db
        .from('businesses')
        .select(
          'id,name,industry,store_slug,store_live,store_logo,store_address,store_phone,store_email,products(id,name,price_inr,created_at,spin_key,spin_file,spin_count)',
        )
        .eq('owner_id', user.id)
        .limit(1)
      if (!current) return
      if (error) {
        setMessage(error.message)
        return
      }
      const data = rows?.[0] ?? null
      setBusiness(data)
      setItems(
        (data?.products ?? []).sort((a, b) =>
          b.created_at.localeCompare(a.created_at),
        ),
      )
      setLoaded(true)
    }
    load().catch((err) => {
      if (current) setMessage(err.message)
    })
    return () => {
      current = false
    }
  }, [user.id, retry])
  async function run(task) {
    setBusy(true)
    setMessage('')
    try {
      await task()
    } catch (err) {
      setMessage(err.message)
    } finally {
      setBusy(false)
    }
  }
  function submit(e) {
    e.preventDefault()
    const form = e.currentTarget
    const fields = Object.fromEntries(new FormData(form))
    fields.name = fields.name.trim()
    if (!fields.name) {
      setMessage('Enter a name.')
      return
    }
    run(async () => {
      if (!business) {
        const { data, error } = await db
          .from('businesses')
          .insert(fields)
          .select('id,name,industry')
          .single()
        if (error) throw error
        setBusiness(data)
        return
      }
      const table = db.from('products')
      const query = edit
        ? table.update(fields).eq('id', edit.id)
        : table.insert({ ...fields, business_id: business.id })
      const { data, error } = await query.select().single()
      if (error) throw error
      setItems((old) =>
        edit
          ? old.map((row) => (row.id === edit.id ? data : row))
          : [data, ...old],
      )
      form.reset()
      setEdit(null)
      setMessage('Saved to your catalogue.')
    })
  }
  function remove(item) {
    if (!window.confirm('Delete ' + item.name + '?')) return
    run(async () => {
      const { error } = await db
        .from('products')
        .delete()
        .eq('id', item.id)
        .select('id')
        .single()
      if (error) throw error
      if (item.spin_file)
        await db.storage.from('visora-spins').remove([item.spin_file])
      if (edit?.id === item.id) setEdit(null)
      setItems((old) => old.filter((row) => row.id !== item.id))
    })
  }
  return (
    <>
      <div className="business-row">
        <span>{user.email}</span>
        <button
          disabled={busy}
          onClick={() =>
            run(async () => {
              const { error } = await db.auth.signOut({ scope: 'local' })
              if (error) throw error
            })
          }
        >
          Sign out
        </button>
      </div>
      {!loaded ? (
        message ? (
          <button
            className="link"
            onClick={() => {
              setMessage('')
              setRetry((n) => n + 1)
            }}
          >
            Retry
          </button>
        ) : (
          <p>Loading catalogue…</p>
        )
      ) : (
        <>
          <h2>{business?.name ?? 'Set up your business'}</h2>
          {business && (
            <p>
              {business.industry} · {labels(business.industry)[0]} (
              {items.length})
            </p>
          )}
          {business && (
            <Profile
              key={business.id}
              business={business}
              saved={setBusiness}
              count={items.filter((i) => i.spin_file).length}
            />
          )}
          <form key={edit?.id ?? business?.id ?? 'profile'} onSubmit={submit}>
            <label>
              {business
                ? labels(business.industry)[1] + ' name'
                : 'Business name'}
              <input
                name="name"
                required
                maxLength={business ? 120 : 90}
                defaultValue={edit?.name ?? ''}
              />
            </label>
            {business ? (
              <label>
                Price (₹){business.industry === 'Hotels' ? ' per night' : ''}
                <input
                  type="number"
                  name="price_inr"
                  min="0"
                  max="9999999999.99"
                  step="0.01"
                  required
                  defaultValue={edit?.price_inr ?? ''}
                />
              </label>
            ) : (
              <label>
                Industry
                <select name="industry">
                  {['Furniture', 'Restaurants', 'Hotels', 'Automobiles'].map(
                    (i) => (
                      <option key={i}>{i}</option>
                    ),
                  )}
                </select>
              </label>
            )}
            <button className="primary" disabled={busy}>
              {busy
                ? 'Saving…'
                : !business
                  ? 'Create business'
                  : edit
                    ? 'Save changes'
                    : 'Add ' + labels(business.industry)[1].toLowerCase()}
            </button>
            {edit && (
              <button
                type="button"
                disabled={busy}
                onClick={() => setEdit(null)}
              >
                Cancel edit
              </button>
            )}
          </form>
        </>
      )}
      <p role="status">{message}</p>
      {items.map((item) => (
        <div key={item.id}>
          <div className="business-row">
            <span>
              {item.name}
              <small>{money.format(item.price_inr)}</small>
            </span>
            <button
              disabled={busy}
              onClick={() => {
                setEdit(item)
                setMessage('')
                document
                  .querySelector('.business form:not(.vs-form) input')
                  ?.closest('form')
                  .scrollIntoView()
              }}
            >
              Edit
            </button>
            <button disabled={busy} onClick={() => remove(item)}>
              Delete
            </button>
          </div>
          <Publish
            item={item}
            disabled={busy}
            saved={(row) =>
              setItems((old) => old.map((x) => (x.id === row.id ? row : x)))
            }
          />
        </div>
      ))}
    </>
  )
}
