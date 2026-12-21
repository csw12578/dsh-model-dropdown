// dsh-model-dropdown — two-level model picker for the DSH composer (0.3.x)
// Left column: providers. Right column: models of the hovered/clicked provider.
// Footer: reasoning effort chips for the current model.
window.__ModuleLoader__.load({
  id: 'dsh-model-dropdown',
  factory: require => {
    const React = require('react')
    const { createPortal } = require('react-dom')
    const { useState, useEffect, useMemo, useRef, useSyncExternalStore } = React
    const h = React.createElement

    const STYLE_ID = 'dsh-model-dropdown-style'
    const CSS = `
.dmd-root{position:relative;min-width:0}
.dmd-trigger{display:flex;align-items:center;gap:4px;min-width:0;max-width:360px;height:28px;padding:0 4px 0 8px;border:none;border-radius:6px;outline:none;background:transparent;color:var(--dsw-alias-label-secondary,#888);font-size:13px;line-height:20px;font-weight:400;cursor:pointer}
.dmd-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}
.dmd-trigger:disabled{color:var(--dsw-alias-label-dimmed,#aaa);cursor:default}
.dmd-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-state-business-primary,#4b7bff))}
.dmd-trigger-label{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dmd-trigger-effort{flex-shrink:1000;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-caption,#999)}
.dmd-chevron{flex:0 0 auto;font-size:10px;color:var(--dsw-alias-label-caption,#999)}
.dmd-panel{position:fixed;z-index:1200;box-sizing:border-box;display:flex;flex-direction:column;overflow:hidden;border-radius:12px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.25));background:var(--dsw-alias-bg-layer-1,#fff);color:var(--dsw-alias-label-primary,#111);box-shadow:0 12px 40px rgba(0,0,0,.28);font-size:13px}
.dmd-head{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.2));color:var(--dsw-alias-label-secondary,#777);font-size:12px}
.dmd-head-right{display:flex;align-items:center;gap:6px}
.dmd-btn{border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.3));background:transparent;color:inherit;cursor:pointer;font-size:12px;line-height:16px;padding:3px 10px;border-radius:6px}
.dmd-btn:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}
.dmd-btn:disabled{opacity:.45;cursor:default}
.dmd-btn-primary{background:var(--dsw-alias-state-business-primary,#4b7bff);border-color:transparent;color:#fff}
.dmd-btn-primary:hover:not(:disabled){background:var(--dsw-alias-state-business-primary,#4b7bff);opacity:.88}
.dmd-error{padding:8px 12px;color:var(--dsw-alias-state-error-primary,#bd4b4b);font-size:12px;border-bottom:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.2))}
.dmd-body{display:flex;height:300px;flex:0 0 auto}
.dmd-providers{width:168px;flex:0 0 auto;display:flex;flex-direction:column;gap:2px;padding:6px;overflow-y:auto;border-right:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.2))}
.dmd-provider{display:block;width:100%;text-align:left;padding:6px 8px;border:none;border-radius:6px;background:transparent;color:inherit;font-size:13px;line-height:18px;cursor:pointer;white-space:normal;word-break:break-word}
.dmd-provider:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}
.dmd-provider-active{background:var(--dsw-alias-interactive-bg-selected,rgba(75,123,255,.16));font-weight:600}
.dmd-models{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;padding:6px;overflow-y:auto}
.dmd-model{display:flex;align-items:center;justify-content:space-between;gap:8px;width:100%;text-align:left;padding:6px 10px;border:none;border-radius:6px;background:transparent;color:inherit;font-size:13px;line-height:18px;cursor:pointer}
.dmd-model:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}
.dmd-model-selected{background:var(--dsw-alias-interactive-bg-selected,rgba(75,123,255,.16))}
.dmd-model-name{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.dmd-check{flex:0 0 auto;color:var(--dsw-alias-state-business-primary,#4b7bff);font-size:12px}
.dmd-empty{padding:16px 12px;color:var(--dsw-alias-label-secondary,#777);font-size:12px}
.dmd-foot{border-top:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.2));padding:8px 12px;display:flex;flex-direction:column;gap:6px;height:76px;box-sizing:border-box;overflow:hidden;flex:0 0 auto}
.dmd-foot-hint{color:var(--dsw-alias-label-caption,#999);font-size:12px}
.dmd-foot-title{color:var(--dsw-alias-label-secondary,#777);font-size:12px}
.dmd-efforts{display:flex;flex-wrap:wrap;gap:6px}
.dmd-effort{padding:3px 10px;border-radius:999px;border:1px solid var(--dsw-alias-border-l2,rgba(128,128,128,.3));background:transparent;color:inherit;font-size:12px;cursor:pointer}
.dmd-effort:hover{background:var(--dsw-alias-interactive-bg-hover,rgba(128,128,128,.12))}
.dmd-effort-active{background:var(--dsw-alias-state-business-primary,#4b7bff);border-color:transparent;color:#fff}
`
    const NS = 'dsh-model-dropdown'
    // Params: { name } / { model }. Both baseline locales are required by the locale registry.
    const DICTS = {
      zh: {
        'trigger.fallback': '选择模型',
        'trigger.loading': '加载中…',
        'effort.default': '默认',
        'menu.title': '切换模型',
        'action.cancel': '取消',
        'action.confirm': '确定',
        'action.confirming': '切换中…',
        'error.selectFailed': '切换模型失败',
        'provider.account': 'DeepSeek 账号',
        'menu.providersAria': '服务商',
        'menu.modelsAria': '模型',
        'empty.providers': '暂无可用服务商',
        'empty.modelsForProvider': '该服务商暂无模型',
        'empty.pickProvider': '请选择左侧服务商',
        'effort.title': '推理等级',
        'effort.titleWithModel': '推理等级（{model}）',
        'effort.unsupported': '该模型不支持推理等级',
        'foot.pickModel': '请选择模型',
      },
      en: {
        'trigger.fallback': 'Select model',
        'trigger.loading': 'Loading models…',
        'effort.default': 'Default',
        'menu.title': 'Switch model',
        'action.cancel': 'Cancel',
        'action.confirm': 'Confirm',
        'action.confirming': 'Switching…',
        'error.selectFailed': 'Failed to switch model',
        'provider.account': 'DeepSeek Account',
        'menu.providersAria': 'Providers',
        'menu.modelsAria': 'Models',
        'empty.providers': 'No providers available',
        'empty.modelsForProvider': 'No models from this provider',
        'empty.pickProvider': 'Select a provider on the left',
        'effort.title': 'Reasoning effort',
        'effort.titleWithModel': 'Reasoning effort ({model})',
        'effort.unsupported': 'This model does not support reasoning effort',
        'foot.pickModel': 'Select a model',
      },
    }
    // Provider order parity with the official ui-model-selection: DeepSeek Account first,
    // DeepSeek API second, every other provider keeps catalog order.
    const PROVIDER_RANK = { 'deepseek-account': 0, 'deepseek-official': 1 }
    // Official composer parity: hide `off` for DeepSeek-hosted providers unless it is the model's default.
    const OFF_HIDDEN = { 'deepseek-account': true, 'deepseek-official': true }

    function ensureStyle() {
      let style = typeof document !== 'undefined' ? document.getElementById(STYLE_ID) : null
      if (!style && typeof document !== 'undefined') {
        style = document.createElement('style')
        style.id = STYLE_ID
        document.head.append(style)
      }
      if (style) style.textContent = CSS
    }

    function ModelDropdown(props) {
      const directory = props.directory
      const locked = props.locked
      const t = typeof props.t === 'function' ? props.t : (key, params) => {
        const template = (DICTS.en[key] !== undefined ? DICTS.en[key] : key)
        if (!params) return template
        return template.replace(/\{(\w+)\}/g, (m, name) => (name in params ? String(params[name]) : m))
      }
      const state = useSyncExternalStore(
        directory ? (cb => directory.subscribe(cb)) : (() => () => {}),
        directory ? (() => directory.getSnapshot()) : (() => null),
      )
      const [open, setOpen] = useState(false)
      const [activeProviderId, setActiveProviderId] = useState(null)
      const [rect, setRect] = useState(null)
      const [error, setError] = useState(null)
      const [draft, setDraft] = useState(null)
      const triggerRef = useRef(null)
      const panelRef = useRef(null)

      const groups = useMemo(() => {
        const list = state && Array.isArray(state.groups) ? state.groups.slice() : []
        list.sort((a, b) => {
          const ra = PROVIDER_RANK[a.id] === undefined ? 2 : PROVIDER_RANK[a.id]
          const rb = PROVIDER_RANK[b.id] === undefined ? 2 : PROVIDER_RANK[b.id]
          return ra - rb
        })
        return list
      }, [state && state.groups])

      useEffect(() => {
        if (!open) return
        const updateRect = () => {
          const el = triggerRef.current
          if (el) setRect(el.getBoundingClientRect())
        }
        updateRect()
        const closeOutside = ev => {
          const t = ev.target
          if (triggerRef.current && triggerRef.current.contains(t)) return
          if (panelRef.current && panelRef.current.contains(t)) return
          setOpen(false)
        }
        const onKey = ev => { if (ev.key === 'Escape') setOpen(false) }
        document.addEventListener('pointerdown', closeOutside)
        document.addEventListener('mousedown', closeOutside)
        document.addEventListener('keydown', onKey)
        window.addEventListener('resize', updateRect)
        window.addEventListener('scroll', updateRect, true)
        if (directory) directory.load()
        return () => {
          document.removeEventListener('pointerdown', closeOutside)
          document.removeEventListener('mousedown', closeOutside)
          document.removeEventListener('keydown', onKey)
          window.removeEventListener('resize', updateRect)
          window.removeEventListener('scroll', updateRect, true)
        }
      }, [open, directory])

      if (!directory || !state) {
        return h('button', { type: 'button', className: 'dmd-trigger', disabled: true },
          h('span', { className: 'dmd-trigger-label' }, t('trigger.fallback')))
      }

      const current = state.current
      const findGroup = id => groups.find(g => g.id === id) || null
      const currentGroup = current ? findGroup(current.provider) : null
      const currentModel = current && currentGroup ? (currentGroup.models.find(m => m.id === current.model) || null) : null
      const reasoning = currentModel ? currentModel.reasoning : undefined

      const effectiveEffort = current
        ? (current.reasoningEffort !== undefined && current.reasoningEffort !== null
          ? current.reasoningEffort
          : (reasoning ? reasoning.defaultEffort : undefined))
        : undefined
      let effortLabel
      if (current === null || current === undefined) effortLabel = undefined
      else if (!reasoning) effortLabel = state.retainedEffort || (current.reasoningEffort !== undefined ? current.reasoningEffort : undefined)
      else if (effectiveEffort === undefined) effortLabel = t('effort.default')
      else {
        const found = (reasoning.efforts || []).find(e => e.id === effectiveEffort)
        effortLabel = found ? (found.name || found.id) : effectiveEffort
      }

      const modelLabel = currentModel ? currentModel.name
        : (current ? (current.model || current.provider) : t(state.status === 'loading' ? 'trigger.loading' : 'trigger.fallback'))
      const busy = state.pending !== null || state.status === 'selecting'

      const activeId = activeProviderId && findGroup(activeProviderId)
        ? activeProviderId
        : ((draft && findGroup(draft.provider)) ? draft.provider : ((current && findGroup(current.provider)) ? current.provider : (groups[0] ? groups[0].id : null)))
      const activeGroup = activeId ? findGroup(activeId) : null
      const draftGroup = draft ? findGroup(draft.provider) : null
      const draftModel = draft && draftGroup ? (draftGroup.models.find(m => m.id === draft.model) || null) : null
      const draftReasoning = draftModel ? draftModel.reasoning : undefined
      const draftEffort = draft ? draft.effort : undefined

      const doSelect = async selection => {
        setError(null)
        const res = await directory.select(selection)
        if (res && res.ok) {
          setOpen(false)
          return
        }
        const err = res && res.error
        setError(err ? ((err.code || 'error') + ': ' + (err.message || '')) : t('error.selectFailed'))
      }

      const chooseModel = (group, model) => {
        if (busy) return
        setError(null)
        setDraft({
          provider: group.id,
          model: model.id,
          effort: model.reasoning ? model.reasoning.defaultEffort : undefined,
        })
      }

      const chooseEffort = effort => {
        if (busy || !draft) return
        setDraft(Object.assign({}, draft, { effort }))
      }

      const confirm = () => {
        if (busy || !draft || !draftModel) return
        const selection = { provider: draft.provider, model: draft.model }
        if (draft.effort !== undefined && draft.effort !== null) selection.reasoningEffort = draft.effort
        void doSelect(selection)
      }

      const cancel = () => {
        setError(null)
        setOpen(false)
      }

      const effortChips = []
      if (draftReasoning && draft) {
        const hideOff = OFF_HIDDEN[draft.provider] === true
        const offered = (draftReasoning.efforts || []).filter(e => !hideOff || e.id !== 'off' || e.id === draftReasoning.defaultEffort)
        if (draftReasoning.defaultEffort === undefined) effortChips.push({ key: '__default__', id: undefined, label: t('effort.default') })
        for (const e of offered) effortChips.push({ key: e.id, id: e.id, label: e.name || e.id })
      }

      let panelStyle = {}
      if (rect) {
        const vw = window.innerWidth
        const vh = window.innerHeight
        const width = Math.min(560, vw - 16)
        const left = Math.max(8, Math.min(rect.left, vw - width - 8))
        const bottom = Math.max(8, vh - rect.top + 8)
        panelStyle = { left: left + 'px', bottom: bottom + 'px', width: width + 'px' }
      }

      const visibleError = error !== null ? error : (state.error ? String(state.error) : null)

      const panel = open && rect ? createPortal(
        h('div', { ref: panelRef, className: 'dmd-panel', role: 'dialog', 'aria-label': t('menu.title'), style: panelStyle },
          h('div', { className: 'dmd-head' },
            h('span', null, t('menu.title')),
            h('div', { className: 'dmd-head-right' },
              h('button', { type: 'button', className: 'dmd-btn', onClick: cancel }, t('action.cancel')),
              h('button', {
                type: 'button',
                className: 'dmd-btn dmd-btn-primary',
                disabled: busy || !draftModel,
                onClick: confirm,
              }, busy ? t('action.confirming') : t('action.confirm')),
            ),
          ),
          visibleError !== null && h('div', { className: 'dmd-error' }, visibleError),
          h('div', { className: 'dmd-body' },
            h('div', { className: 'dmd-providers', role: 'tablist', 'aria-label': t('menu.providersAria') },
              groups.length === 0
                ? h('div', { className: 'dmd-empty' }, state.status === 'loading' ? t('trigger.loading') : t('empty.providers'))
                : groups.map(g => h('button', {
                  key: g.id,
                  type: 'button',
                  role: 'tab',
                  'aria-selected': g.id === activeId,
                  className: 'dmd-provider' + (g.id === activeId ? ' dmd-provider-active' : ''),
                  onMouseEnter: () => { if (g.id !== activeId) setActiveProviderId(g.id) },
                  onClick: () => setActiveProviderId(g.id),
                }, (g.id === 'deepseek-account' ? t('provider.account') : g.name) + ' (' + (g.models ? g.models.length : 0) + ')')),
            ),
            h('div', { className: 'dmd-models', role: 'listbox', 'aria-label': t('menu.modelsAria') },
              activeGroup && activeGroup.models && activeGroup.models.length
                ? activeGroup.models.map(m => {
                  const selected = !!(draft && draft.provider === activeGroup.id && draft.model === m.id)
                  const isPending = !!(state.pending && state.pending.provider === activeGroup.id && state.pending.model === m.id)
                  return h('button', {
                    key: m.id,
                    type: 'button',
                    role: 'option',
                    'aria-selected': selected,
                    disabled: busy,
                    className: 'dmd-model' + (selected ? ' dmd-model-selected' : ''),
                    title: m.name,
                    onClick: () => chooseModel(activeGroup, m),
                  },
                    h('span', { className: 'dmd-model-name' }, m.name),
                    h('span', { className: 'dmd-check' }, isPending ? '…' : (selected ? '✓' : '')),
                  )
                })
                : h('div', { className: 'dmd-empty' }, activeGroup ? t('empty.modelsForProvider') : t('empty.pickProvider')),
            ),
          ),
          h('div', { className: 'dmd-foot' },
            draftReasoning && effortChips.length > 0
              ? [
                h('div', { key: 'title', className: 'dmd-foot-title' }, draftModel ? t('effort.titleWithModel', { model: draftModel.name }) : t('effort.title')),
                h('div', { key: 'chips', className: 'dmd-efforts' }, effortChips.map(c => h('button', {
                  key: c.key,
                  type: 'button',
                  disabled: busy,
                  className: 'dmd-effort' + (draftEffort === c.id ? ' dmd-effort-active' : ''),
                  onClick: () => chooseEffort(c.id),
                }, c.label))),
              ]
              : h('div', { key: 'hint', className: 'dmd-foot-hint' }, draftModel ? t('effort.unsupported') : t('foot.pickModel')),
          ),
        ),
        document.body,
      ) : null

      return h('div', { className: 'dmd-root' },
        h('button', {
          ref: triggerRef,
          type: 'button',
          className: 'dmd-trigger',
          disabled: !!locked,
          'aria-haspopup': 'dialog',
          'aria-expanded': open,
          title: modelLabel + (effortLabel !== undefined ? ' · ' + effortLabel : ''),
          onClick: () => {
            if (open) { setOpen(false); return }
            setError(null)
            setDraft(current ? {
              provider: current.provider,
              model: current.model,
              effort: current.reasoningEffort !== undefined && current.reasoningEffort !== null
                ? current.reasoningEffort
                : (reasoning ? reasoning.defaultEffort : undefined),
            } : null)
            setActiveProviderId(current ? current.provider : null)
            setOpen(true)
          },
        },
          h('span', { className: 'dmd-trigger-label' }, modelLabel),
          effortLabel !== undefined && h('span', { className: 'dmd-trigger-effort' }, effortLabel),
          h('span', { className: 'dmd-chevron' }, '▾'),
        ),
        panel,
      )
    }

    const inject = ['slots', 'sessions', 'remote', 'remote.session', 'remote.models', 'remote.subagents', 'locale']

    function apply(ctx) {
      const slots = ctx.slots
      const sessions = ctx.sessions
      const remote = ctx.remote
      ctx.effect(() => ctx.locale.register(NS, DICTS), 'dsh-model-dropdown: dictionaries')
      ensureStyle()

      // ---- shared Host-generation model catalog ----
      let catalog = { value: null, error: null, loading: false }
      const catalogSubs = new Set()
      let inflight = null
      const emitCatalog = () => {
        for (const fn of Array.from(catalogSubs)) { try { fn() } catch {} }
      }
      const loadCatalog = force => {
        if (inflight) return inflight
        if (!force && catalog.value && !catalog.error) return Promise.resolve()
        catalog = { value: catalog.value, error: null, loading: true }
        emitCatalog()
        inflight = remote.models.catalog().then(res => {
          if (!res || !res.ok) {
            const err = res && res.error ? ((res.error.code || 'error') + ': ' + (res.error.message || '')) : 'catalog load failed'
            throw new Error(err)
          }
          catalog = { value: res.value, error: null, loading: false }
          emitCatalog()
        }).catch(err => {
          catalog = { value: catalog.value, error: String((err && err.message) || err), loading: false }
          emitCatalog()
        }).finally(() => { inflight = null })
        return inflight
      }
      const onHostChange = () => { loadCatalog(true) }
      for (const ev of ['llm/adapters-updated', 'llm/models-updated', 'settings/document-updated', 'credentials/record-updated', 'credentials/reference-updated']) {
        try { remote.$on(ev, onHostChange) } catch {}
      }
      try {
        remote.$on('connection/reset', () => {
          catalog = { value: null, error: null, loading: false }
          emitCatalog()
          loadCatalog(true)
        })
      } catch {}

      // ---- per-session directory ----
      const dirs = new WeakMap()
      function directoryFor(sessionId) {
        const binding = sessions.binding(sessionId)
        if (!binding) throw new Error('dsh-model-dropdown: session binding unavailable')
        const existing = dirs.get(binding)
        if (existing) return existing
        const projected = binding.session.projections.faceOf('modelSelection')
        const subs = new Set()
        let pending = null
        let selecting = false
        let selectError = null
        let state = { current: null, retainedEffort: undefined, routable: null, groups: [], failures: [], status: 'loading', pending: null, error: null }
        const emit = () => {
          for (const fn of Array.from(subs)) { try { fn() } catch {} }
        }
        const sync = () => {
          const cat = catalog.value
          let proj
          try { proj = projected.getSnapshot() } catch { proj = undefined }
          const selection = proj && proj.next ? proj.next : (cat ? cat.default : null)
          const groups = cat ? cat.groups : []
          const failures = cat ? cat.failures : []
          let model = null
          if (selection) {
            for (const g of groups) {
              if (g.id !== selection.provider) continue
              for (const m of g.models) if (m.id === selection.model) model = m
            }
          }
          const reasoning = model ? model.reasoning : undefined
          const effort = selection
            ? (selection.reasoningEffort !== undefined && selection.reasoningEffort !== null
              ? selection.reasoningEffort
              : (reasoning ? reasoning.defaultEffort : undefined))
            : undefined
          let retainedEffort
          if (effort !== undefined) {
            const found = reasoning && Array.isArray(reasoning.efforts) ? reasoning.efforts.find(e => e.id === effort) : undefined
            retainedEffort = (found && found.name) || effort
          }
          state = {
            current: selection || null,
            retainedEffort,
            routable: selection ? model !== null : false,
            groups,
            failures,
            status: selecting ? 'selecting' : (catalog.loading ? 'loading' : (catalog.error ? 'error' : 'ready')),
            pending: pending ? Object.assign({}, pending) : null,
            error: selecting ? null : (catalog.error || selectError),
          }
          emit()
        }
        catalogSubs.add(sync)
        let unsubscribeProj = () => {}
        try { unsubscribeProj = projected.subscribe(sync) } catch {}
        sync()
        if (!catalog.value && !catalog.loading) loadCatalog(false)

        const dir = {
          getSnapshot: () => state,
          subscribe: fn => {
            subs.add(fn)
            return () => { subs.delete(fn) }
          },
          load: () => {
            if (!catalog.value && !catalog.loading) loadCatalog(false)
            else if (catalog.error) loadCatalog(true)
            sync()
          },
          select: async selection => {
            selecting = true
            pending = selection
            selectError = null
            sync()
            let result
            try {
              const address = sessions.subagentAddress(sessionId)
              if (address === undefined) {
                result = await remote.session.selectModel(Object.assign({ sessionId }, selection))
              } else if (address.mode === 'continuable' && remote.subagents) {
                result = await remote.subagents.selectModelByUser(Object.assign({ childSessionId: sessionId }, selection))
              } else {
                throw new Error('addressed subagent sessions cannot switch models')
              }
            } catch (err) {
              result = { ok: false, error: { code: 'model/selection-failed', message: String((err && err.message) || err) } }
            }
            selecting = false
            pending = null
            if (result && result.ok) selectError = null
            else {
              const err = result && result.error
              selectError = err ? ((err.code || 'error') + ': ' + (err.message || '')) : 'selection failed'
            }
            sync()
            return result
          },
        }
        dirs.set(binding, dir)

        const scope = sessions.scope(sessionId)
        if (scope && typeof scope.effect === 'function') {
          scope.effect(() => () => {
            catalogSubs.delete(sync)
            try { unsubscribeProj() } catch {}
            dirs.delete(binding)
          }, 'dsh-model-dropdown: session directory')
        }
        return dir
      }

      ctx.effect(() => () => {
        catalogSubs.clear()
      }, 'dsh-model-dropdown: client state')

      slots.inject('conversation.input.model', () => slots.register({
        name: 'conversation.input.model',
        locale: NS,
        inject: sessionId => {
          let directory = null
          try { directory = directoryFor(sessionId) } catch (err) {
            if (typeof console !== 'undefined') console.error('[dsh-model-dropdown]', err)
          }
          return { directory }
        },
      }, ModelDropdown))
    }

    return { inject, apply }
  },
})
