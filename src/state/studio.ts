// Application state for the generator: content per type, design, export options.
import { useCallback, useEffect, useMemo, useReducer } from 'react'
import { createDefaultContent, DEFAULT_DESIGN } from '../lib/defaults'
import { buildPayload } from '../lib/payloads'
import type { ContentMap, ContentState, DesignConfig, ExportOptions, PayloadResult, QrType } from '../lib/types'

export interface StudioState {
  type: QrType
  content: ContentState
  design: DesignConfig
  exportOptions: ExportOptions
  rememberDesign: boolean
}

type Action =
  | { kind: 'setType'; type: QrType }
  | { kind: 'setContent'; type: QrType; patch: Partial<ContentMap[QrType]> }
  | { kind: 'setDesign'; update: (d: DesignConfig) => DesignConfig }
  | { kind: 'setExport'; patch: Partial<ExportOptions> }
  | { kind: 'setRemember'; value: boolean }

const STORAGE_KEY = 'qr-studio:design:v1'

function reducer(state: StudioState, action: Action): StudioState {
  switch (action.kind) {
    case 'setType':
      return { ...state, type: action.type }
    case 'setContent':
      return {
        ...state,
        content: { ...state.content, [action.type]: { ...state.content[action.type], ...action.patch } },
      }
    case 'setDesign':
      return { ...state, design: action.update(state.design) }
    case 'setExport':
      return { ...state, exportOptions: { ...state.exportOptions, ...action.patch } }
    case 'setRemember':
      return { ...state, rememberDesign: action.value }
  }
}

function safeStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

/** Loads a design saved on this device, if the user opted in. Logos are never stored. */
function loadInitial(): StudioState {
  const base: StudioState = {
    type: 'url',
    content: createDefaultContent(),
    design: DEFAULT_DESIGN,
    exportOptions: { format: 'png', scale: 1, includeFrame: true },
    rememberDesign: false,
  }
  try {
    const raw = safeStorage()?.getItem(STORAGE_KEY)
    if (!raw) return base
    const saved = JSON.parse(raw) as Partial<DesignConfig>
    return {
      ...base,
      rememberDesign: true,
      design: {
        ...DEFAULT_DESIGN,
        ...saved,
        colors: { ...DEFAULT_DESIGN.colors, ...saved.colors },
        frame: { ...DEFAULT_DESIGN.frame, ...saved.frame },
        logo: DEFAULT_DESIGN.logo,
      },
    }
  } catch {
    return base
  }
}

export function useStudio() {
  const [state, dispatch] = useReducer(reducer, undefined, loadInitial)

  // Optional local persistence of design preferences (never content or logos).
  useEffect(() => {
    const storage = safeStorage()
    if (!storage) return
    try {
      if (state.rememberDesign) {
        const { logo: _logo, ...rest } = state.design
        void _logo
        storage.setItem(STORAGE_KEY, JSON.stringify(rest))
      } else {
        storage.removeItem(STORAGE_KEY)
      }
    } catch {
      /* storage unavailable or full: ignore */
    }
  }, [state.design, state.rememberDesign])

  const setType = useCallback((type: QrType) => dispatch({ kind: 'setType', type }), [])
  const setContent = useCallback(
    <K extends QrType>(type: K, patch: Partial<ContentMap[K]>) => dispatch({ kind: 'setContent', type, patch }),
    [],
  )
  const updateDesign = useCallback((update: (d: DesignConfig) => DesignConfig) => dispatch({ kind: 'setDesign', update }), [])
  const setExport = useCallback((patch: Partial<ExportOptions>) => dispatch({ kind: 'setExport', patch }), [])
  const setRemember = useCallback((value: boolean) => dispatch({ kind: 'setRemember', value }), [])

  const payload: PayloadResult = useMemo(
    () => buildPayload(state.type, state.content[state.type]),
    [state.type, state.content],
  )

  return { state, payload, setType, setContent, updateDesign, setExport, setRemember }
}

export type Studio = ReturnType<typeof useStudio>
