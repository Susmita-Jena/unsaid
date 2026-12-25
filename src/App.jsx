import { useEffect, useRef, useState, useCallback } from 'react'
import { fetchNotes, addNote, heartNote, reportNote } from './lib/notes'
import { hasBadWords, isCrisis } from './lib/moderation'

const NAME = { wish: 'Wish', secret: 'Secret', regret: 'Regret', unsaid: 'Unsaid' }
const ICON = { wish: '✦', secret: '✧', regret: '❦', unsaid: '♡' }
const OPTS = [
  ['wish', '✦', '#9c9c66', 'Wish'], ['secret', '✧', '#9e7b93', 'Secret'],
  ['regret', '❦', '#bd9076', 'Regret'], ['unsaid', '♡', '#8b819c', 'Something unsaid'],
]
const go = (id) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
const hash = (s) => { let h = 0; for (const c of s) h = (h * 31 + c.charCodeAt(0)) | 0; return Math.abs(h) }
const loadMine = () => { try { return JSON.parse(localStorage.getItem('unsaid-mine') || '{}') } catch { return {} } }

export default function App() {
  const [notes, setNotes] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadErr, setLoadErr] = useState(false)
  const [filter, setFilter] = useState('all')
  const [mine, setMine] = useState(loadMine)
  const [toast, setToast] = useState(false)

  const refresh = useCallback(async () => {
    try { setNotes(await fetchNotes()); setLoadErr(false) } catch { setLoadErr(true) }
    setLoading(false)
  }, [])
  useEffect(() => { refresh(); const t = setInterval(refresh, 30000); return () => clearInterval(t) }, [refresh])

  const remember = (k) => setMine((m) => {
    const n = { ...m, [k]: 1 }
    try { localStorage.setItem('unsaid-mine', JSON.stringify(n)) } catch {}
    return n
  })
  const onHeart = (n) => {
    if (mine['h' + n.id]) return
    remember('h' + n.id)
    setNotes((l) => l.map((x) => (x.id === n.id ? { ...x, hearts: x.hearts + 1 } : x)))
    heartNote(n.id)
  }
  const onReport = (n) => { remember('r' + n.id); reportNote(n.id) }
  const onReleased = () => { setToast(true); setTimeout(() => setToast(false), 5000); refresh(); go('wall') }

  const visible = notes.filter((n) => n.reports < 3 && !mine['r' + n.id])
  const list = visible.filter((n) => filter === 'all' || n.cat === filter)

  return (
    <div className="shell">
      <div className="topnote"><i>✦</i>the last page of the year<i>✦</i></div>
      <header>
        <a className="wordmark" href="#top"><span className="wmi"><span /></span>Unsaid<sup>✦</sup></a>
        <nav><button onClick={() => go('write')}>Write a note</button><button className="pill" onClick={() => go('wall')}>Read the wall</button></nav>
      </header>
      <Hero />
      <div className="divider"><i />✦<i /></div>
      <Composer onReleased={onReleased} />
      <section className="wall" id="wall">
        <div className="gar">{Array.from({ length: 22 }, (_, i) => <span key={i} />)}</div>
        <div className="wi">
          <div className="eyebrow c"><span className="ln" />the wall<span className="ln" /></div>
          <h2>The wall of <em>unsaid</em></h2>
          <p>Notes from strangers, all quietly carrying something.</p>
          <div className="cnt"><i /><span>{visible.length} {visible.length === 1 ? 'note' : 'notes'} released</span></div>
        </div>
        <div className="tb"><span>Show me</span>
          <div className="fl">
            {[['all', 'All'], ['wish', 'Wishes'], ['secret', 'Secrets'], ['regret', 'Regrets'], ['unsaid', 'Unsaid']].map(([c, l]) => (
              <button key={c} className={'fc' + (filter === c ? ' on' : '')} onClick={() => setFilter(c)}>{l}</button>
            ))}
          </div>
        </div>
        <div className="grid">
          {loading && <div className="empty"><p>Gathering notes…</p></div>}
          {!loading && loadErr && <div className="empty"><h3>Couldn’t load the wall.</h3><p>Check your connection and try again.</p><button className="obtn" onClick={refresh}>Try again</button></div>}
          {!loading && !loadErr && !list.length && (
            <div className="empty"><div className="ei">✦</div><h3>The wall is quiet.</h3><p>Nothing here yet.<br />Be the first to let something go.</p><button className="obtn" onClick={() => go('write')}>Write a note →</button></div>
          )}
          {list.map((n) => <Note key={n.id} n={n} reacted={!!mine['h' + n.id]} onHeart={onHeart} onReport={onReport} />)}
        </div>
        <div className="bn">you are not the only one ✦</div>
      </section>
      <section className="closing">
        <span style={{ color: '#b599aa', fontSize: 21 }}>✦</span>
        <p>before the year closes</p>
        <h2>Whatever you’re carrying,<br />you’re <em>not alone</em> in it.</h2>
        <button className="tbtn" style={{ marginTop: 11 }} onClick={() => go('write')}>Write a note →</button>
        <div className="yr">2026 <span style={{ color: '#c39dac', padding: '0 7px' }}>✦</span> 2027</div>
      </section>
      <footer>
        <div className="fb">Unsaid</div>
        <p>a little note for the new year</p>
        <div className="pv">♡ No names, no accounts, nothing about you is kept.</div>
        <div className="bt"><span>made with care</span><span>✦</span><span>for everyone carrying something</span></div>
      </footer>
      {toast && <div className="toast"><span className="ck">✓</span><div><strong>Released.</strong><span>It’s out of your hands now. Be gentle with yourself.</span></div></div>}
    </div>
  )
}

function Note({ n, reacted, onHeart, onReport }) {
  const h = hash(String(n.id))
  const d = new Date(n.created_at).toLocaleDateString('en', { month: 'short', day: 'numeric' }).toUpperCase()
  return (
    <div className={'note p-' + n.cat} style={{ '--t': (h % 60) / 10 - 3 + 'deg', '--dl': -(h % 70) / 10 + 's' }}>
      <i className="tape" />
      <div className="nt"><b>{ICON[n.cat]} {NAME[n.cat].toLowerCase()}</b><span>{d}</span></div>
      <div className="nx">{n.text}</div>
      <div className="na">
        <button className={'me' + (reacted ? ' on' : '')} onClick={() => onHeart(n)}>{reacted ? '♥' : '♡'} me too <u>{n.hearts}</u></button>
        <button className="rp" onClick={() => onReport(n)}>report</button>
      </div>
    </div>
  )
}

function Hero() {
  return (
    <section className="hero" id="top">
      <div>
        <div className="eyebrow"><span className="ln" />A little note for the new year <span style={{ color: '#c99880', fontSize: 13 }}>✦</span></div>
        <h1>Say what you<br />never <em>said.</em></h1>
        <p className="lede">A quiet, anonymous place to leave a wish, secret, regret, or something unsaid before the new year.</p>
        <div className="btns"><button className="pbtn" onClick={() => go('write')}>Write a note <span>→</span></button><button className="tbtn" onClick={() => go('wall')}>Read the wall</button></div>
        <div className="whisper"><span className="seal">♡</span><span><b>No names. No accounts.</b><br />Only your words are kept, never you.</span></div>
      </div>
      <div className="art">
        <div className="orbit o1" /><div className="orbit o2" />
        <span className="spk" style={{ top: 49, right: '14%', fontSize: 20 }}>✦</span>
        <span className="spk" style={{ top: 130, left: '6%', color: '#b49dbb', fontSize: 25 }}>✧</span>
        <span className="spk" style={{ bottom: 74, right: '13%', color: '#a5b69b', fontSize: 17 }}>✦</span>
        <div className="stack">
          <div className="sn s1"><i className="tape" /><div className="lb">✦ wish</div><p>I hope I finally call home more often.</p><span className="ic" style={{ color: '#91a388' }}>❦</span></div>
          <div className="sn s2"><i className="tape" /><div className="lb">✧ secret</div><p>I still reread your old messages.</p><span className="ic">♥</span></div>
          <div className="sn s3"><i className="tape" /><div className="lb">✧ something unsaid</div><p>I forgave you a long time ago.</p><span className="ic" style={{ color: '#9d88ae' }}>✦</span></div>
        </div>
        <div className="cap"><i />everyone is carrying something<i /></div>
      </div>
      <div className="hb"><span style={{ color: '#bda1b3', fontSize: 13 }}>✿</span>what are you carrying into the new year?<span style={{ color: '#bda1b3', fontSize: 13 }}>✿</span></div>
    </section>
  )
}

function Composer({ onReleased }) {
  const [text, setText] = useState('')
  const [cat, setCat] = useState('wish')
  const [err, setErr] = useState('')
  const [care, setCare] = useState(false)
  const [fly, setFly] = useState(false)
  const [busy, setBusy] = useState(false)
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  const date = new Date().toLocaleDateString('en', { month: 'short', day: 'numeric', year: 'numeric' }).toUpperCase()

  const release = async () => {
    const t = text.trim()
    if (busy) return
    if (hasBadWords(t)) return setErr('Let’s keep this wall soft. Could you rephrase it without the harsh words?')
    if (Date.now() - (+localStorage.getItem('unsaid-last') || 0) < 20000) return setErr('Take a breath, then try again in a moment.')
    setCare(isCrisis(t)); setBusy(true)
    try { await addNote(t, cat) } catch (e) {
      const m = e?.message || ''
      setErr(m.includes('busy') ? 'The wall is busy right now. Try again in a moment.'
        : m.includes('rephrase') ? 'Let’s keep this wall soft. Could you rephrase it without the harsh words?'
        : 'Couldn’t release that just now. Try again in a bit.')
      setBusy(false); return
    }
    try { localStorage.setItem('unsaid-last', Date.now()) } catch {}
    setFly(true)
    timer.current = setTimeout(() => { setFly(false); setText(''); setBusy(false); onReleased() }, 1100)
  }

  return (
    <section className="write" id="write">
      <div className="sh">
        <div className="eyebrow c"><span className="ln" />write a note<span className="ln" /></div>
        <h2>What are you <em>carrying?</em></h2>
        <p>Pick a paper. Write it down. Let it go.</p>
      </div>
      <div className="lay">
        <div className="aside">
          <div className="n">01 <i style={{ color: '#c5b7c0', fontStyle: 'normal' }}>/ 01</i></div>
          <h3>Put it <em>down</em> gently.</h3>
          <p>Nobody will ever know it was you. Say the thing you couldn’t say, wish the thing you didn’t dare to, and leave it here.</p>
          <div className="hw">no one will know<br /><span style={{ color: '#c08b9f' }}>it was you ♡</span></div>
          <div className="stamp">ANONYMOUS<span style={{ fontSize: 7 }}>✦ ALWAYS ✦</span></div>
        </div>
        <div>
          <div className={'comp' + (fly ? ' fly' : '')}>
            <i className="tape" />
            <div className="ch"><span>{date}</span><i>✿</i></div>
            <textarea value={text} maxLength={280} placeholder="Let it go, you’ve carried it long enough…"
              onChange={(e) => { setText(e.target.value); setErr(''); setCare(false) }} />
            <div className="cf"><span className={text.length > 250 ? 'near' : ''}>{text.length} / 280</span><i style={{ color: '#c4a3ad', fontSize: 14, fontStyle: 'normal' }}>✿</i></div>
            <div className="cp">What kind of note is this?</div>
            <div className="opts">
              {OPTS.map(([c, ic, col, l]) => (
                <button key={c} className={'opt' + (cat === c ? ' sel' : '')} onClick={() => setCat(c)}><span style={{ color: col }}>{ic}</span>{l}</button>
              ))}
            </div>
            {care && (
              <div className="care"><span style={{ color: '#a87891', fontSize: 15 }}>✦</span>
                <div><b>You’re not alone.</b><p>That sounded really heavy. If it feels like too much, please reach out to someone you trust or a local helpline. Your note will still be released.</p></div>
                <button aria-label="Close" onClick={() => setCare(false)}>✕</button></div>
            )}
            {err && <div className="err">{err}</div>}
            <div className="cb"><p>♡ Your note is stored without your name, account, or any trace of you.</p>
              <button className="pbtn" disabled={busy || text.trim().length < 3} onClick={release}>Release note ↗</button></div>
            <div className="fn">Only your words, the category and the time are kept.</div>
          </div>
        </div>
      </div>
      {fly && <div className="ov"><div className="rpaper"><i className="tape" style={{ top: -5, width: 53, height: 13, background: '#f9dfbccc' }} />Released ✦</div></div>}
    </section>
  )
}
