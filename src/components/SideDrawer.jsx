import React from 'react'
import {
  Palette,
  Plus,
  LayoutGrid,
  Columns2,
  X,
  GripVertical,
  Target,
  GraduationCap,
  Briefcase,
  FolderGit2,
  Award,
  Trophy,
  Wrench,
  Users,
  Globe,
  Hash,
  UserCheck,
  FilePlus,
  ArrowLeftRight,
  RotateCcw,
} from 'lucide-react'
import { BLOCK_CATALOG } from '../data/blockRegistry'
import { ACCENT_COLORS, FONT_OPTIONS, DEFAULT_DESIGN } from '../data/defaultCV'

const BLOCK_ICONS = {
  objective: Target,
  education: GraduationCap,
  experience: Briefcase,
  projects: FolderGit2,
  certifications: Award,
  awards: Trophy,
  skills: Wrench,
  activities: Users,
  languages: Globe,
  additional: Hash,
  references: UserCheck,
  custom: FilePlus,
}

const RAIL_ITEMS = [
  { id: 'design', label: 'Thiết kế & Font', icon: Palette },
  { id: 'sections', label: 'Thêm mục', icon: Plus },
  { id: 'layout', label: 'Bố cục', icon: LayoutGrid },
  { id: 'templates', label: 'Đổi mẫu CV', icon: Columns2 },
]

export default function SideDrawer({
  cv,
  activeTool,
  setActiveTool,
  onChange,
  onAddBlockClick,
  onFocusBlock,
  onAutoFit,
  pageStatus,
  setDragPayload,
}) {
  const { design, blocks } = cv
  const isModern = design.template === 'modern'

  const updateDesign = (patch) => {
    onChange({ ...cv, design: { ...cv.design, ...patch } })
  }

  const handleResetDesign = () => {
    onChange({
      ...cv,
      design: {
        ...DEFAULT_DESIGN,
        template: design.template,
        lang: design.lang,
      },
    })
  }

  const switchLanguage = (lang) => {
    const nextBlocks = blocks.map((blk) => {
      const def = BLOCK_CATALOG.find((c) => c.type === blk.type)
      if (!def || blk.type === 'custom') return blk
      // Update title if it still matches either default EN or VI title
      if (blk.title === def.titleEn || blk.title === def.titleVi) {
        return { ...blk, title: lang === 'vi' ? def.titleVi : def.titleEn }
      }
      return blk
    })
    onChange({
      ...cv,
      design: { ...design, lang },
      blocks: nextBlocks,
    })
  }

  const toggleBlockZone = (blockId) => {
    onChange({
      ...cv,
      blocks: blocks.map((b) =>
        b.id === blockId
          ? { ...b, zone: (b.zone || 'main') === 'main' ? 'sidebar' : 'main' }
          : b,
      ),
    })
  }

  const usedTypes = new Set(blocks.map((b) => b.type))
  const unusedCatalog = BLOCK_CATALOG.filter(
    (entry) => entry.allowMultiple || !usedTypes.has(entry.type),
  )

  return (
    <div className="left-tools-wrap no-print">
      {/* Left Floating Rail */}
      <nav className="tool-rail">
        {RAIL_ITEMS.map((item) => {
          const Icon = item.icon
          const active = activeTool === item.id
          return (
            <button
              key={item.id}
              type="button"
              className={`rail-btn ${active ? 'active' : ''}`}
              onClick={() => setActiveTool(active ? null : item.id)}
            >
              <Icon size={17} />
              <span>{item.label}</span>
            </button>
          )
        })}
      </nav>

      {/* Collapsible Drawer */}
      {activeTool && (
        <aside className="tool-drawer">
          <div className="drawer-header">
            <h3>{RAIL_ITEMS.find((i) => i.id === activeTool)?.label}</h3>
            <button
              type="button"
              className="drawer-close"
              onClick={() => setActiveTool(null)}
              title="Đóng bảng"
            >
              <X size={16} />
            </button>
          </div>

          <div className="drawer-body">
            {/* TAB 1: DESIGN & FONT */}
            {activeTool === 'design' && (
              <div className="drawer-stack">
                <div className="drawer-group">
                  <label className="drawer-label">Ngôn ngữ tiêu đề mục</label>
                  <div className="grid-2">
                    <button
                      type="button"
                      className={`pill-btn ${design.lang === 'vi' ? 'active' : ''}`}
                      onClick={() => switchLanguage('vi')}
                    >
                      Tiếng Việt
                    </button>
                    <button
                      type="button"
                      className={`pill-btn ${design.lang === 'en' ? 'active' : ''}`}
                      onClick={() => switchLanguage('en')}
                    >
                      Tiếng Anh
                    </button>
                  </div>
                </div>

                <div className="drawer-group">
                  <label className="drawer-label">Font chữ</label>
                  <select
                    className="drawer-select"
                    value={design.fontFamily}
                    onChange={(e) => updateDesign({ fontFamily: e.target.value })}
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>
                        {f.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="drawer-group">
                  <div className="slider-head">
                    <label className="drawer-label">Cỡ chữ</label>
                    <span className="slider-val">{design.fontSize} pt</span>
                  </div>
                  <input
                    type="range"
                    min={8.5}
                    max={11.5}
                    step={0.1}
                    value={design.fontSize}
                    onChange={(e) =>
                      updateDesign({ fontSize: parseFloat(e.target.value) })
                    }
                  />
                  <div className="slider-marks">
                    <span>Nhỏ</span>
                    <span>Trung bình</span>
                    <span>Lớn</span>
                  </div>
                </div>

                <div className="drawer-group">
                  <div className="slider-head">
                    <label className="drawer-label">Khoảng cách dòng</label>
                    <span className="slider-val">{design.lineHeight}</span>
                  </div>
                  <input
                    type="range"
                    min={1.18}
                    max={1.65}
                    step={0.02}
                    value={design.lineHeight}
                    onChange={(e) =>
                      updateDesign({ lineHeight: parseFloat(e.target.value) })
                    }
                  />
                </div>

                <div className="drawer-group">
                  <div className="slider-head">
                    <label className="drawer-label">Khoảng cách giữa các mục</label>
                    <span className="slider-val">{design.sectionGap} px</span>
                  </div>
                  <input
                    type="range"
                    min={6}
                    max={22}
                    step={1}
                    value={design.sectionGap}
                    onChange={(e) =>
                      updateDesign({ sectionGap: parseInt(e.target.value, 10) })
                    }
                  />
                </div>

                <div className="drawer-group">
                  <div className="slider-head">
                    <label className="drawer-label">Lề trang A4</label>
                    <span className="slider-val">{design.pagePadding} mm</span>
                  </div>
                  <input
                    type="range"
                    min={8}
                    max={18}
                    step={1}
                    value={design.pagePadding}
                    onChange={(e) =>
                      updateDesign({ pagePadding: parseInt(e.target.value, 10) })
                    }
                  />
                </div>

                <div className="drawer-group">
                  <label className="drawer-label">Màu chủ đề</label>
                  <div className="color-swatches">
                    {ACCENT_COLORS.map((c) => (
                      <button
                        key={c.value}
                        type="button"
                        className={`swatch ${
                          design.accentColor === c.value ? 'active' : ''
                        }`}
                        style={{ backgroundColor: c.value }}
                        title={c.name}
                        onClick={() => updateDesign({ accentColor: c.value })}
                      />
                    ))}
                    <label className="swatch-picker" title="Chọn màu tùy ý">
                      <input
                        type="color"
                        value={design.accentColor}
                        onChange={(e) =>
                          updateDesign({ accentColor: e.target.value })
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="drawer-group">
                  <label className="drawer-label">Ảnh đại diện</label>
                  <label className="checkbox-inline">
                    <input
                      type="checkbox"
                      checked={design.showPhoto}
                      onChange={(e) =>
                        updateDesign({ showPhoto: e.target.checked })
                      }
                    />
                    <span>Hiển thị khung ảnh thẻ trên CV</span>
                  </label>
                  {design.showPhoto && (
                    <>
                      <div className="grid-3 mt-6">
                        {[
                          { id: 'square', label: 'Vuông' },
                          { id: 'rounded', label: 'Bo góc' },
                          { id: 'circle', label: 'Tròn' },
                        ].map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            className={`pill-btn ${
                              design.photoShape === s.id ? 'active' : ''
                            }`}
                            onClick={() => updateDesign({ photoShape: s.id })}
                          >
                            {s.label}
                          </button>
                        ))}
                      </div>
                      <div className="slider-head mt-6">
                        <label className="drawer-label">Kích thước ảnh</label>
                        <span className="slider-val">{design.photoSize ?? 90} px</span>
                      </div>
                      <input
                        type="range"
                        min={64}
                        max={130}
                        step={2}
                        value={design.photoSize ?? 90}
                        onChange={(e) =>
                          updateDesign({ photoSize: parseInt(e.target.value, 10) })
                        }
                      />
                    </>
                  )}
                </div>

                <div className="drawer-divider" />

                <button
                  type="button"
                  className="reset-design-btn"
                  onClick={handleResetDesign}
                >
                  <RotateCcw size={14} />
                  <span>Đặt lại thiết kế mặc định</span>
                </button>
              </div>
            )}

            {/* TAB 2: ADD SECTIONS (DRAG & DROP!) */}
            {activeTool === 'sections' && (
              <div className="drawer-stack">
                <div className="drawer-group">
                  <div className="drawer-sec-title">Mục chưa sử dụng</div>
                  <p className="drawer-hint">
                    Kéo và thả mục bất kỳ vào vị trí bạn muốn thêm trên CV (hoặc bấm để thêm nhanh).
                  </p>
                  <div className="catalog-list">
                    {unusedCatalog.map((entry) => {
                      const Icon = BLOCK_ICONS[entry.type] || Hash
                      return (
                        <div
                          key={entry.type}
                          className="catalog-card"
                          draggable
                          onDragStart={(e) => {
                            const payload = { source: 'catalog', type: entry.type }
                            setDragPayload(payload)
                            e.dataTransfer.setData(
                              'application/x-mycv-block',
                              JSON.stringify(payload),
                            )
                            e.dataTransfer.effectAllowed = 'copy'
                          }}
                          onDragEnd={() => setDragPayload(null)}
                          onClick={() => onAddBlockClick(entry.type)}
                          title="Kéo thả vào CV hoặc bấm để thêm"
                        >
                          <div className="catalog-card-left">
                            <Icon size={15} className="catalog-icon" />
                            <span>
                              {design.lang === 'vi' ? entry.labelVi : entry.titleEn}
                            </span>
                          </div>
                          <GripVertical size={15} className="grip-icon" />
                        </div>
                      )
                    })}
                  </div>
                </div>

                <div className="drawer-divider" />

                <div className="drawer-group">
                  <div className="drawer-sec-title">Mục đã sử dụng</div>
                  <p className="drawer-hint">
                    Click để nhảy tới vị trí của mục trên CV.
                  </p>
                  <div className="catalog-list">
                    {blocks.map((blk) => {
                      const Icon = BLOCK_ICONS[blk.type] || Hash
                      return (
                        <button
                          key={blk.id}
                          type="button"
                          className="used-card"
                          onClick={() => onFocusBlock(blk.id)}
                        >
                          <Icon size={15} className="catalog-icon" />
                          <span className="truncate">{blk.title}</span>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: LAYOUT MANAGER */}
            {activeTool === 'layout' && (
              <div className="drawer-stack">
                <div className={`fit-box ${pageStatus.fitsOnePage ? 'ok' : 'warn'}`}>
                  <strong>
                    {pageStatus.fitsOnePage
                      ? `Vừa đẹp 1 trang A4 (${pageStatus.fillPercent}%)`
                      : `Đang tràn trang 2 (+${pageStatus.overflowPx}px)`}
                  </strong>
                  {!pageStatus.fitsOnePage && (
                    <button
                      type="button"
                      className="btn-autofit"
                      onClick={onAutoFit}
                    >
                      Căn vừa 1 trang
                    </button>
                  )}
                </div>

                <p className="drawer-hint">
                  Bạn có thể giữ biểu tượng <strong>✥</strong> ngay trên CV để kéo thả sắp xếp các mục.
                  {isModern && ' Ở mẫu 2 cột, bạn cũng có thể bấm nút bên dưới để chuyển mục qua lại giữa cột trái & cột phải.'}
                </p>

                <div className="layout-list">
                  {blocks.map((blk) => (
                    <div key={blk.id} className="layout-row">
                      <span className="truncate">{blk.title}</span>
                      {isModern && (
                        <button
                          type="button"
                          className="zone-toggle-btn"
                          onClick={() => toggleBlockZone(blk.id)}
                          title="Đổi giữa cột trái và cột phải"
                        >
                          <ArrowLeftRight size={12} />
                          <span>
                            {(blk.zone || 'main') === 'sidebar'
                              ? 'Cột trái'
                              : 'Cột phải'}
                          </span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 4: TEMPLATES */}
            {activeTool === 'templates' && (
              <div className="drawer-stack">
                {[
                  {
                    id: 'classic',
                    name: 'Classic ATS',
                    desc: '1 cột gọn sắc nét, ngày tháng cột trái, có khung ảnh.',
                  },
                  {
                    id: 'harvard',
                    name: 'Harvard Standard',
                    desc: 'Chuẩn ĐH Harvard: tiêu đề căn giữa, không ảnh, ngày căn phải, tối ưu lọc ATS 100%.',
                  },
                  {
                    id: 'modern',
                    name: 'Modern 2-Col',
                    desc: '2 cột trái/phải tối ưu không gian, kéo thả mục qua lại 2 cột.',
                  },
                  {
                    id: 'minimal',
                    name: 'Tech Minimal',
                    desc: 'Tối giản, thanh lịch theo chuẩn CV công nghệ quốc tế.',
                  },
                ].map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`tpl-choice ${
                      design.template === tpl.id ? 'active' : ''
                    }`}
                    onClick={() =>
                      updateDesign(
                        tpl.id === 'harvard'
                          ? {
                              template: 'harvard',
                              fontFamily: "'Times New Roman', Georgia, serif",
                              accentColor: '#111827',
                              fontSize: 10.5,
                              lineHeight: 1.32,
                            }
                          : {
                              template: tpl.id,
                              ...(design.template === 'harvard'
                                ? {
                                    fontFamily: "'Inter', sans-serif",
                                    fontSize: 10,
                                    lineHeight: 1.35,
                                  }
                                : {}),
                            },
                      )
                    }
                  >
                    <div className={`tpl-mini tpl-mini-${tpl.id}`}>
                      <span className="bar-top" />
                      <span className="bar-body" />
                    </div>
                    <div className="tpl-choice-text">
                      <strong>{tpl.name}</strong>
                      <small>{tpl.desc}</small>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </aside>
      )}
    </div>
  )
}
