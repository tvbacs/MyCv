import React, { useEffect, useRef, useState } from 'react'
import {
  Move,
  ArrowUp,
  ArrowDown,
  Plus,
  Trash2,
  User,
  Camera,
  X,
} from 'lucide-react'
import EditableText from './EditableText'
import { getCatalogEntry, uid } from '../data/blockRegistry'

const A4_HEIGHT_PX = 1123

export default function CVCanvas({
  cv,
  zoom,
  previewMode,
  highlightedBlockId,
  onChange,
  onDropBlock,
  onMeasure,
  dragPayload,
  setDragPayload,
}) {
  const contentRef = useRef(null)
  const guideRef = useRef(null)
  const photoInputRef = useRef(null)
  const [dropTarget, setDropTarget] = useState(null) // { zone, index }

  useEffect(() => {
    const el = contentRef.current
    if (!el || !onMeasure) return

    const measure = () => {
      // Exact browser pixel value of 297mm via the page-break guide line
      const exactA4Px = guideRef.current?.offsetTop || A4_HEIGHT_PX
      // 4px (~1mm) safety buffer so Chrome Print-to-PDF never creates a blank page 2
      const safeLimitPx = exactA4Px - 4

      let totalHeight
      if (cv.design.template === 'modern') {
        const sidebar = el.querySelector('.cv-modern-sidebar')
        const main = el.querySelector('.cv-modern-main')
        const sH = sidebar ? sidebar.scrollHeight : 0
        const mH = main ? main.scrollHeight : 0
        totalHeight = Math.ceil(Math.max(sH, mH))
      } else {
        const padMm = cv.design.pagePadding || 11
        const padPx = (padMm * exactA4Px) / 297
        totalHeight = Math.ceil(el.scrollHeight + padPx * 2)
      }
      const overflowPx = Math.max(0, totalHeight - safeLimitPx)
      const fillPercent = Math.min(199, Math.round((totalHeight / exactA4Px) * 100))
      onMeasure({
        totalHeight,
        overflowPx,
        fitsOnePage: overflowPx === 0,
        fillPercent,
      })
    }

    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [cv, onMeasure])

  const { personal, design, blocks } = cv
  const isModern = design.template === 'modern'
  const isHarvard = design.template === 'harvard'

  const sheetVars = {
    '--cv-accent': design.accentColor,
    '--cv-font': design.fontFamily,
    '--cv-font-size': `${design.fontSize}pt`,
    '--cv-line-height': design.lineHeight,
    '--cv-section-gap': `${design.sectionGap}px`,
    '--cv-padding': `${design.pagePadding}mm`,
    '--cv-photo-size': `${design.photoSize ?? 90}px`,
  }

  // Personal updaters
  const updatePersonal = (patch) => {
    onChange({ ...cv, personal: { ...cv.personal, ...patch } })
  }

  const updateContact = (id, field, val) => {
    updatePersonal({
      contacts: personal.contacts.map((c) => (c.id === id ? { ...c, [field]: val } : c)),
    })
  }

  const moveContact = (idx, dir) => {
    const next = [...personal.contacts]
    const target = idx + dir
    if (target < 0 || target >= next.length) return
    ;[next[idx], next[target]] = [next[target], next[idx]]
    updatePersonal({ contacts: next })
  }

  const removeContact = (id) => {
    updatePersonal({ contacts: personal.contacts.filter((c) => c.id !== id) })
  }

  const addContactAfter = (idx) => {
    const next = [...personal.contacts]
    next.splice(idx + 1, 0, { id: uid('c'), label: 'GitHub', value: '' })
    updatePersonal({ contacts: next })
  }

  const handlePhotoSelect = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        // Compress avatar to max 480px so localStorage cache never exceeds quota
        const maxSide = 480
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const w = Math.round(img.width * scale)
        const h = Math.round(img.height * scale)
        const canvas = document.createElement('canvas')
        canvas.width = w
        canvas.height = h
        const ctx = canvas.getContext('2d')
        ctx.drawImage(img, 0, 0, w, h)
        const compressed = canvas.toDataURL('image/jpeg', 0.85)
        onChange({
          ...cv,
          personal: { ...cv.personal, photo: compressed },
          design: { ...cv.design, showPhoto: true },
        })
      }
      img.src = reader.result
    }
    reader.readAsDataURL(file)
    e.target.value = ''
  }

  // Block updaters
  const updateBlock = (blockId, updater) => {
    onChange({
      ...cv,
      blocks: blocks.map((b) => (b.id === blockId ? updater(b) : b)),
    })
  }

  const removeBlock = (blockId) => {
    onChange({
      ...cv,
      blocks: blocks.filter((b) => b.id !== blockId),
    })
  }

  const moveBlockInZone = (zone, localIdx, dir) => {
    const zoneBlocks = isModern
      ? blocks.filter((b) => (b.zone || 'main') === zone)
      : blocks
    const targetIdx = localIdx + dir
    if (targetIdx < 0 || targetIdx >= zoneBlocks.length) return

    const aId = zoneBlocks[localIdx].id
    const bId = zoneBlocks[targetIdx].id
    const next = [...blocks]
    const globalA = next.findIndex((b) => b.id === aId)
    const globalB = next.findIndex((b) => b.id === bId)
    ;[next[globalA], next[globalB]] = [next[globalB], next[globalA]]
    onChange({ ...cv, blocks: next })
  }

  const addItemToBlock = (blockId, afterIdx = null) => {
    updateBlock(blockId, (b) => {
      const def = getCatalogEntry(b.type)
      if (!def.createItem) return b
      const newItem = def.createItem()
      const items = [...(b.data.items || [])]
      if (afterIdx === null || afterIdx >= items.length - 1) {
        items.push(newItem)
      } else {
        items.splice(afterIdx + 1, 0, newItem)
      }
      return { ...b, data: { ...b.data, items } }
    })
  }

  const updateBlockItem = (blockId, itemId, field, value) => {
    updateBlock(blockId, (b) => ({
      ...b,
      data: {
        ...b.data,
        items: (b.data.items || []).map((it) =>
          it.id === itemId ? { ...it, [field]: value } : it,
        ),
      },
    }))
  }

  const removeBlockItem = (blockId, itemId) => {
    updateBlock(blockId, (b) => ({
      ...b,
      data: {
        ...b.data,
        items: (b.data.items || []).filter((it) => it.id !== itemId),
      },
    }))
  }

  const moveBlockItem = (blockId, idx, dir) => {
    updateBlock(blockId, (b) => {
      const items = [...(b.data.items || [])]
      const target = idx + dir
      if (target < 0 || target >= items.length) return b
      ;[items[idx], items[target]] = [items[target], items[idx]]
      return { ...b, data: { ...b.data, items } }
    })
  }

  // Drag & Drop handlers
  const handleDragOverSlot = (e, zone, index) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = dragPayload?.source === 'catalog' ? 'copy' : 'move'
    if (!dropTarget || dropTarget.zone !== zone || dropTarget.index !== index) {
      setDropTarget({ zone, index })
    }
  }

  const handleDropOnSlot = (e, zone, index) => {
    e.preventDefault()
    let payload = dragPayload
    if (!payload) {
      try {
        payload = JSON.parse(e.dataTransfer.getData('application/x-mycv-block'))
      } catch {
        payload = null
      }
    }
    setDropTarget(null)
    setDragPayload(null)
    if (payload) {
      onDropBlock(payload, zone, index)
    }
  }

  const renderDropZone = (zone, index, isEnd = false) => {
    if (previewMode) {
      return (
        <div
          key={`drop-${zone}-${index}`}
          className={`drop-slot ${isEnd ? 'is-end' : ''}`}
        />
      )
    }
    const active = dropTarget?.zone === zone && dropTarget?.index === index
    const dragging = !!dragPayload
    return (
      <div
        key={`drop-${zone}-${index}`}
        className={`drop-slot ${dragging ? 'is-dragging' : ''} ${active ? 'is-active' : ''} ${
          isEnd ? 'is-end' : ''
        }`}
        onDragOver={(e) => handleDragOverSlot(e, zone, index)}
        onDragLeave={() => {
          if (active) setDropTarget(null)
        }}
        onDrop={(e) => handleDropOnSlot(e, zone, index)}
      >
        {active && <span className="drop-hint no-print">Thả vào đây</span>}
      </div>
    )
  }

  const renderPhoto = (extraClass = '') => {
    if (!design.showPhoto) return null
    return (
      <div className={`cv-photo shape-${design.photoShape} ${extraClass}`}>
        {personal.photo ? (
          <img src={personal.photo} alt={personal.fullName} />
        ) : (
          <div className="cv-photo-placeholder">
            <User size={38} />
          </div>
        )}
        {!previewMode && (
          <div className="photo-overlay no-print">
            <button
              type="button"
              className="photo-ov-btn"
              onClick={() => photoInputRef.current?.click()}
              title="Tải hoặc đổi ảnh thẻ"
            >
              <Camera size={14} />
              <span>{personal.photo ? 'Đổi ảnh' : 'Tải ảnh'}</span>
            </button>
            {personal.photo && (
              <button
                type="button"
                className="photo-ov-del"
                onClick={() => updatePersonal({ photo: '' })}
                title="Xóa ảnh"
              >
                <X size={13} />
              </button>
            )}
          </div>
        )}
      </div>
    )
  }

  const renderItemMiniBar = (blockId, idx, total, itemId) => {
    if (previewMode) return null
    return (
      <div className="item-float-bar no-print">
        <button
          type="button"
          className="mini-ctrl"
          disabled={idx === 0}
          onClick={() => moveBlockItem(blockId, idx, -1)}
          title="Lên"
        >
          <ArrowUp size={11} />
        </button>
        <button
          type="button"
          className="mini-ctrl"
          disabled={idx === total - 1}
          onClick={() => moveBlockItem(blockId, idx, 1)}
          title="Xuống"
        >
          <ArrowDown size={11} />
        </button>
        <button
          type="button"
          className="mini-ctrl danger"
          onClick={() => removeBlockItem(blockId, itemId)}
          title="Xóa mục này"
        >
          <Trash2 size={11} />
        </button>
        <button
          type="button"
          className="mini-ctrl add"
          onClick={() => addItemToBlock(blockId, idx)}
          title="Thêm mục bên dưới"
        >
          <Plus size={11} />
        </button>
      </div>
    )
  }

  const renderBlockContent = (block, compact) => {
    const items = block.data?.items || []

    switch (block.kind) {
      case 'paragraph':
        return (
          <EditableText
            value={block.data?.text || ''}
            onChange={(val) =>
              updateBlock(block.id, (b) => ({ ...b, data: { ...b.data, text: val } }))
            }
            placeholder="Nhập nội dung tại đây..."
            className="cv-paragraph"
            multiline
            disabled={previewMode}
          />
        )

      case 'timeline':
        return (
          <div className="cv-entries">
            {items.map((item, idx) =>
              isHarvard ? (
                <div key={item.id} className="cv-item-wrap cv-harvard-entry">
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <div className="cv-harvard-row">
                    <EditableText
                      value={item.title}
                      onChange={(val) => updateBlockItem(block.id, item.id, 'title', val)}
                      placeholder="Tên trường / Công ty..."
                      className="cv-entry-title"
                      disabled={previewMode}
                    />
                    <EditableText
                      value={item.period}
                      onChange={(val) => updateBlockItem(block.id, item.id, 'period', val)}
                      placeholder="Sep 2023 - Present"
                      className="cv-harvard-date"
                      disabled={previewMode}
                    />
                  </div>
                  {(item.subtitle || (!previewMode && block.type !== 'education')) && (
                    <EditableText
                      value={item.subtitle}
                      onChange={(val) =>
                        updateBlockItem(block.id, item.id, 'subtitle', val)
                      }
                      placeholder="Vị trí / Vai trò..."
                      className={`cv-harvard-role ${
                        !item.subtitle ? 'optional-empty' : ''
                      }`}
                      disabled={previewMode}
                      hideEmptyInPrint
                    />
                  )}
                  <EditableText
                    value={item.description}
                    onChange={(val) =>
                      updateBlockItem(block.id, item.id, 'description', val)
                    }
                    placeholder="Nhấn Enter thoải mái để thêm dòng mô tả..."
                    className="cv-entry-desc"
                    multiline
                    disabled={previewMode}
                  />
                </div>
              ) : (
                <div
                  key={item.id}
                  className={`cv-item-wrap ${compact ? 'cv-entry-stacked' : 'cv-entry-row'}`}
                >
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <EditableText
                    value={item.period}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'period', val)}
                    placeholder="2023 - Present"
                    className="cv-period"
                    disabled={previewMode}
                  />
                  <div className="cv-entry-main">
                    <EditableText
                      value={item.title}
                      onChange={(val) => updateBlockItem(block.id, item.id, 'title', val)}
                      placeholder="Tên trường / Công ty..."
                      className="cv-entry-title"
                      disabled={previewMode}
                    />
                    {(item.subtitle || (!previewMode && block.type !== 'education')) && (
                      <EditableText
                        value={item.subtitle}
                        onChange={(val) =>
                          updateBlockItem(block.id, item.id, 'subtitle', val)
                        }
                        placeholder="Vị trí / Vai trò..."
                        className={`cv-entry-role ${
                          !item.subtitle ? 'optional-empty' : ''
                        }`}
                        disabled={previewMode}
                        hideEmptyInPrint
                      />
                    )}
                    <EditableText
                      value={item.description}
                      onChange={(val) =>
                        updateBlockItem(block.id, item.id, 'description', val)
                      }
                      placeholder="Nhấn Enter thoải mái để thêm dòng mô tả..."
                      className="cv-entry-desc"
                      multiline
                      disabled={previewMode}
                    />
                  </div>
                </div>
              ),
            )}
          </div>
        )

      case 'projects':
        return (
          <div className="cv-entries">
            {items.map((item, idx) =>
              isHarvard ? (
                <div key={item.id} className="cv-item-wrap cv-harvard-entry">
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <div className="cv-harvard-row">
                    <div className="cv-harvard-proj-left">
                      <EditableText
                        as="span"
                        value={item.title}
                        onChange={(val) =>
                          updateBlockItem(block.id, item.id, 'title', val)
                        }
                        placeholder="Tên dự án..."
                        className="cv-entry-title"
                        disabled={previewMode}
                      />
                      {(item.link || !previewMode) && (
                        <>
                          <span className={!item.link ? 'hide-empty-print' : ''}>
                            {' | '}
                          </span>
                          <EditableText
                            as="span"
                            value={item.link}
                            onChange={(val) =>
                              updateBlockItem(block.id, item.id, 'link', val)
                            }
                            placeholder="Link demo"
                            className={`cv-inline-link ${
                              !item.link ? 'optional-empty' : ''
                            }`}
                            disabled={previewMode}
                            hideEmptyInPrint
                          />
                        </>
                      )}
                    </div>
                    <EditableText
                      value={item.period}
                      onChange={(val) =>
                        updateBlockItem(block.id, item.id, 'period', val)
                      }
                      placeholder="Sep 2025 - Present"
                      className="cv-harvard-date"
                      disabled={previewMode}
                    />
                  </div>
                  <div className="cv-harvard-subrow">
                    <EditableText
                      as="span"
                      value={item.role}
                      onChange={(val) =>
                        updateBlockItem(block.id, item.id, 'role', val)
                      }
                      placeholder="Vai trò"
                      className="cv-harvard-role"
                      disabled={previewMode}
                      hideEmptyInPrint
                    />
                    {item.techStack && (
                      <span className="cv-harvard-tech">
                        {' — '}
                        <EditableText
                          as="span"
                          value={item.techStack}
                          onChange={(val) =>
                            updateBlockItem(block.id, item.id, 'techStack', val)
                          }
                          placeholder="Tech stack..."
                          disabled={previewMode}
                        />
                      </span>
                    )}
                  </div>
                  <EditableText
                    value={item.description}
                    onChange={(val) =>
                      updateBlockItem(block.id, item.id, 'description', val)
                    }
                    placeholder="• Mô tả dự án..."
                    className="cv-entry-desc"
                    multiline
                    disabled={previewMode}
                  />
                </div>
              ) : (
                <div
                  key={item.id}
                  className={`cv-item-wrap ${compact ? 'cv-entry-stacked' : 'cv-entry-row'}`}
                >
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <EditableText
                    value={item.period}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'period', val)}
                    placeholder="Sep 2025 - Present"
                    className="cv-period"
                    disabled={previewMode}
                  />
                  <div className="cv-entry-main">
                    <div className="cv-entry-title-row">
                      <EditableText
                        value={item.title}
                        onChange={(val) => updateBlockItem(block.id, item.id, 'title', val)}
                        placeholder="Tên dự án..."
                        className="cv-entry-title"
                        disabled={previewMode}
                      />
                      <EditableText
                        value={item.link}
                        onChange={(val) => updateBlockItem(block.id, item.id, 'link', val)}
                        placeholder="Link demo (tùy chọn)"
                        className={`cv-inline-link ${!item.link ? 'optional-empty' : ''}`}
                        disabled={previewMode}
                        hideEmptyInPrint
                      />
                    </div>
                    <EditableText
                      value={item.role}
                      onChange={(val) => updateBlockItem(block.id, item.id, 'role', val)}
                      placeholder="Vai trò (Web Developer...)"
                      className="cv-entry-role"
                      disabled={previewMode}
                      hideEmptyInPrint
                    />
                    <div className={`cv-tech-line ${!item.techStack ? 'hide-empty-print' : ''}`}>
                      <strong>Tech stack: </strong>
                      <EditableText
                        as="span"
                        value={item.techStack}
                        onChange={(val) =>
                          updateBlockItem(block.id, item.id, 'techStack', val)
                        }
                        placeholder="Next.js, React, Node.js..."
                        disabled={previewMode}
                      />
                    </div>
                    <EditableText
                      value={item.description}
                      onChange={(val) =>
                        updateBlockItem(block.id, item.id, 'description', val)
                      }
                      placeholder="• Mô tả dự án (nhấn Enter thêm dòng)..."
                      className="cv-entry-desc"
                      multiline
                      disabled={previewMode}
                    />
                  </div>
                </div>
              ),
            )}
          </div>
        )

      case 'datedList':
        return (
          <div className="cv-simple-list">
            {items.map((item, idx) =>
              isHarvard ? (
                <div key={item.id} className="cv-item-wrap cv-harvard-row">
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <EditableText
                    value={item.text}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'text', val)}
                    placeholder="Tên chứng chỉ / Giải thưởng..."
                    className="cv-simple-text"
                    disabled={previewMode}
                  />
                  <EditableText
                    value={item.date}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'date', val)}
                    placeholder="Jul 2026"
                    className="cv-harvard-date"
                    disabled={previewMode}
                  />
                </div>
              ) : (
                <div
                  key={item.id}
                  className={`cv-item-wrap ${compact ? 'cv-simple-stacked' : 'cv-simple-row'}`}
                >
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <EditableText
                    value={item.date}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'date', val)}
                    placeholder="Jul 2026"
                    className="cv-period"
                    disabled={previewMode}
                  />
                  <EditableText
                    value={item.text}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'text', val)}
                    placeholder="Tên chứng chỉ / Giải thưởng..."
                    className="cv-simple-text"
                    disabled={previewMode}
                  />
                </div>
              ),
            )}
          </div>
        )

      case 'keyValue':
        return (
          <div className="cv-skills-list">
            {items.map((item, idx) =>
              isHarvard ? (
                <div key={item.id} className="cv-item-wrap cv-harvard-skill-line">
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <EditableText
                    as="span"
                    value={item.label}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'label', val)}
                    placeholder="Nhóm kỹ năng"
                    className="cv-skill-cat"
                    disabled={previewMode}
                  />
                  <span className="cv-contact-colon">: </span>
                  <EditableText
                    as="span"
                    value={item.value}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'value', val)}
                    placeholder="JavaScript, ReactJS..."
                    className="cv-skill-items"
                    disabled={previewMode}
                  />
                </div>
              ) : (
                <div
                  key={item.id}
                  className={`cv-item-wrap ${compact ? 'cv-skill-stacked' : 'cv-skill-row'}`}
                >
                  {renderItemMiniBar(block.id, idx, items.length, item.id)}
                  <EditableText
                    value={item.label}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'label', val)}
                    placeholder="Nhóm kỹ năng"
                    className="cv-skill-cat"
                    disabled={previewMode}
                  />
                  <EditableText
                    value={item.value}
                    onChange={(val) => updateBlockItem(block.id, item.id, 'value', val)}
                    placeholder="JavaScript, ReactJS..."
                    className="cv-skill-items"
                    disabled={previewMode}
                  />
                </div>
              ),
            )}
          </div>
        )

      default:
        return null
    }
  }

  const renderZoneBlocks = (zone, compact = false) => {
    const zoneBlocks = isModern
      ? blocks.filter((b) => (b.zone || 'main') === zone)
      : blocks

    return (
      <div className="cv-zone">
        {renderDropZone(zone, 0)}
        {zoneBlocks.map((block, idx) => {
          const def = getCatalogEntry(block.type)
          const hasListItems = !!def.createItem
          const isBeingDragged =
            dragPayload?.source === 'canvas' && dragPayload?.blockId === block.id
          const isHighlighted = highlightedBlockId === block.id

          return (
            <React.Fragment key={block.id}>
              <section
                id={`cv-block-${block.id}`}
                className={`cv-section ${!previewMode ? 'is-editable-block' : ''} ${
                  isBeingDragged ? 'is-dragging-source' : ''
                } ${isHighlighted ? 'is-highlighted' : ''}`}
              >
                {!previewMode && (
                  <>
                    <div className="block-toolbar-left no-print">
                      <button
                        type="button"
                        className="blk-btn drag-handle"
                        draggable
                        onDragStart={(e) => {
                          const payload = { source: 'canvas', blockId: block.id }
                          setDragPayload(payload)
                          e.dataTransfer.setData(
                            'application/x-mycv-block',
                            JSON.stringify(payload),
                          )
                          e.dataTransfer.effectAllowed = 'move'
                        }}
                        onDragEnd={() => {
                          setDragPayload(null)
                          setDropTarget(null)
                        }}
                        title="Giữ và kéo để đổi vị trí mục này"
                      >
                        <Move size={13} />
                      </button>
                      <button
                        type="button"
                        className="blk-btn"
                        disabled={idx === 0}
                        onClick={() => moveBlockInZone(zone, idx, -1)}
                        title="Đưa mục lên trên"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        type="button"
                        className="blk-btn"
                        disabled={idx === zoneBlocks.length - 1}
                        onClick={() => moveBlockInZone(zone, idx, 1)}
                        title="Đưa mục xuống dưới"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        type="button"
                        className="blk-btn blk-delete"
                        onClick={() => removeBlock(block.id)}
                        title="Xóa mục khỏi CV (có thể kéo lại từ Thêm mục)"
                      >
                        Xóa
                      </button>
                    </div>

                    {hasListItems && (
                      <button
                        type="button"
                        className="block-add-btn no-print"
                        onClick={() => addItemToBlock(block.id)}
                      >
                        <Plus size={13} /> Thêm
                      </button>
                    )}
                  </>
                )}

                <h2 className="cv-section-heading">
                  <EditableText
                    as="span"
                    value={block.title}
                    onChange={(val) =>
                      updateBlock(block.id, (b) => ({ ...b, title: val }))
                    }
                    placeholder="TIÊU ĐỀ MỤC"
                    disabled={previewMode}
                  />
                </h2>

                <div className="cv-section-body">
                  {renderBlockContent(block, compact)}
                </div>
              </section>

              {renderDropZone(zone, idx + 1, idx === zoneBlocks.length - 1)}
            </React.Fragment>
          )
        })}

        {zoneBlocks.length === 0 && !previewMode && (
          <div
            className="empty-zone-drop no-print"
            onDragOver={(e) => handleDragOverSlot(e, zone, 0)}
            onDrop={(e) => handleDropOnSlot(e, zone, 0)}
          >
            Kéo mục từ thanh bên trái thả vào đây
          </div>
        )}
      </div>
    )
  }

  const renderContactRow = (c, idx, variant = 'classic') => {
    const isEmptyVal = !c.value || !c.value.trim()
    return (
      <div
        key={c.id}
        className={`cv-contact-line cv-item-wrap ${
          isEmptyVal ? 'hide-empty-print' : ''
        } ${variant === 'sidebar' ? 'cv-sidebar-contact-item' : ''}`}
      >
        {!previewMode && (
          <div className="item-float-bar contact-bar no-print">
            <button
              type="button"
              className="mini-ctrl"
              disabled={idx === 0}
              onClick={() => moveContact(idx, -1)}
              title="Lên"
            >
              <ArrowUp size={10} />
            </button>
            <button
              type="button"
              className="mini-ctrl"
              disabled={idx === personal.contacts.length - 1}
              onClick={() => moveContact(idx, 1)}
              title="Xuống"
            >
              <ArrowDown size={10} />
            </button>
            <button
              type="button"
              className="mini-ctrl danger"
              onClick={() => removeContact(c.id)}
              title="Xóa dòng"
            >
              <Trash2 size={10} />
            </button>
            <button
              type="button"
              className="mini-ctrl add"
              onClick={() => addContactAfter(idx)}
              title="Thêm dòng thông tin"
            >
              <Plus size={10} />
            </button>
          </div>
        )}
        <EditableText
          as="span"
          value={c.label}
          onChange={(val) => updateContact(c.id, 'label', val)}
          placeholder="Label"
          className="cv-contact-label"
          disabled={previewMode}
        />
        <span className="cv-contact-colon">: </span>
        <EditableText
          as="span"
          value={c.value}
          onChange={(val) => updateContact(c.id, 'value', val)}
          placeholder={`Nhập ${c.label}...`}
          className="cv-contact-val"
          disabled={previewMode}
        />
      </div>
    )
  }

  return (
    <div className="preview-stage">
      <input
        ref={photoInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handlePhotoSelect}
      />

      <div
        className="sheet-zoom-wrapper"
        style={{
          transform: `scale(${zoom})`,
          transformOrigin: 'top center',
        }}
      >
        <div
          id="cv-sheet"
          className={`cv-sheet tpl-${design.template} ${
            previewMode ? 'is-preview-mode' : 'is-edit-mode'
          }`}
          style={sheetVars}
        >
          <div ref={contentRef} className="cv-inner">
            {design.template === 'classic' && (
              <>
                <header className="cv-header-classic">
                  {renderPhoto('classic-photo')}
                  <div className="cv-header-info">
                    <EditableText
                      as="h1"
                      value={personal.fullName}
                      onChange={(val) => updatePersonal({ fullName: val })}
                      placeholder="Họ và tên"
                      className="cv-name"
                      disabled={previewMode}
                    />
                    <EditableText
                      value={personal.jobTitle}
                      onChange={(val) => updatePersonal({ jobTitle: val })}
                      placeholder="Vị trí ứng tuyển"
                      className="cv-job-title"
                      disabled={previewMode}
                    />
                    <div className="cv-contact-grid">
                      {personal.contacts.map((c, idx) =>
                        renderContactRow(c, idx, 'classic'),
                      )}
                    </div>
                  </div>
                </header>
                {renderZoneBlocks('main', false)}
              </>
            )}

            {design.template === 'harvard' && (
              <>
                <header className="cv-header-harvard">
                  <EditableText
                    as="h1"
                    value={personal.fullName}
                    onChange={(val) => updatePersonal({ fullName: val })}
                    placeholder="Họ và tên"
                    className="cv-name cv-harvard-name"
                    disabled={previewMode}
                  />
                  {personal.jobTitle && (
                    <EditableText
                      value={personal.jobTitle}
                      onChange={(val) => updatePersonal({ jobTitle: val })}
                      placeholder="Vị trí ứng tuyển"
                      className="cv-harvard-job"
                      disabled={previewMode}
                    />
                  )}
                  <div className="cv-harvard-contacts">
                    {personal.contacts.map((c, idx) => {
                      const isEmptyVal = !c.value || !c.value.trim()
                      return (
                        <React.Fragment key={c.id}>
                          {idx > 0 && (
                            <span
                              className={`cv-harvard-dot ${
                                isEmptyVal ? 'hide-empty-print' : ''
                              }`}
                            >
                              •
                            </span>
                          )}
                          <span
                            className={`cv-harvard-contact-item ${
                              isEmptyVal ? 'hide-empty-print' : ''
                            }`}
                          >
                            <EditableText
                              as="span"
                              value={c.value}
                              onChange={(val) => updateContact(c.id, 'value', val)}
                              placeholder={c.label}
                              disabled={previewMode}
                            />
                          </span>
                        </React.Fragment>
                      )
                    })}
                  </div>
                </header>
                {renderZoneBlocks('main', false)}
              </>
            )}

            {design.template === 'minimal' && (
              <>
                <header className="cv-header-minimal">
                  <div className="cv-minimal-top">
                    <div className="flex-1">
                      <EditableText
                        as="h1"
                        value={personal.fullName}
                        onChange={(val) => updatePersonal({ fullName: val })}
                        placeholder="Họ và tên"
                        className="cv-name"
                        disabled={previewMode}
                      />
                      <EditableText
                        value={personal.jobTitle}
                        onChange={(val) => updatePersonal({ jobTitle: val })}
                        placeholder="Vị trí ứng tuyển"
                        className="cv-job-title"
                        disabled={previewMode}
                      />
                    </div>
                    {renderPhoto('minimal-photo')}
                  </div>
                  <div className="cv-contact-grid minimal-contacts">
                    {personal.contacts.map((c, idx) =>
                      renderContactRow(c, idx, 'classic'),
                    )}
                  </div>
                </header>
                {renderZoneBlocks('main', false)}
              </>
            )}

            {design.template === 'modern' && (
              <div className="cv-modern-layout">
                <aside className="cv-modern-sidebar">
                  {renderPhoto('modern-photo')}
                  <div className="cv-modern-identity">
                    <EditableText
                      as="h1"
                      value={personal.fullName}
                      onChange={(val) => updatePersonal({ fullName: val })}
                      placeholder="Họ và tên"
                      className="cv-name"
                      disabled={previewMode}
                    />
                    <EditableText
                      value={personal.jobTitle}
                      onChange={(val) => updatePersonal({ jobTitle: val })}
                      placeholder="Vị trí ứng tuyển"
                      className="cv-job-title"
                      disabled={previewMode}
                    />
                  </div>

                  <div className="cv-sidebar-contact-block">
                    <h2 className="cv-section-heading">CONTACT</h2>
                    <div className="cv-sidebar-contacts">
                      {personal.contacts.map((c, idx) =>
                        renderContactRow(c, idx, 'sidebar'),
                      )}
                    </div>
                  </div>

                  {renderZoneBlocks('sidebar', true)}
                </aside>

                <main className="cv-modern-main">
                  {renderZoneBlocks('main', false)}
                </main>
              </div>
            )}
          </div>

          {/* 1-page A4 guide line (screen only) */}
          <div ref={guideRef} className="page-break-guide no-print">
            <span>Hết trang 1 (A4)</span>
          </div>
        </div>
      </div>
    </div>
  )
}
