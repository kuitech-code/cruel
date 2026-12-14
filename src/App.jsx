import { useEffect, useState } from 'react'
import { Link, NavLink, Route, Routes, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { categories, poems } from './data/poems'
import brandLogo from './assets/logo.webp'
import './App.css'

const WHATSAPP_NUMBER = '254741194959'
const FEEDBACK_EMAIL = 'magdomme8888@gmail.com'
const CURRENT_YEAR = new Date().getFullYear()

function formatDate(date) {
  return new Intl.DateTimeFormat('en', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(`${date}T12:00:00`))
}

function Header() {
  const [menuOpen, setMenuOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    function updateScrollState() {
      setIsScrolled(window.scrollY > 16)
    }

    updateScrollState()
    window.addEventListener('scroll', updateScrollState, { passive: true })
    return () => window.removeEventListener('scroll', updateScrollState)
  }, [])

  return (
    <header className={`site-header${isScrolled ? ' is-scrolled' : ''}`}>
      <Link className="brand" to="/" onClick={() => setMenuOpen(false)}>
        <img src={brandLogo} alt="" />
        <span className="brand-name">
          <span>The Beautiful</span>
          <strong>Cruelty</strong>
        </span>
      </Link>
      <button
        className="menu-toggle"
        type="button"
        aria-expanded={menuOpen}
        aria-label="Toggle navigation"
        onClick={() => setMenuOpen((open) => !open)}
      >
        <span />
        <span />
      </button>
      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Primary navigation">
        <NavLink to="/" end onClick={() => setMenuOpen(false)}>Home</NavLink>
        <NavLink to="/archive" onClick={() => setMenuOpen(false)}>Archive</NavLink>
        <NavLink to="/about" onClick={() => setMenuOpen(false)}>About</NavLink>
      </nav>
    </header>
  )
}

function FeedbackForm() {
  const [selectedSlug, setSelectedSlug] = useState(poems[0]?.slug ?? '')
  const [formError, setFormError] = useState('')
  const [emailLink, setEmailLink] = useState('')

  function sendFeedback(event) {
    event.preventDefault()
    const formData = new FormData(event.currentTarget)
    const poem = poems.find((item) => item.slug === String(formData.get('poem')))

    if (!poem) {
      setFormError('Please choose the poem you are writing about.')
      return
    }

    const readerName = String(formData.get('name') ?? '').trim()
    const feedback = String(formData.get('feedback') ?? '').trim()
    const body = [
      `Hello! I’d like to share what I thought about “${poem.title}”.`,
      feedback,
      readerName ? `— ${readerName}` : '',
    ].filter(Boolean).join('\r\n\r\n')
    const mailtoUrl = `mailto:${FEEDBACK_EMAIL}?subject=${encodeURIComponent(`Thoughts on ${poem.title}`)}&body=${encodeURIComponent(body)}`

    setFormError('')
    setEmailLink(mailtoUrl)
    window.location.href = mailtoUrl
  }

  return (
    <section className="feedback-form" aria-labelledby="feedback-heading">
      <div className="feedback-intro">
        <p className="eyebrow">Leave a note</p>
        <h2 id="feedback-heading">Tell me what you thought.</h2>
        <p>Choose a poem and send your thoughts directly by email.</p>
      </div>
      <form onSubmit={sendFeedback}>
        <label>
          <span>Which poem?</span>
          <select
            name="poem"
            value={selectedSlug}
            onChange={(event) => setSelectedSlug(event.target.value)}
            required
          >
            {poems.map((poem) => (
              <option value={poem.slug} key={poem.slug}>{poem.title}</option>
            ))}
          </select>
        </label>
        <label className="feedback-message">
          <span>Your thoughts</span>
          <textarea name="feedback" rows="3" placeholder="What stayed with you?" required />
        </label>
        <label>
          <span>Your name <small>(optional)</small></span>
          <input name="name" type="text" autoComplete="name" placeholder="How should I address you?" />
        </label>
        {formError && <p className="form-error" role="alert">{formError}</p>}
        <button className="button-primary" type="submit">Send by email <span aria-hidden="true">→</span></button>
        {emailLink && (
          <p className="feedback-status" role="status">
            Your email draft is ready. If it did not open, <a href={emailLink}>open it here</a>.
          </p>
        )}
      </form>
    </section>
  )
}

function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-main">
        <div className="footer-intro">
          <Link className="footer-mark" to="/">
            <img src={brandLogo} alt="" />
            <span>The Beautiful Cruelty</span>
          </Link>
          <p>An archive of beautiful contradictions.</p>
        </div>
        <nav className="footer-nav" aria-label="Footer navigation">
          <Link to="/">Home</Link>
          <Link to="/archive">Archive</Link>
          <Link to="/about">About</Link>
        </nav>
      </div>
      <div className="footer-bottom">
        <span>© {CURRENT_YEAR} The Beautiful Cruelty</span>
        <span>Made by <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer"><strong>Kuitec</strong></a></span>
      </div>
    </footer>
  )
}

function PoemCover({ poem, compact = false }) {
  return (
    <div className={`poem-cover accent-${poem.accent}${compact ? ' compact-cover' : ''}`} aria-hidden="true">
      {poem.cover ? (
        <img src={poem.cover} alt="" onError={(event) => { event.currentTarget.style.display = 'none' }} />
      ) : (
        <div className="cover-art">
          <span className="cover-flower">✤</span>
          <span className="cover-title">{poem.title}</span>
        </div>
      )}
    </div>
  )
}

function PoemCard({ poem }) {
  return (
    <article className="poem-card">
      <Link to={`/poem/${poem.slug}`} aria-label={`Read ${poem.title}`}>
        <PoemCover poem={poem} compact />
        <div className="card-copy">
          <div className="card-meta">
            <span>{poem.category}</span>
            <time dateTime={poem.date}>{formatDate(poem.date)}</time>
          </div>
          <h2>{poem.title}</h2>
          {poem.subtitle && <p className="card-subtitle">{poem.subtitle}</p>}
          <p className="card-excerpt">{poem.excerpt}</p>
          <span className="read-link">Read poem <b aria-hidden="true">→</b></span>
        </div>
      </Link>
    </article>
  )
}

function HomePage() {
  const featured = poems.filter((poem) => poem.featured)
  const highlightedPoem = featured[0] ?? poems[0]

  return (
    <main>
      <section className="hero-section">
        <div className="hero-artwork" aria-hidden="true" />
        <div className="hero-copy">
          <p className="eyebrow">A poetry archive</p>
          <h1>The<br /><em>Beautiful</em><br />Cruelty</h1>
          <span className="hero-rule" aria-hidden="true" />
          <p className="hero-intro">An archive of beautiful contradictions.<br />Poems of desire, devotion, power, and surrender.</p>
          <Link className="button-primary" to="/archive">Enter the archive</Link>
        </div>
        <div className="hero-feature-wrap">
          <article className="hero-feature">
            <div className="hero-feature-copy">
              <p className="eyebrow">Featured writing</p>
              <h2>{highlightedPoem.title}</h2>
              <p className="hero-feature-excerpt">{highlightedPoem.excerpt}</p>
              <Link to={`/poem/${highlightedPoem.slug}`}>Read poem <span aria-hidden="true">→</span></Link>
            </div>
            <span className="feature-flower" aria-hidden="true">❧</span>
          </article>
        </div>
      </section>

      <nav className="category-ribbon" aria-label="Explore poem categories">
        <span className="category-ribbon-label">Explore<br />categories</span>
        <Link to="/archive">All poems</Link>
        {categories.slice(1).map((category) => (
          <Link to={`/archive?category=${encodeURIComponent(category)}`} key={category}>{category}</Link>
        ))}
      </nav>

      <section className="featured-section">
        <div className="section-heading">
          <p className="eyebrow">Recently remembered</p>
          <h2>Recent writings</h2>
          <Link to="/archive">View all poems <span aria-hidden="true">→</span></Link>
        </div>
        <div className="featured-grid">
          {poems.slice(0, 4).map((poem) => <PoemCard key={poem.slug} poem={poem} />)}
        </div>
      </section>
    </main>
  )
}

function ArchivePage() {
  const [query, setQuery] = useState('')
  const [searchParams, setSearchParams] = useSearchParams()
  const categoryParam = searchParams.get('category')
  const category = categories.includes(categoryParam) ? categoryParam : 'All'

  const filtered = poems.filter((poem) => {
    const matchesCategory = category === 'All' || poem.category === category
    const searchable = [
      poem.title,
      poem.subtitle,
      poem.excerpt,
      ...poem.content.flat(),
    ].join(' ').toLowerCase()
    return matchesCategory && searchable.includes(query.trim().toLowerCase())
  })

  return (
    <main className="archive-page">
      <header className="archive-header">
        <p className="eyebrow">All writings</p>
        <h1>The Archive</h1>
        <p>{poems.length} pieces collected from the heart’s most honest hours.</p>
      </header>

      <div className="archive-tools">
        <label className="search-field">
          <span>Search</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search titles, lines, fragments..."
          />
        </label>
        <div className="category-filters" aria-label="Filter by category">
          {categories.map((item) => (
            <button
              type="button"
              className={category === item ? 'active' : ''}
              aria-pressed={category === item}
              onClick={() => {
                if (item === 'All') setSearchParams({})
                else setSearchParams({ category: item })
              }}
              key={item}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      {filtered.length > 0 ? (
        <div className="archive-grid">
          {filtered.map((poem) => <PoemCard key={poem.slug} poem={poem} />)}
        </div>
      ) : (
        <div className="empty-state">
          <p>No words found.</p>
          <button type="button" onClick={() => { setQuery(''); setSearchParams({}) }}>Clear search</button>
        </div>
      )}
    </main>
  )
}

function PoemPage() {
  const { slug } = useParams()
  const poem = poems.find((item) => item.slug === slug)

  useEffect(() => {
    if (poem) document.title = `${poem.title} — The Beautiful Cruelty`
  }, [poem])

  if (!poem) {
    return (
      <main className="not-found">
        <p className="eyebrow">Page not found</p>
        <h1>This poem has wandered elsewhere.</h1>
        <Link className="button-primary" to="/archive">Return to the archive</Link>
      </main>
    )
  }

  return (
    <main className="poem-page">
      <Link className="back-link" to="/archive">← Back to archive</Link>
      <article>
        <header className="poem-header">
          <p className="eyebrow">{poem.category}</p>
          <h1>{poem.title}</h1>
          {poem.subtitle && <p className="poem-subtitle">{poem.subtitle}</p>}
          <time dateTime={poem.date}>{formatDate(poem.date)}</time>
        </header>

        {poem.cover && <img className="poem-cover-image" src={poem.cover} alt="" />}

        <div className="poem-body">
          {poem.content.map((stanza, stanzaIndex) => (
            <div className="stanza" key={stanzaIndex}>
              {stanza.map((line, lineIndex) => <p key={lineIndex}>{line}</p>)}
            </div>
          ))}
        </div>

        {poem.closingNote && (
          <aside className="closing-note">
            <span>Closing note</span>
            <p>{poem.closingNote}</p>
          </aside>
        )}
      </article>
    </main>
  )
}

function AboutPage() {
  return (
    <main className="about-page">
      <header>
        <p className="eyebrow">About the archive</p>
        <h1>The Beautiful<br /><em>Cruelty</em></h1>
      </header>
      <section className="about-content">
        <p className="about-lede">An intimate literary archive for the beautiful contradictions of wanting, surrender, devotion, pain, love, and becoming.</p>
        <div className="about-copy">
          <p>These poems live where tenderness meets honesty. They make room for desire beyond neat definitions and for vulnerability without apology.</p>
          <p>This is a place for beautiful cruelty: love that can wound and still reveal, absence that leaves a shape, and devotion that does not ask us to become less human.</p>
        </div>
      </section>
      <FeedbackForm />
    </main>
  )
}

function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [pathname])

  return (
    <div className="site-shell">
      <Header />
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/archive" element={<ArchivePage />} />
        <Route path="/poem/:slug" element={<PoemPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="*" element={<ArchivePage />} />
      </Routes>
      <Footer />
    </div>
  )
}

export default App
