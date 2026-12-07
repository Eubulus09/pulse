import { useEffect, useMemo, useState } from 'react'
import './App.css'

type Theme = 'light' | 'dark'
type Tab = 'home' | 'explore' | 'saved'
type IconName =
  | 'home'
  | 'explore'
  | 'saved'
  | 'search'
  | 'like'
  | 'comment'
  | 'repost'
  | 'bookmark'
  | 'trash'
  | 'sun'
  | 'moon'
  | 'spark'

type User = {
  id: string
  name: string
  handle: string
  bio: string
  color: string
}

type Comment = {
  id: string
  userId: string
  text: string
  createdAt: string
}

type Post = {
  id: string
  userId: string
  text: string
  createdAt: string
  likes: string[]
  reposts: string[]
  bookmarks: string[]
  comments: Comment[]
}

const ME = 'me'
const MAX_LENGTH = 280
const POSTS_KEY = 'pulse.posts.v1'
const FOLLOW_KEY = 'pulse.following.v1'
const THEME_KEY = 'pulse.theme.v1'

const USERS: User[] = [
  { id: ME, name: 'You', handle: 'you', bio: 'Product manager. Building calm, useful teams.', color: '#5b5bf5' },
  { id: 'u1', name: 'Maya Chen', handle: 'mayachen', bio: 'Design lead · systems and products', color: '#e0568a' },
  { id: 'u2', name: 'Diego Alvarez', handle: 'diegoops', bio: 'Operations nerd. Coffee fueled.', color: '#1f9d76' },
  { id: 'u3', name: 'Priya Nair', handle: 'priyabuilds', bio: 'Engineering manager. Shipping with heart.', color: '#d98324' },
  { id: 'u4', name: 'Noah Williams', handle: 'noahw', bio: 'Data and analytics. Charts are my love language.', color: '#3d7bd6' },
  { id: 'u5', name: 'Sofia Rossi', handle: 'sofiar', bio: 'Customer success. People first.', color: '#8b5cf6' },
  { id: 'u6', name: 'Lena Ortiz', handle: 'lenaortiz', bio: 'Talent partner. Building teams that last.', color: '#d1495b' },
]

const usersById = new Map(USERS.map((user) => [user.id, user]))
const OTHER_USERS = USERS.filter((user) => user.id !== ME)
const UNKNOWN_USER: User = { id: 'unknown', name: 'Unknown', handle: 'unknown', bio: '', color: '#94a3b8' }

const NAV_ITEMS: { id: Tab; label: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', icon: 'home' },
  { id: 'explore', label: 'Explore', icon: 'explore' },
  { id: 'saved', label: 'Saved', icon: 'saved' },
]

function getUser(id: string): User {
  return usersById.get(id) ?? UNKNOWN_USER
}

function minutesAgo(minutes: number) {
  return new Date(Date.now() - minutes * 60000).toISOString()
}

function createId() {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`
}

function seedPosts(): Post[] {
  return [
    {
      id: 'p1',
      userId: 'u1',
      text: 'Redesigned our onboarding flow this week. Small change, huge drop in support tickets. #design #product',
      createdAt: minutesAgo(14),
      likes: ['u2', 'u3', ME],
      reposts: ['u4'],
      bookmarks: [ME],
      comments: [
        { id: 'c1', userId: 'u3', text: 'The new flow feels so much smoother. Nice work.', createdAt: minutesAgo(8) },
        { id: 'c2', userId: 'u5', text: 'Customers noticed too. Fewer "how do I start" emails already.', createdAt: minutesAgo(4) },
      ],
    },
    {
      id: 'p2',
      userId: 'u2',
      text: 'Reminder for ops folks: if the dashboard needs a meeting to explain it, it is not done yet. #operations #metrics',
      createdAt: minutesAgo(52),
      likes: ['u1', 'u4'],
      reposts: [],
      bookmarks: [],
      comments: [{ id: 'c3', userId: 'u4', text: 'Framing this and hanging it above my desk.', createdAt: minutesAgo(31) }],
    },
    {
      id: 'p3',
      userId: 'u3',
      text: 'Shipped the new API gateway today. Proud of this team. #engineering #shipping',
      createdAt: minutesAgo(96),
      likes: ['u2', 'u4', 'u5', ME],
      reposts: ['u1'],
      bookmarks: [],
      comments: [],
    },
    {
      id: 'p4',
      userId: 'u4',
      text: 'Built a quick cohort retention view. The data tells a clearer story than any slide deck. #data #analytics',
      createdAt: minutesAgo(190),
      likes: ['u1'],
      reposts: [],
      bookmarks: [ME],
      comments: [{ id: 'c4', userId: 'u2', text: 'Could you share the query? This would help our ops reviews.', createdAt: minutesAgo(120) }],
    },
    {
      id: 'p5',
      userId: 'u5',
      text: 'Had three customer calls today. The theme: people want fewer features, more reliability. #customersuccess #product',
      createdAt: minutesAgo(310),
      likes: ['u1', 'u3'],
      reposts: ['u4'],
      bookmarks: [],
      comments: [],
    },
    {
      id: 'p6',
      userId: ME,
      text: 'Trying something new: a public build log for our internal tools. Transparent by default. #buildinpublic #team',
      createdAt: minutesAgo(430),
      likes: ['u1', 'u2', 'u6'],
      reposts: [],
      bookmarks: [],
      comments: [{ id: 'c5', userId: 'u1', text: 'Love this. Transparency makes the whole team faster.', createdAt: minutesAgo(400) }],
    },
    {
      id: 'p7',
      userId: 'u6',
      text: 'Hiring a product designer who loves systems thinking. DM me. #hiring #design',
      createdAt: minutesAgo(620),
      likes: ['u1', 'u5'],
      reposts: [],
      bookmarks: [],
      comments: [],
    },
  ]
}

function isComment(value: unknown): value is Comment {
  if (!value || typeof value !== 'object') return false
  const c = value as Record<string, unknown>
  return (
    typeof c.id === 'string' &&
    typeof c.userId === 'string' &&
    typeof c.text === 'string' &&
    typeof c.createdAt === 'string'
  )
}

function isStringArray(value: unknown): value is string[] {
  return Array.isArray(value) && value.every((item) => typeof item === 'string')
}

function isPost(value: unknown): value is Post {
  if (!value || typeof value !== 'object') return false
  const p = value as Record<string, unknown>
  return (
    typeof p.id === 'string' &&
    typeof p.userId === 'string' &&
    typeof p.text === 'string' &&
    typeof p.createdAt === 'string' &&
    isStringArray(p.likes) &&
    isStringArray(p.reposts) &&
    isStringArray(p.bookmarks) &&
    Array.isArray(p.comments) &&
    p.comments.every(isComment)
  )
}

function loadPosts(): Post[] {
  try {
    const raw = localStorage.getItem(POSTS_KEY)
    if (!raw) return seedPosts()
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return seedPosts()
    const valid = data.filter(isPost)
    return valid.length ? valid : seedPosts()
  } catch {
    return seedPosts()
  }
}

function loadFollowing(): string[] {
  try {
    const raw = localStorage.getItem(FOLLOW_KEY)
    if (!raw) return ['u1', 'u3']
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) return ['u1', 'u3']
    return data.filter((id): id is string => typeof id === 'string' && id !== ME && usersById.has(id))
  } catch {
    return ['u1', 'u3']
  }
}

function loadTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY)
    if (stored === 'light' || stored === 'dark') return stored
  } catch {
    /* ignore storage errors */
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function timeAgo(iso: string) {
  const then = new Date(iso).getTime()
  if (Number.isNaN(then)) return ''
  const diff = Math.max(0, Date.now() - then)
  const minutes = Math.floor(diff / 60000)
  if (minutes < 1) return 'now'
  if (minutes < 60) return `${minutes}m`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h`
  const days = Math.floor(hours / 24)
  if (days < 7) return `${days}d`
  return new Date(iso).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
}

function initials(name: string) {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('')
}

function toggleInList(list: string[], value: string) {
  return list.includes(value) ? list.filter((item) => item !== value) : [...list, value]
}

function Icon({ name, filled = false }: { name: IconName; filled?: boolean }) {
  const base = {
    viewBox: '0 0 24 24',
    width: 22,
    height: 22,
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
    focusable: false,
  }

  switch (name) {
    case 'home':
      return (
        <svg {...base}>
          <path d="M3 10.75 12 3l9 7.75V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
        </svg>
      )
    case 'explore':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="9" />
          <path d="m15.5 8.5-2.2 4.8-4.8 2.2 2.2-4.8z" />
        </svg>
      )
    case 'saved':
    case 'bookmark':
      return (
        <svg {...base} fill={filled ? 'currentColor' : 'none'}>
          <path d="M6 3.5h12V21l-6-4-6 4z" />
        </svg>
      )
    case 'search':
      return (
        <svg {...base}>
          <circle cx="11" cy="11" r="7" />
          <path d="m16.5 16.5 4.5 4.5" />
        </svg>
      )
    case 'like':
      return (
        <svg {...base} fill={filled ? 'currentColor' : 'none'}>
          <path d="M12 20.5C7 17 3 13.7 3 9.6 3 6.9 5 5 7.5 5c1.7 0 3.3.9 4.5 2.5C13.2 5.9 14.8 5 16.5 5 19 5 21 6.9 21 9.6c0 4.1-4 7.4-9 10.9z" />
        </svg>
      )
    case 'comment':
      return (
        <svg {...base}>
          <path d="M21 11.6a8.6 8.6 0 0 1-12.9 7.5L3.5 20.5l1.5-4.4A8.6 8.6 0 1 1 21 11.6z" />
        </svg>
      )
    case 'repost':
      return (
        <svg {...base}>
          <path d="M7 7h10l-3-3" />
          <path d="M17 7v5" />
          <path d="M17 17H7l3 3" />
          <path d="M7 17v-5" />
        </svg>
      )
    case 'trash':
      return (
        <svg {...base}>
          <path d="M4 7h16" />
          <path d="M9.5 7V4.5h5V7" />
          <path d="m6.5 7 1 13h9l1-13" />
        </svg>
      )
    case 'sun':
      return (
        <svg {...base}>
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      )
    case 'moon':
      return (
        <svg {...base}>
          <path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a7 7 0 0 0 10.7 10.7z" />
        </svg>
      )
    case 'spark':
      return (
        <svg {...base}>
          <path d="M12 3.5 13.7 9l5.3 1.7-5.3 1.7L12 18l-1.7-5.6L5 10.7 10.3 9z" />
        </svg>
      )
    default:
      return null
  }
}

function Avatar({ user, size = 44 }: { user: User; size?: number }) {
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, background: user.color, fontSize: Math.round(size * 0.36) }}
      aria-hidden="true"
    >
      {initials(user.name)}
    </span>
  )
}

function RichText({ text }: { text: string }) {
  const parts = text.split(/(#[A-Za-z0-9_]+)/g)
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('#') ? (
          <span className="hashtag" key={index}>
            {part}
          </span>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  )
}

export default function App() {
  const [posts, setPosts] = useState<Post[]>(loadPosts)
  const [following, setFollowing] = useState<string[]>(loadFollowing)
  const [theme, setTheme] = useState<Theme>(loadTheme)
  const [tab, setTab] = useState<Tab>('home')
  const [query, setQuery] = useState('')
  const [draft, setDraft] = useState('')
  const [commentDrafts, setCommentDrafts] = useState<Record<string, string>>({})
  const [openComments, setOpenComments] = useState<string[]>([])

  const me = getUser(ME)

  useEffect(() => {
    localStorage.setItem(POSTS_KEY, JSON.stringify(posts))
  }, [posts])

  useEffect(() => {
    localStorage.setItem(FOLLOW_KEY, JSON.stringify(following))
  }, [following])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem(THEME_KEY, theme)
  }, [theme])

  const feed = useMemo(() => {
    const search = query.trim().toLowerCase()
    let list = [...posts]

    if (tab === 'saved') {
      list = list.filter((post) => post.bookmarks.includes(ME))
    }

    if (tab === 'explore') {
      list.sort((a, b) => b.likes.length - a.likes.length)
    } else {
      list.sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    }

    if (search) {
      list = list.filter((post) => {
        const author = getUser(post.userId)
        return (
          post.text.toLowerCase().includes(search) ||
          author.name.toLowerCase().includes(search) ||
          author.handle.toLowerCase().includes(search)
        )
      })
    }

    return list
  }, [posts, tab, query])

  const trending = useMemo(() => {
    const counts = new Map<string, number>()
    for (const post of posts) {
      const tags = post.text.match(/#[A-Za-z0-9_]+/g) ?? []
      for (const tag of tags) {
        const key = tag.toLowerCase()
        counts.set(key, (counts.get(key) ?? 0) + 1)
      }
    }
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([tag, count]) => ({ tag, count }))
  }, [posts])

  const myPostCount = posts.filter((post) => post.userId === ME).length
  const savedCount = posts.filter((post) => post.bookmarks.includes(ME)).length

  function submitPost() {
    const text = draft.trim()
    if (!text) return
    const post: Post = {
      id: createId(),
      userId: ME,
      text,
      createdAt: new Date().toISOString(),
      likes: [],
      reposts: [],
      bookmarks: [],
      comments: [],
    }
    setPosts((prev) => [post, ...prev])
    setDraft('')
    setTab('home')
  }

  function toggleLike(id: string) {
    setPosts((prev) => prev.map((post) => (post.id === id ? { ...post, likes: toggleInList(post.likes, ME) } : post)))
  }

  function toggleRepost(id: string) {
    setPosts((prev) =>
      prev.map((post) => (post.id === id ? { ...post, reposts: toggleInList(post.reposts, ME) } : post)),
    )
  }

  function toggleBookmark(id: string) {
    setPosts((prev) =>
      prev.map((post) => (post.id === id ? { ...post, bookmarks: toggleInList(post.bookmarks, ME) } : post)),
    )
  }

  function toggleComments(id: string) {
    setOpenComments((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]))
  }

  function addComment(postId: string) {
    const text = (commentDrafts[postId] ?? '').trim()
    if (!text) return
    const comment: Comment = { id: createId(), userId: ME, text, createdAt: new Date().toISOString() }
    setPosts((prev) =>
      prev.map((post) => (post.id === postId ? { ...post, comments: [...post.comments, comment] } : post)),
    )
    setCommentDrafts((prev) => ({ ...prev, [postId]: '' }))
  }

  function deletePost(id: string) {
    if (!window.confirm('Delete this post? This cannot be undone.')) return
    setPosts((prev) => prev.filter((post) => post.id !== id))
    setOpenComments((prev) => prev.filter((item) => item !== id))
  }

  function toggleFollow(userId: string) {
    setFollowing((prev) => toggleInList(prev, userId))
  }

  const emptyText =
    tab === 'saved'
      ? 'No saved posts yet. Tap the bookmark on a post to keep it here.'
      : query.trim()
        ? `No posts match "${query.trim()}".`
        : 'No posts yet. Start the conversation.'

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <a className="logo" href="/" onClick={(event) => event.preventDefault()} aria-label="Pulse home">
            <span className="logo-mark">
              <Icon name="spark" />
            </span>
            <span className="logo-text">Pulse</span>
          </a>

          <label className="search">
            <span className="search-icon">
              <Icon name="search" />
            </span>
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search Pulse"
              aria-label="Search posts and people"
            />
          </label>

          <div className="topbar-actions">
            <button
              type="button"
              className="icon-btn"
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
            </button>
            <span className="topbar-avatar">
              <Avatar user={me} size={36} />
            </span>
          </div>
        </div>
      </header>

      <div className="shell">
        <aside className="left-rail">
          <section className="card profile-card">
            <Avatar user={me} size={64} />
            <div>
              <h2 className="profile-name">{me.name}</h2>
              <p className="profile-handle">@{me.handle}</p>
            </div>
            <p className="profile-bio">{me.bio}</p>
            <div className="profile-stats">
              <span>
                <strong>{myPostCount}</strong> posts
              </span>
              <span>
                <strong>{following.length}</strong> following
              </span>
            </div>
          </section>

          <nav className="card nav-card" aria-label="Primary">
            <ul className="nav-list">
              {NAV_ITEMS.map((item) => (
                <li key={item.id} className={`nav-item${tab === item.id ? ' active' : ''}`}>
                  <button
                    type="button"
                    onClick={() => setTab(item.id)}
                    aria-current={tab === item.id ? 'page' : undefined}
                  >
                    <Icon name={item.icon} />
                    <span>{item.label}</span>
                    {item.id === 'saved' && savedCount > 0 && <span className="nav-count">{savedCount}</span>}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <p className="rail-footer">Pulse · a small social space for big ideas.</p>
        </aside>

        <main className="feed">
          <div className="card feed-tabs" role="tablist" aria-label="Feed">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={tab === item.id}
                className={`feed-tab${tab === item.id ? ' active' : ''}`}
                onClick={() => setTab(item.id)}
              >
                <Icon name={item.icon} />
                {item.label}
              </button>
            ))}
          </div>

          <section className="card composer" aria-label="Create a post">
            <div className="composer-top">
              <Avatar user={me} size={44} />
              <textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                maxLength={MAX_LENGTH}
                placeholder="What's happening?"
                aria-label="Post text"
              />
            </div>
            <div className="composer-footer">
              <span className={`char-count${draft.length > MAX_LENGTH - 40 ? ' warn' : ''}`}>
                {MAX_LENGTH - draft.length}
              </span>
              <button type="button" className="btn-post" onClick={submitPost} disabled={!draft.trim()}>
                Post
              </button>
            </div>
          </section>

          {feed.length === 0 ? (
            <div className="card empty-state">
              <span className="empty-icon">
                <Icon name="spark" />
              </span>
              <strong>{tab === 'saved' ? 'Nothing saved yet' : 'No posts found'}</strong>
              <span>{emptyText}</span>
            </div>
          ) : (
            feed.map((post) => {
              const author = getUser(post.userId)
              const isMine = post.userId === ME
              const liked = post.likes.includes(ME)
              const reposted = post.reposts.includes(ME)
              const saved = post.bookmarks.includes(ME)
              const commentsOpen = openComments.includes(post.id)
              const commentDraft = commentDrafts[post.id] ?? ''

              return (
                <article className="card post" key={post.id}>
                  <header className="post-head">
                    <Avatar user={author} size={44} />
                    <div className="post-meta">
                      <div className="post-name-row">
                        <span className="post-name">{author.name}</span>
                        <span className="post-handle">@{author.handle}</span>
                        <time className="post-time" dateTime={post.createdAt}>
                          {timeAgo(post.createdAt)}
                        </time>
                      </div>
                    </div>
                    {isMine && (
                      <button
                        type="button"
                        className="delete-post"
                        onClick={() => deletePost(post.id)}
                        aria-label={`Delete post: ${post.text.slice(0, 40)}`}
                      >
                        <Icon name="trash" />
                      </button>
                    )}
                  </header>

                  <p className="post-text">
                    <RichText text={post.text} />
                  </p>

                  <div className="post-actions">
                    <button
                      type="button"
                      className={`action comment${commentsOpen ? ' active' : ''}`}
                      onClick={() => toggleComments(post.id)}
                      aria-expanded={commentsOpen}
                      aria-label="Comments"
                    >
                      <Icon name="comment" />
                      <span>{post.comments.length}</span>
                    </button>
                    <button
                      type="button"
                      className={`action repost${reposted ? ' active' : ''}`}
                      onClick={() => toggleRepost(post.id)}
                      aria-pressed={reposted}
                      aria-label="Repost"
                    >
                      <Icon name="repost" />
                      <span>{post.reposts.length}</span>
                    </button>
                    <button
                      type="button"
                      className={`action like${liked ? ' active' : ''}`}
                      onClick={() => toggleLike(post.id)}
                      aria-pressed={liked}
                      aria-label="Like"
                    >
                      <Icon name="like" filled={liked} />
                      <span>{post.likes.length}</span>
                    </button>
                    <button
                      type="button"
                      className={`action save${saved ? ' active' : ''}`}
                      onClick={() => toggleBookmark(post.id)}
                      aria-pressed={saved}
                      aria-label="Save"
                    >
                      <Icon name="bookmark" filled={saved} />
                    </button>
                  </div>

                  {commentsOpen && (
                    <div className="comments">
                      {post.comments.map((comment) => {
                        const commenter = getUser(comment.userId)
                        return (
                          <div className="comment" key={comment.id}>
                            <Avatar user={commenter} size={30} />
                            <div className="comment-body">
                              <div className="comment-head">
                                <span className="post-name">{commenter.name}</span>
                                <time className="post-time" dateTime={comment.createdAt}>
                                  {timeAgo(comment.createdAt)}
                                </time>
                              </div>
                              <p className="comment-text">
                                <RichText text={comment.text} />
                              </p>
                            </div>
                          </div>
                        )
                      })}

                      <form
                        className="comment-form"
                        onSubmit={(event) => {
                          event.preventDefault()
                          addComment(post.id)
                        }}
                      >
                        <Avatar user={me} size={30} />
                        <input
                          value={commentDraft}
                          onChange={(event) =>
                            setCommentDrafts((prev) => ({ ...prev, [post.id]: event.target.value }))
                          }
                          placeholder="Write a reply…"
                          aria-label={`Reply to ${author.name}`}
                        />
                        <button type="submit" className="comment-send" disabled={!commentDraft.trim()}>
                          Reply
                        </button>
                      </form>
                    </div>
                  )}
                </article>
              )
            })
          )}
        </main>

        <aside className="right-rail">
          <section className="card rail-card">
            <h2 className="card-title">Trending</h2>
            {trending.length === 0 ? (
              <p className="rail-empty">No trends yet. Add a hashtag to your post.</p>
            ) : (
              <ul className="trend-list">
                {trending.map((trend, index) => (
                  <li className="trend-item" key={trend.tag}>
                    <span className="trend-left">
                      <span className="trend-rank">{index + 1}</span>
                      <span className="trend-tag">{trend.tag}</span>
                    </span>
                    <span className="trend-count">
                      {trend.count} {trend.count === 1 ? 'post' : 'posts'}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card rail-card">
            <h2 className="card-title">People on Pulse</h2>
            <ul className="suggest-list">
              {OTHER_USERS.map((user) => {
                const isFollowing = following.includes(user.id)
                return (
                  <li className="suggest" key={user.id}>
                    <Avatar user={user} size={38} />
                    <span className="suggest-info">
                      <span className="suggest-name">{user.name}</span>
                      <span className="suggest-handle">@{user.handle}</span>
                    </span>
                    <button
                      type="button"
                      className={`follow-btn${isFollowing ? ' following' : ''}`}
                      onClick={() => toggleFollow(user.id)}
                      aria-pressed={isFollowing}
                    >
                      {isFollowing ? 'Following' : 'Follow'}
                    </button>
                  </li>
                )
              })}
            </ul>
          </section>

          <p className="rail-footer">Everything is saved locally in your browser.</p>
        </aside>
      </div>
    </>
  )
}
