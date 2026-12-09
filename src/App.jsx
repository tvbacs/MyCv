import React, { useState, useEffect, useCallback, useRef } from 'react'
import {
  Printer,
  Download,
  Upload,
  RotateCcw,
  FilePlus2,
  ZoomIn,
  ZoomOut,
  CheckCircle2,
  AlertTriangle,
  Undo2,
  Redo2,
  Eye,
  Pencil,
} from 'lucide-react'
import SideDrawer from './components/SideDrawer'
import CVCanvas from './components/CVCanvas'
import { DEFAULT_CV, EMPTY_CV } from './data/defaultCV'
import { createBlockInstance } from './data/blockRegistry'

const STORAGE_KEY = 'mycv_wysiwyg_v1'
const UI_STORAGE_KEY = 'mycv_ui_v1'

function loadInitialCV() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_CV
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed.blocks) || !parsed.personal) return DEFAULT_CV
    return {
      ...DEFAULT_CV,
      ...parsed,
      personal: { ...DEFAULT_CV.personal, ...parsed.personal },
      design: { ...DEFAULT_CV.design, ...(parsed.design || {}) },
    }
  } catch {
    return DEFAULT_CV
  }
}

function loadUIState() {
  try {
    const raw = localStorage.getItem(UI_STORAGE_KEY)
    if (!raw) return { zoom: 0.92, activeTool: 'sections' }
    const parsed = JSON.parse(raw)
    return {
      zoom: typeof parsed.zoom === 'number' ? parsed.zoom : 0.92,
      activeTool:
        parsed.activeTool === undefined ? 'sections' : parsed.activeTool,
    }
  } catch {
    return { zoom: 0.92, activeTool: 'sections' }
  }
}

function saveCVToStorage(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
    return true
  } catch {
    return false
  }
}

function slugifyName(name) {
  return (name || 'My-CV')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function App() {
  const initialUI = loadUIState()
  const [cv, setCv] = useState(loadInitialCV)
  const [past, setPast] = useState([])
  const [future, setFuture] = useState([])
  const [activeTool, setActiveTool] = useState(initialUI.activeTool)
  const [previewMode, setPreviewMode] = useState(false)
  const [zoom, setZoom] = useState(initialUI.zoom)
  const [savedAt, setSavedAt] = useState('')
  const [toast, setToast] = useState('')
  const [dragPayload, setDragPayload] = useState(null)
  const [highlightedBlockId, setHighlightedBlockId] = useState(null)
  const [pageStatus, setPageStatus] = useState({
    totalHeight: 1000,
    overflowPx: 0,
    fitsOnePage: true,
    fillPercent: 95,
  })
  const importInputRef = useRef(null)
  const latestCvRef = useRef(cv)
  latestCvRef.current = cv

  const showToast = useCallback((msg) => {
    setToast(msg)
    setTimeout(() => setToast(''), 2400)
  }, [])

  // Push history + persist immediately so accidental reload never loses edits
  const commitCV = useCallback(
    (nextOrUpdater) => {
      setCv((prev) => {
        const next =
          typeof nextOrUpdater === 'function' ? nextOrUpdater(prev) : nextOrUpdater
        if (next === prev) return prev
        setPast((p) => [...p.slice(-29), prev])
        setFuture([])
        const ok = saveCVToStorage(next)
        if (!ok) {
          showToast('Bộ nhớ trình duyệt đầy, hãy dùng ảnh nhỏ hơn hoặc Lưu JSON!')
        }
        return next
      })
    },
    [showToast],
  )

  const handleUndo = useCallback(() => {
    setPast((p) => {
      if (!p.length) return p
      const previous = p[p.length - 1]
      setFuture((f) => [cv, ...f.slice(0, 29)])
      setCv(previous)
      saveCVToStorage(previous)
      return p.slice(0, -1)
    })
  }, [cv])

  const handleRedo = useCallback(() => {
    setFuture((f) => {
      if (!f.length) return f
      const next = f[0]
      setPast((p) => [...p.slice(-29), cv])
      setCv(next)
      saveCVToStorage(next)
      return f.slice(1)
    })
  }, [cv])

  // Keep timestamp updated + safety flush on page hide / reload
  useEffect(() => {
    const ok = saveCVToStorage(cv)
    if (ok) {
      const now = new Date()
      setSavedAt(
        `${String(now.getHours()).padStart(2, '0')}:${String(
          now.getMinutes(),
        ).padStart(2, '0')}`,
      )
    }
  }, [cv])

  useEffect(() => {
    try {
      localStorage.setItem(
        UI_STORAGE_KEY,
        JSON.stringify({ zoom, activeTool }),
      )
    } catch {
      // ignore
    }
  }, [zoom, activeTool])

  useEffect(() => {
    const flush = () => saveCVToStorage(latestCvRef.current)
    window.addEventListener('beforeunload', flush)
    document.addEventListener('visibilitychange', flush)
    return () => {
      window.removeEventListener('beforeunload', flush)
      document.removeEventListener('visibilitychange', flush)
    }
  }, [])

  // Focus & scroll to a block on CV
  const handleFocusBlock = useCallback((blockId) => {
    setHighlightedBlockId(blockId)
    const el = document.getElementById(`cv-block-${blockId}`)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' })
    }
    setTimeout(() => setHighlightedBlockId(null), 1600)
  }, [])

  // Drop block handler (either new block from catalog OR moving existing block)
  const handleDropBlock = useCallback(
    (payload, targetZone, targetLocalIdx) => {
      commitCV((prev) => {
        const isModern = prev.design.template === 'modern'
        let nextBlocks = [...prev.blocks]
        let insertedBlock = null

        if (payload.source === 'catalog') {
          insertedBlock = createBlockInstance(
            payload.type,
            prev.design.lang || 'en',
            isModern ? targetZone : undefined,
          )
        } else if (payload.source === 'canvas') {
          const existingIdx = nextBlocks.findIndex((b) => b.id === payload.blockId)
          if (existingIdx === -1) return prev
          const [moved] = nextBlocks.splice(existingIdx, 1)
          insertedBlock = isModern ? { ...moved, zone: targetZone } : moved
        }

        if (!insertedBlock) return prev

        if (!isModern) {
          const clamped = Math.max(0, Math.min(targetLocalIdx, nextBlocks.length))
          nextBlocks.splice(clamped, 0, insertedBlock)
        } else {
          // Insert at targetLocalIdx within targetZone while keeping relative order of other zone
          const zoneItems = nextBlocks.filter(
            (b) => (b.zone || 'main') === targetZone,
          )
          if (targetLocalIdx >= zoneItems.length) {
            nextBlocks.push(insertedBlock)
          } else {
            const anchorId = zoneItems[targetLocalIdx].id
            const anchorGlobalIdx = nextBlocks.findIndex((b) => b.id === anchorId)
            nextBlocks.splice(anchorGlobalIdx, 0, insertedBlock)
          }
        }

        setTimeout(() => handleFocusBlock(insertedBlock.id), 60)
        return { ...prev, blocks: nextBlocks }
      })
    },
    [commitCV, handleFocusBlock],
  )

  // Click on an unused catalog card to append quickly
  const handleAddBlockClick = useCallback(
    (type) => {
      const zone =
        cv.design.template === 'modern'
          ? createBlockInstance(type, cv.design.lang).zone
          : 'main'
      handleDropBlock({ source: 'catalog', type }, zone, 999)
      showToast('Đã thêm mục vào CV!')
    },
    [cv.design.lang, cv.design.template, handleDropBlock, showToast],
  )

  const handleAutoFit = useCallback(() => {
    commitCV((prev) => {
      const d = { ...prev.design }
      const ratio = pageStatus.overflowPx > 100 ? 2 : 1
      d.sectionGap = Math.max(6, d.sectionGap - 2 * ratio)
      d.pagePadding = Math.max(8, d.pagePadding - 2 * ratio)
      d.lineHeight = Number(Math.max(1.2, d.lineHeight - 0.05 * ratio).toFixed(2))
      d.fontSize = Number(Math.max(8.6, d.fontSize - 0.35 * ratio).toFixed(1))
      return { ...prev, design: d }
    })
    showToast('Đã căn chỉnh khoảng cách vừa 1 trang A4!')
  }, [commitCV, pageStatus.overflowPx, showToast])

  const handlePrintPDF = () => {
    const prevTitle = document.title
    document.title = slugifyName(cv.cvTitle || cv.personal.fullName)
    window.print()
    setTimeout(() => {
      document.title = prevTitle
    }, 500)
  }

  const handleExportJSON = () => {
    const blob = new Blob([JSON.stringify(cv, null, 2)], {
      type: 'application/json',
    })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${slugifyName(cv.cvTitle || cv.personal.fullName)}.json`
    a.click()
    URL.revokeObjectURL(url)
    showToast('Đã xuất file sao lưu JSON!')
  }

  const handleImportJSON = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = () => {
      try {
        const parsed = JSON.parse(reader.result)
        if (!Array.isArray(parsed.blocks)) throw new Error('invalid')
        commitCV({
          ...DEFAULT_CV,
          ...parsed,
          personal: { ...DEFAULT_CV.personal, ...(parsed.personal || {}) },
          design: { ...DEFAULT_CV.design, ...(parsed.design || {}) },
        })
        showToast('Đã mở dữ liệu CV thành công!')
      } catch {
        showToast('File JSON không đúng định dạng MyCv!')
      }
    }
    reader.readAsText(file)
    e.target.value = ''
  }

  const handleResetDefault = () => {
    if (window.confirm('Khôi phục lại bản CV mẫu mặc định?')) {
      commitCV(DEFAULT_CV)
      showToast('Đã khôi phục mẫu CV mặc định!')
    }
  }

  const handleNewBlank = () => {
    if (window.confirm('Tạo CV trắng mới?')) {
      commitCV(EMPTY_CV)
      showToast('Đã tạo CV mới!')
    }
  }

  return (
    <div className="app-shell">
      {/* Top Navbar */}
      <header className="topbar no-print">
        <div className="topbar-left">
          <span className="brand-name">MyCv</span>
          <span className="topbar-sep" />
          <input
            className="cv-title-input"
            value={cv.cvTitle || ''}
            onChange={(e) => commitCV({ ...cv, cvTitle: e.target.value })}
            placeholder="Đặt tên CV..."
            title="Tên file khi xuất PDF"
          />

          <div className={`page-pill ${pageStatus.fitsOnePage ? 'ok' : 'warn'}`}>
            {pageStatus.fitsOnePage ? (
              <>
                <CheckCircle2 size={14} />
                <span>Vừa 1 trang A4 ({pageStatus.fillPercent}%)</span>
              </>
            ) : (
              <>
                <AlertTriangle size={14} />
                <span>Tràn trang 2 (+{pageStatus.overflowPx}px)</span>
                <button
                  type="button"
                  className="pill-action"
                  onClick={handleAutoFit}
                >
                  Căn 1 trang
                </button>
              </>
            )}
          </div>
        </div>

        <div className="topbar-right">
          {savedAt && <span className="saved-badge hide-lg">Đã lưu {savedAt}</span>}

          <div className="undo-group">
            <button
              type="button"
              className="icon-nav-btn"
              disabled={!past.length}
              onClick={handleUndo}
              title="Hoàn tác"
            >
              <Undo2 size={15} />
            </button>
            <button
              type="button"
              className="icon-nav-btn"
              disabled={!future.length}
              onClick={handleRedo}
              title="Làm lại"
            >
              <Redo2 size={15} />
            </button>
          </div>

          <button
            type="button"
            className={`nav-btn ${previewMode ? 'is-active' : ''}`}
            onClick={() => setPreviewMode((v) => !v)}
          >
            {previewMode ? <Pencil size={15} /> : <Eye size={15} />}
            <span>{previewMode ? 'Tiếp tục sửa' : 'Xem trước'}</span>
          </button>

          <button
            type="button"
            className="nav-btn"
            onClick={handleExportJSON}
            title="Lưu sao lưu JSON"
          >
            <Download size={15} />
            <span className="hide-md">Lưu JSON</span>
          </button>

          <button
            type="button"
            className="nav-btn"
            onClick={() => importInputRef.current?.click()}
            title="Mở file JSON"
          >
            <Upload size={15} />
            <span className="hide-md">Mở JSON</span>
          </button>
          <input
            ref={importInputRef}
            type="file"
            accept=".json,application/json"
            hidden
            onChange={handleImportJSON}
          />

          <button
            type="button"
            className="icon-nav-btn"
            onClick={handleNewBlank}
            title="Tạo CV trắng mới"
          >
            <FilePlus2 size={15} />
          </button>

          <button
            type="button"
            className="icon-nav-btn"
            onClick={handleResetDefault}
            title="Khôi phục bản CV mẫu mặc định"
          >
            <RotateCcw size={15} />
          </button>

          <button
            type="button"
            className="btn-primary"
            onClick={handlePrintPDF}
          >
            <Printer size={15} />
            <span>Xuất PDF</span>
          </button>
        </div>
      </header>

      {/* Main Canvas Workspace */}
      <main className="workspace">
        {!previewMode && (
          <SideDrawer
            cv={cv}
            activeTool={activeTool}
            setActiveTool={setActiveTool}
            onChange={commitCV}
            onAddBlockClick={handleAddBlockClick}
            onFocusBlock={handleFocusBlock}
            onAutoFit={handleAutoFit}
            pageStatus={pageStatus}
            setDragPayload={setDragPayload}
          />
        )}

        <section className="preview-pane">
          <CVCanvas
            cv={cv}
            zoom={zoom}
            previewMode={previewMode}
            highlightedBlockId={highlightedBlockId}
            onChange={commitCV}
            onDropBlock={handleDropBlock}
            onMeasure={setPageStatus}
            dragPayload={dragPayload}
            setDragPayload={setDragPayload}
          />
        </section>

        {/* Bottom-right floating Zoom control (like TopCV) */}
        <div className="floating-zoom no-print">
          <button
            type="button"
            className="zoom-btn"
            onClick={() => setZoom((z) => Math.max(0.55, Number((z - 0.1).toFixed(2))))}
            title="Thu nhỏ"
          >
            <ZoomOut size={15} />
          </button>
          <button
            type="button"
            className="zoom-val"
            onClick={() => setZoom(0.92)}
            title="Đặt lại tỉ lệ"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            className="zoom-btn"
            onClick={() => setZoom((z) => Math.min(1.3, Number((z + 0.1).toFixed(2))))}
            title="Phóng to"
          >
            <ZoomIn size={15} />
          </button>
        </div>
      </main>

      {toast && <div className="toast no-print">{toast}</div>}
    </div>
  )
}
