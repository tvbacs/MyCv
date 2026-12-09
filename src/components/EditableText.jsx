import React, { useRef, useEffect } from 'react'

export default function EditableText({
  value = '',
  onChange,
  placeholder = '',
  className = '',
  as: Tag = 'div',
  multiline = false,
  disabled = false,
  hideEmptyInPrint = false,
}) {
  const elRef = useRef(null)
  const isFocusedRef = useRef(false)

  useEffect(() => {
    const el = elRef.current
    if (!el || isFocusedRef.current) return
    const current = el.innerText.replace(/\r\n/g, '\n')
    const next = value || ''
    if (current !== next) {
      el.innerText = next
    }
  }, [value])

  const handleInput = (e) => {
    const raw = e.currentTarget.innerText.replace(/\r\n/g, '\n')
    const cleaned = raw === '\n' ? '' : raw
    if (onChange) onChange(cleaned)
  }

  const handleKeyDown = (e) => {
    if (!multiline && e.key === 'Enter') {
      e.preventDefault()
      e.currentTarget.blur()
    }
  }

  const handlePaste = (e) => {
    e.preventDefault()
    const text = e.clipboardData.getData('text/plain')
    const normalized = multiline ? text : text.replace(/[\r\n]+/g, ' ')
    document.execCommand('insertText', false, normalized)
  }

  const isEmpty = !value || !value.trim()

  return (
    <Tag
      ref={elRef}
      contentEditable={!disabled}
      suppressContentEditableWarning
      spellCheck={false}
      data-placeholder={placeholder}
      className={`editable-field ${multiline ? 'is-multiline' : 'is-singleline'} ${
        isEmpty ? 'is-empty' : ''
      } ${hideEmptyInPrint && isEmpty ? 'hide-empty-print' : ''} ${className}`}
      onFocus={() => {
        isFocusedRef.current = true
      }}
      onBlur={(e) => {
        isFocusedRef.current = false
        const raw = e.currentTarget.innerText.replace(/\r\n/g, '\n')
        const cleaned = raw === '\n' ? '' : raw
        if (cleaned !== (value || '') && onChange) {
          onChange(cleaned)
        }
      }}
      onInput={handleInput}
      onKeyDown={handleKeyDown}
      onPaste={handlePaste}
    />
  )
}
