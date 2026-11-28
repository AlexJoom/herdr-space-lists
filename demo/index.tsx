import { ChevronDown, ChevronLeft, ChevronRight, Folder, FolderOpen, FolderPlus, Pin, Plus, SquarePen, X } from 'lucide-react'
import { Bar, Menu, Popover, Stage, Text, Window, type Act } from '../../kit'
import './space-groups.css'

// Space Groups for Herdr: a long, flat list of spaces gets organised in three
// right-clicks. Beats: pin "billing" (it glides up into Pinned); put "web-app"
// in the "Client work" list (it glides into the list); open "infra" in the
// file manager (a file window comes forward over the terminal). Hold, close
// the file window, and the pin and the move undo in place, last change first.
//
// Every row sits at its slot by a transform and glides between slots, so a
// space changing section moves as one object and the rows it leaves close up.
//
// Real strings: the header, the two section names, the four spaces the story
// touches, the menu, and the file window's title and two entries. The other
// spaces are placeholder rows with the same anatomy.

const ROW = 30
const HEAD = 26
const RULE = 13

type Space = { id: string; name: string | null; color: string; w?: number; tail?: number }
const SPACES: Space[] = [
  { id: 'api', name: 'api', color: '#22a99a', tail: 44 },
  { id: 'web', name: 'web-app', color: '#5b8def', tail: 52 },
  { id: 'billing', name: 'billing', color: '#e3814f' },
  { id: 'infra', name: 'infra', color: '#3fae6a', tail: 38 },
  { id: 'p1', name: null, color: '#8b7cf6', w: 64, tail: 40 },
  { id: 'p2', name: null, color: '#d9649a', w: 88 },
  { id: 'p3', name: null, color: '#22a99a', w: 54, tail: 46 },
  { id: 'p4', name: null, color: '#e3814f', w: 76 },
  { id: 'p5', name: null, color: '#5b8def', w: 58, tail: 36 },
  { id: 'p6', name: null, color: '#3fae6a', w: 70 },
]

type S = {
  pins: string[]
  inList: string[]
  menu: { show: boolean; space: string; up: boolean; page: 'main' | 'lists'; at: { x: number; y: number } }
  item: number | undefined
  files: boolean
}

const initial: S = {
  pins: [],
  inList: ['api'],
  menu: { show: false, space: 'billing', up: false, page: 'main', at: { x: 0, y: 0 } },
  item: undefined,
  files: false,
}
const poster: S = { ...initial, pins: ['billing'], inList: ['api', 'web'], files: true }

// Where everything sits in the list, from the state: Pinned, the list, a rule, the rest.
function layout(s: S) {
  const at: Record<string, number> = {}
  let y = 0
  const pinned = s.pins.length > 0
  const pinY = y
  if (pinned) {
    y += HEAD
    for (const id of s.pins) { at[id] = y; y += ROW }
  }
  const listY = y
  y += HEAD
  for (const sp of SPACES) if (s.inList.includes(sp.id) && !s.pins.includes(sp.id)) { at[sp.id] = y; y += ROW }
  const ruleY = y
  y += RULE
  for (const sp of SPACES) if (!(sp.id in at)) { at[sp.id] = y; y += ROW }
  return { at, pinned, pinY, listY, ruleY, count: { pins: s.pins.length, list: s.inList.filter((id) => !s.pins.includes(id)).length } }
}

const MENU_H = 150
const GUTTER = 48
const START = { wide: { x: 230, y: 380 }, compact: { x: 220, y: 420 } }

// The menu's two pages: the space's actions, and its lists, which slides in from Add to List
const MENU = ['Pin space', 'Add to List', 'Open in file manager', 'Rename', 'Close']
const ICONS = [Pin, Folder, FolderOpen, SquarePen, X]
const LISTS = ['Back', 'Client work', 'Personal', 'Open source', 'New list…']
const LIST_ICONS = [ChevronLeft, Folder, Folder, Folder, FolderPlus]

async function openMenu(a: Act<S>, space: string) {
  const r = a.rect(`space-${space}`)
  const at = { x: r.x + 96, y: r.y + r.height / 2 + 4 }
  const bottom = a.layout === 'compact' ? 460 : 420
  const up = at.y + 2 + MENU_H > bottom - GUTTER
  await a.move({ x: at.x, y: at.y })
  await a.wait(250)
  await a.click({ x: at.x, y: at.y }, { right: true })
  await a.set({ menu: { show: true, space, up, page: 'main', at: { x: at.x + 2, y: up ? at.y - 2 - MENU_H : at.y + 2 } }, item: undefined })
  await a.wait(350)
}

async function choose(a: Act<S>, target: string, patch: (s: S) => Partial<S>) {
  await a.move(target)
  await a.wait(300)
  await a.click()
  await a.set((s) => ({ menu: { ...s.menu, show: false } }))
  await a.wait(120)
  await a.set(patch)
}

async function script(a: Act<S>) {
  await a.wait(900)

  // 1. Pin billing: it glides up into a new Pinned section
  a.mark('pin')
  await openMenu(a, 'billing')
  await choose(a, 'menu-0', (s) => ({ pins: [...s.pins, 'billing'] }))
  await a.wait(900)

  // 2. Put web-app in the Client work list
  a.mark('list')
  await openMenu(a, 'web')
  await a.move('menu-1')
  await a.wait(250)
  await a.click()
  await a.set((s) => ({ menu: { ...s.menu, page: 'lists' } }))
  await a.wait(450)
  await choose(a, 'list-1', (s) => ({ inList: [...s.inList, 'web'] }))
  await a.wait(900)

  // 3. Open infra's folder in the file manager
  a.mark('files')
  await openMenu(a, 'infra')
  await choose(a, 'menu-2', () => ({ files: true }))
  a.move('rest')
  await a.wait(2400)

  // Close the file window; the two changes undo in place, last first
  a.mark('reset')
  await a.move('files-close')
  await a.wait(200)
  await a.click()
  await a.set({ files: false })
  await a.wait(350)
  await a.set((s) => ({ inList: s.inList.filter((id) => id !== 'web') }))
  await a.wait(450)
  await a.set({ pins: [] })
  await a.move(START[a.layout])
  // The menu is long closed: its place goes back to the start unseen
  await a.set({ menu: initial.menu })
  await a.wait(500)
}

export default function SpaceGroups() {
  return (
    <Stage
      width={720}
      height={420}
      initial={initial}
      poster={poster}
      script={script}
      theme="dark"
      accent="#5b8def"
      cursor={{ at: START }}
      className="sgd"
    >
      {(s, _rect, mode) => {
        const L = layout(s)
        const compact = mode === 'compact'
        return (
          <>
            <Window
              className="sgd-win ss-fade-b"
              lights="grey"
              sidebarWidth={251}
              sidebar={
                <div className="sgd-side">
                  <div className="sgd-head">
                    <span className="sgd-title">Spaces</span>
                    <span className="sgd-ib"><FolderPlus size={14} strokeWidth={2} /></span>
                    <span className="sgd-ib"><Plus size={14} strokeWidth={2} /></span>
                  </div>
                  <div className="sgd-list" data-crop>
                    <div className="sgd-sec" data-show={L.pinned || undefined} style={{ transform: `translateY(${L.pinY}px)` }}>
                      <Pin size={14} strokeWidth={2} />
                      <span className="sgd-sec__name">Pinned</span>
                      <span className="sgd-sec__n">{L.count.pins || 1}</span>
                      <ChevronDown size={12} strokeWidth={2} />
                    </div>
                    <div className="sgd-sec" data-show style={{ transform: `translateY(${L.listY}px)` }}>
                      <Folder size={14} strokeWidth={2} />
                      <span className="sgd-sec__name">Client work</span>
                      <span className="sgd-sec__n">{L.count.list}</span>
                      <ChevronDown size={12} strokeWidth={2} />
                    </div>
                    <div className="sgd-rule" style={{ transform: `translateY(${L.ruleY + 6}px)` }} />
                    {SPACES.map((sp) => {
                      const grouped = s.pins.includes(sp.id) || s.inList.includes(sp.id)
                      return (
                        <div
                          key={sp.id}
                          className="sgd-row"
                          data-target={sp.name ? `space-${sp.id}` : undefined}
                          data-active={sp.id === 'api' || undefined}
                          data-open={(s.menu.show && s.menu.space === sp.id) || undefined}
                          data-grouped={grouped || undefined}
                          style={{ transform: `translate(${grouped ? 14 : 0}px, ${L.at[sp.id]}px)` }}
                        >
                          <span className="sgd-av" style={{ background: sp.color }}>{sp.name ? sp.name[0].toUpperCase() : ''}</span>
                          {sp.name ? <Text className="sgd-name">{sp.name}</Text> : <Bar w={sp.w ?? 60} h={6} r={3} tone={3} />}
                          <span className="sgd-tail">{sp.tail ? <Bar w={sp.tail} h={5} r={3} tone={2} /> : null}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>
              }
            >
              <div className="sgd-term">
                <div className="sgd-pane">
                  <Bar w={84} h={6} r={3} tone={3} />
                  <Bar w={120} h={5} r={3} tone={2} />
                </div>
                {[180, 260, 140, 300, 220, 90, 240, 170, 280, 120].map((w, i) => (
                  <div key={i} className="sgd-line"><Bar w={compact ? Math.min(w, 70) : w} h={5} r={3} tone={i % 3 === 0 ? 3 : 2} /></div>
                ))}
              </div>
            </Window>

            <Popover show={s.menu.show} origin={s.menu.up ? 'bottom left' : 'top left'} className="sgd-menu" data-crop style={{ left: s.menu.at.x, top: s.menu.at.y }}>
              <div className="sgd-view" data-crop>
              <div className="sgd-pages" data-page={s.menu.page}>
                <Menu
                  className="sgd-page"
                  targets={MENU.map((_, i) => `menu-${i}`)}
                  items={MENU.map((label, i) => {
                    const I = ICONS[i]
                    return (
                      <span key={label} className="sgd-mi">
                        <I size={14} strokeWidth={2} />
                        <span className="sgd-mi__label">{label}</span>
                        {i === 1 && <ChevronRight size={12} strokeWidth={2} className="sgd-mi__trail" />}
                      </span>
                    )
                  })}
                />
                <Menu
                  className="sgd-page"
                  targets={LISTS.map((_, i) => `list-${i}`)}
                  items={LISTS.map((label, i) => {
                    const I = LIST_ICONS[i]
                    return (
                      <span key={label} className="sgd-mi">
                        <I size={14} strokeWidth={2} />
                        <span className="sgd-mi__label">{label}</span>
                      </span>
                    )
                  })}
                />
              </div>
              </div>
            </Popover>

            <div className="sgd-files" data-show={s.files || undefined}>
              <Window className="sgd-fm" title="infra" lights="grey">
                <span className="sgd-fm-close" data-target="files-close" data-cursor="pointer"><X size={13} strokeWidth={2.2} /></span>
                <div className="sgd-fm-grid">
                  {[
                    { name: 'modules', dir: true },
                    { name: 'README.md', dir: false },
                    { name: null, dir: true, w: 44 },
                    { name: null, dir: true, w: 36 },
                    { name: null, dir: false, w: 50 },
                    { name: null, dir: false, w: 40 },
                  ].map((f, i) => (
                    <div key={i} className="sgd-fm-item">
                      <span className="sgd-fm-icon" data-dir={f.dir || undefined}>{f.dir ? <Folder size={30} strokeWidth={1.5} /> : <span className="sgd-doc" />}</span>
                      {f.name ? <Text className="sgd-fm-name">{f.name}</Text> : <Bar w={f.w ?? 40} h={5} r={3} tone={3} />}
                    </div>
                  ))}
                </div>
              </Window>
            </div>
            <div className="sgd-restpt" data-target="rest" />
          </>
        )
      }}
    </Stage>
  )
}
