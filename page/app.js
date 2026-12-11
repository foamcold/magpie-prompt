// Prompt Studio visual configuration page for magpie-prompt middleware.
// Uses magpie's sandboxed bridge (window.magpie) when inside magpie, and falls
// back gracefully to an in-memory demo mode for standalone browser preview.
(function () {
  "use strict"

  var i18n = globalThis.PromptStudioI18n
  var preview = globalThis.PromptStudioPreview
  var t = function (s) { return i18n ? i18n.t(s) : s }
  var byId = function (id) { return document.getElementById(id) }

  // Mainstream client agent IDs matching magpie's ctx.agent values
  var KNOWN_AGENTS = [
    "claude",
    "claude-desktop",
    "codex",
    "opencode",
    "pi",
    "omp",
    "gemini",
    "agy",
    "cursor",
    "cline",
    "aider",
    "zed",
    "droid",
    "hermes",
    "dsh",
    "goose",
    "amp",
    "openclaw",
    "cherrystudio",
    "copilot",
    "kettu",
  ]

  var DEMO_PROVIDERS = [
    { id: "anthropic", name: "Anthropic" },
    { id: "openai", name: "OpenAI" },
    { id: "google", name: "Google Gemini" },
    { id: "openrouter", name: "OpenRouter" },
    { id: "my-relay", name: "Custom Relay" },
  ]

  var els = {
    summaryLine: byId("summaryLine"),
    envBadge: byId("envBadge"),
    previewToggleBtn: byId("previewToggleBtn"),
    rulesTabs: byId("rulesTabs"),
    addRuleBtn: byId("addRuleBtn"),
    ruleNameInput: byId("ruleNameInput"),
    ruleEnabledToggle: byId("ruleEnabledToggle"),
    dupRuleBtn: byId("dupRuleBtn"),
    delRuleBtn: byId("delRuleBtn"),
    providerInput: byId("providerInput"),
    addProviderBtn: byId("addProviderBtn"),
    providerTags: byId("providerTags"),
    knownProvidersWrap: byId("knownProvidersWrap"),
    knownProvidersList: byId("knownProvidersList"),
    modelInput: byId("modelInput"),
    addModelBtn: byId("addModelBtn"),
    modelTags: byId("modelTags"),
    agentInput: byId("agentInput"),
    addAgentBtn: byId("addAgentBtn"),
    agentTags: byId("agentTags"),
    quickAgentsList: byId("quickAgentsList"),
    modeHint: byId("modeHint"),
    advancedToggle: byId("advancedToggle"),
    simplePane: byId("simplePane"),
    simplePromptInput: byId("simplePromptInput"),
    simpleStrategySelect: byId("simpleStrategySelect"),
    advancedPane: byId("advancedPane"),
    addSysBlockBtn: byId("addSysBlockBtn"),
    addUserBlockBtn: byId("addUserBlockBtn"),
    addAssistantBlockBtn: byId("addAssistantBlockBtn"),
    presetAckBtn: byId("presetAckBtn"),
    presetPrefillBtn: byId("presetPrefillBtn"),
    blockList: byId("blockList"),
    regexCountBadge: byId("regexCountBadge"),
    addRegexBtn: byId("addRegexBtn"),
    regexEmptyState: byId("regexEmptyState"),
    regexList: byId("regexList"),
    regexStreamNote: byId("regexStreamNote"),
    previewSection: byId("previewSection"),
    tabPreviewBtn: byId("tabPreviewBtn"),
    tabRawBtn: byId("tabRawBtn"),
    previewTabPane: byId("previewTabPane"),
    rawTabPane: byId("rawTabPane"),
    protoSegmented: byId("protoSegmented"),
    previewDirSegmented: byId("previewDirSegmented"),
    previewRequestSamples: byId("previewRequestSamples"),
    previewResponseSamples: byId("previewResponseSamples"),
    sampleSysInput: byId("sampleSysInput"),
    sampleUserInput: byId("sampleUserInput"),
    sampleReplyInput: byId("sampleReplyInput"),
    sampleThinkingInput: byId("sampleThinkingInput"),
    previewStatusNote: byId("previewStatusNote"),
    previewOutput: byId("previewOutput"),
    rawJsonTextarea: byId("rawJsonTextarea"),
    rawJsonError: byId("rawJsonError"),
    copyJsonBtn: byId("copyJsonBtn"),
    applyJsonBtn: byId("applyJsonBtn"),
    statusMessage: byId("statusMessage"),
    discardBtn: byId("discardBtn"),
    saveBtn: byId("saveBtn"),
  }

  var idSeq = 0
  function uid(prefix) {
    idSeq += 1
    return (prefix || "id") + "-" + Date.now().toString(36) + "-" + idSeq.toString(36)
  }

  function clone(v) {
    return JSON.parse(JSON.stringify(v))
  }

  function clearNode(node) {
    while (node.firstChild) node.removeChild(node.firstChild)
  }

  function el(tag, className, text) {
    var node = document.createElement(tag)
    if (className) node.className = className
    if (text != null) node.textContent = text
    return node
  }

  function stringList(raw) {
    if (typeof raw === "string") {
      var s = raw.trim()
      return s ? [s] : []
    }
    if (!Array.isArray(raw)) return []
    var out = []
    for (var i = 0; i < raw.length; i++) {
      if (typeof raw[i] !== "string") continue
      var v = raw[i].trim()
      if (v && out.indexOf(v) < 0) out.push(v)
    }
    return out
  }

  function normalizePosition(pos) {
    if (pos === "prepend") return "prepend"
    if (pos === "replace") return "replace"
    return "append"
  }

  function defaultBlocks(systemPrompt, position) {
    var list = [{ id: uid("blk"), role: "original_system", enabled: position !== "replace" }]
    if (systemPrompt) {
      var sysBlk = { id: uid("blk"), role: "system", name: "", content: systemPrompt, enabled: true }
      if (position === "prepend") list.unshift(sysBlk)
      else list.push(sysBlk)
    }
    list.push({ id: uid("blk"), role: "original", enabled: true })
    return list
  }

  function normalizeRole(role) {
    var r = String(role || "").trim().toLowerCase()
    if (r === "system" || r === "user" || r === "assistant" || r === "original_system" || r === "original") return r
    if (r === "model") return "assistant"
    if (r === "orig_system" || r === "originalsystem") return "original_system"
    if (r === "original_messages" || r === "messages" || r === "orig") return "original"
    return ""
  }

  function normalizeRegexDirection(dir) {
    var d = String(dir || "").trim().toLowerCase()
    if (d === "response" || d === "client" || d === "downstream" || d === "reply") return "response"
    if (d === "both" || d === "all") return "both"
    return "request"
  }

  function normalizeRegexScope(scope) {
    var s = String(scope || "").trim().toLowerCase()
    if (s === "custom") return "custom"
    if (s === "original" || s === "orig") return "original"
    if (s === "targets" || s === "target" || s === "entries" || s === "specific") return "targets"
    return "all"
  }

  function sanitizeRegexFlags(raw) {
    if (typeof raw !== "string") return "g"
    var allowed = "gimsu"
    var out = ""
    for (var i = 0; i < raw.length; i++) {
      var ch = raw[i]
      if (allowed.indexOf(ch) >= 0 && out.indexOf(ch) < 0) out += ch
    }
    return out
  }

  function validateRegexSyntax(pattern, flags) {
    if (!pattern) return ""
    try {
      new RegExp(pattern, sanitizeRegexFlags(flags))
      return ""
    } catch (err) {
      return err && err.message ? err.message : String(err)
    }
  }

  function normalizeRegexForUI(raw) {
    var r = raw && typeof raw === "object" ? raw : {}
    var dir = normalizeRegexDirection(r.direction)
    var scope = normalizeRegexScope(r.scope)
    if (dir === "response" && (scope === "original" || scope === "custom")) {
      scope = "all"
    }
    return {
      id: typeof r.id === "string" && r.id.trim() ? r.id.trim() : uid("rx"),
      name: typeof r.name === "string" ? r.name : "",
      enabled: r.enabled !== false,
      pattern: typeof r.pattern === "string" ? r.pattern : (typeof r.find === "string" ? r.find : ""),
      flags: sanitizeRegexFlags(r.flags !== undefined ? r.flags : "g"),
      replacement: typeof r.replacement === "string" ? r.replacement : (typeof r.replace === "string" ? r.replace : ""),
      direction: dir,
      scope: scope,
      targets: stringList(r.targets !== undefined ? r.targets : r.target),
    }
  }

  function normalizeRuleForUI(raw, idx) {
    var r = raw && typeof raw === "object" ? raw : {}
    var sysPrompt = typeof r.system_prompt === "string" ? r.system_prompt
      : typeof r.systemPrompt === "string" ? r.systemPrompt : ""
    var pos = normalizePosition(r.position)
    var over = r.override !== undefined ? Boolean(r.override) : true
    var keepOrigSys = r.keep_original_system !== false && r.keepOriginalSystem !== false

    var blocks = []
    var hasOrigSys = false
    var hasOrig = false
    if (Array.isArray(r.blocks)) {
      for (var i = 0; i < r.blocks.length; i++) {
        var b = r.blocks[i]
        if (!b || typeof b !== "object") continue
        var role = normalizeRole(b.role !== undefined ? b.role : b.type)
        if (!role) continue
        if (role === "original_system") {
          if (hasOrigSys) continue
          hasOrigSys = true
          blocks.push({ id: b.id || uid("blk"), role: "original_system", enabled: b.enabled !== false })
        } else if (role === "original") {
          if (hasOrig) continue
          hasOrig = true
          blocks.push({ id: b.id || uid("blk"), role: "original", enabled: true })
        } else {
          blocks.push({
            id: b.id || uid("blk"),
            role: role,
            name: typeof b.name === "string" ? b.name : "",
            content: typeof b.content === "string" ? b.content : "",
            enabled: b.enabled !== false,
          })
        }
      }
    }
    if (!hasOrigSys) {
      if (pos === "prepend") {
        var at = 0
        while (at < blocks.length && blocks[at].role === "system") at++
        blocks.splice(at, 0, { id: uid("blk"), role: "original_system", enabled: keepOrigSys })
      } else {
        blocks.unshift({ id: uid("blk"), role: "original_system", enabled: keepOrigSys })
      }
    }
    if (!hasOrig) {
      blocks.push({ id: uid("blk"), role: "original", enabled: true })
    }

    var rawRegexes = Array.isArray(r.regexes) ? r.regexes : (Array.isArray(r.regex_rules) ? r.regex_rules : [])
    var regexes = []
    for (var ri = 0; ri < rawRegexes.length; ri++) {
      if (!rawRegexes[ri] || typeof rawRegexes[ri] !== "object") continue
      regexes.push(normalizeRegexForUI(rawRegexes[ri]))
    }

    return {
      id: typeof r.id === "string" && r.id.trim() ? r.id.trim() : uid("rule"),
      name: typeof r.name === "string" && r.name.trim() ? r.name.trim() : (idx === 0 ? t("Default rule") : t("Rule") + " " + (idx + 1)),
      enabled: r.enabled !== false,
      providers: stringList(r.providers !== undefined ? r.providers : r.provider),
      models: stringList(r.models !== undefined ? r.models : r.model),
      agents: stringList(r.agents !== undefined ? r.agents : r.agent),
      advanced: r.advanced === true,
      system_prompt: sysPrompt,
      override: over,
      position: pos,
      blocks: blocks,
      regexes: regexes,
    }
  }

  function optionsToRules(opts) {
    var o = opts && typeof opts === "object" ? opts : {}
    if (Array.isArray(o.rules) && o.rules.length > 0) {
      return o.rules.map(function (r, idx) { return normalizeRuleForUI(r, idx) })
    }
    if (Array.isArray(o.rules) && o.rules.length === 0) {
      return [normalizeRuleForUI({ enabled: false, system_prompt: "", override: true, position: "append" }, 0)]
    }
    return [normalizeRuleForUI(o, 0)]
  }

  function serializeRegexes(list) {
    if (!Array.isArray(list) || !list.length) return []
    return list.map(function (rx) {
      var out = {
        id: rx.id,
        enabled: rx.enabled !== false,
        pattern: rx.pattern || "",
        flags: sanitizeRegexFlags(rx.flags !== undefined ? rx.flags : "g"),
        replacement: rx.replacement || "",
        direction: normalizeRegexDirection(rx.direction),
        scope: normalizeRegexScope(rx.scope),
      }
      if (rx.name && rx.name.trim()) out.name = rx.name.trim()
      if (out.scope === "targets") {
        out.targets = Array.isArray(rx.targets) ? rx.targets.slice() : []
      }
      return out
    })
  }

  function serializeRule(rule) {
    var blocks = rule.blocks.map(function (b) {
      if (b.role === "original") return { id: b.id, role: "original", enabled: true }
      if (b.role === "original_system") return { id: b.id, role: "original_system", enabled: b.enabled !== false }
      var out = { id: b.id, role: b.role, content: b.content || "", enabled: b.enabled !== false }
      if (b.name && b.name.trim()) out.name = b.name.trim()
      return out
    })
    var out = {
      id: rule.id,
      name: rule.name || t("Default rule"),
      enabled: rule.enabled !== false,
      providers: rule.providers.slice(),
      models: rule.models.slice(),
      agents: rule.agents.slice(),
      advanced: rule.advanced === true,
      system_prompt: rule.system_prompt || "",
      override: Boolean(rule.override),
      position: normalizePosition(rule.position),
      blocks: blocks,
    }
    var regexes = serializeRegexes(rule.regexes)
    if (regexes.length) out.regexes = regexes
    return out
  }

  // Produce clean options JSON saved to magpie plugins.json.
  // When there is a single default rule, emit flat top-level keys (100% compatible
  // with official system-prompt & CLI inspection); when multiple rules exist, emit `{ rules: [...] }`.
  function rulesToOptions(rules) {
    if (rules.length === 1) {
      var single = serializeRule(rules[0])
      var flat = {
        name: single.name,
        enabled: single.enabled,
        system_prompt: single.system_prompt,
        override: single.override,
        position: single.position,
        providers: single.providers,
        models: single.models,
        agents: single.agents,
        advanced: single.advanced,
      }
      if (single.advanced || hasCustomBlocks(single.blocks)) {
        flat.blocks = single.blocks
      }
      if (single.regexes && single.regexes.length) {
        flat.regexes = single.regexes
      }
      return flat
    }
    return { rules: rules.map(serializeRule) }
  }

  function hasCustomBlocks(blocks) {
    for (var i = 0; i < blocks.length; i++) {
      var r = blocks[i].role
      if (r === "system" || r === "user" || r === "assistant") return true
      if (r === "original_system" && blocks[i].enabled === false) return true
    }
    return false
  }

  // Application state
  var state = {
    isMagpie: Boolean(globalThis.magpie && globalThis.magpie.options && typeof globalThis.magpie.options.get === "function"),
    loaded: false,
    saving: false,
    dirty: false,
    rules: [],
    selectedIdx: 0,
    savedSnapshot: "",
    knownProviders: [],
    previewOpen: false,
    previewTab: "preview",
    previewProto: "chat",
    previewDir: "request",
    dragIndex: -1,
    dropSlot: -1,
    dragCancelled: false,
    statusText: "Reading settings…",
    statusTone: "",
  }

  function activeRule() {
    if (!state.rules.length) {
      state.rules.push(normalizeRuleForUI({}, 0))
    }
    if (state.selectedIdx < 0 || state.selectedIdx >= state.rules.length) {
      state.selectedIdx = 0
    }
    return state.rules[state.selectedIdx]
  }

  function currentSnapshot() {
    return JSON.stringify(rulesToOptions(state.rules))
  }

  function setStatus(text, tone) {
    state.statusText = text
    state.statusTone = tone || ""
    els.statusMessage.textContent = text
    els.statusMessage.className = "status-text" + (tone ? " " + tone : "")
  }

  function markEdited() {
    state.dirty = currentSnapshot() !== state.savedSnapshot
    els.saveBtn.disabled = !state.loaded || state.saving || !state.dirty
    els.discardBtn.disabled = !state.loaded || state.saving || !state.dirty
    if (state.dirty) {
      setStatus(t("Unsaved changes."), "")
    } else if (state.loaded) {
      setStatus(t("No unsaved changes."), "")
    }
    renderSummary()
    renderRulesTabs()
    if (state.previewOpen) renderPreviewAndRaw()
  }

  function translateStatic() {
    document.querySelectorAll("[data-i18n]").forEach(function (node) {
      var key = node.getAttribute("data-i18n")
      node.textContent = t(key)
    })
    document.querySelectorAll("[data-i18n-placeholder]").forEach(function (node) {
      var key = node.getAttribute("data-i18n-placeholder")
      node.setAttribute("placeholder", t(key))
    })
    els.previewToggleBtn.textContent = t(state.previewOpen ? "Hide preview" : "Show preview")
  }

  function countActiveRegexes(rule) {
    var list = rule && Array.isArray(rule.regexes) ? rule.regexes : []
    var n = 0
    for (var i = 0; i < list.length; i++) {
      if (list[i].enabled !== false && list[i].pattern && !validateRegexSyntax(list[i].pattern, list[i].flags)) {
        if (list[i].scope !== "targets" || (list[i].targets && list[i].targets.length > 0)) n++
      }
    }
    return n
  }

  function renderSummary() {
    var activeCount = 0
    for (var i = 0; i < state.rules.length; i++) {
      if (state.rules[i].enabled) activeCount++
    }
    var cur = activeRule()
    var scopeParts = []
    if (cur.providers.length) scopeParts.push(t("Provider IDs") + ": " + cur.providers.join(", "))
    if (cur.models.length) scopeParts.push(t("Models (optional)") + ": " + cur.models.length)
    if (cur.agents.length) scopeParts.push(t("Agents (optional)") + ": " + cur.agents.length)
    var rxActive = countActiveRegexes(cur)
    var scopeText = scopeParts.length ? " · " + scopeParts.join(" · ") : " · " + t("All requests")
    var rxText = rxActive > 0 ? " · " + rxActive + " " + t("regex active") : ""
    els.summaryLine.textContent = activeCount + " / " + state.rules.length + " " + t("active") + scopeText + rxText
  }

  function renderRulesTabs() {
    clearNode(els.rulesTabs)
    state.rules.forEach(function (rule, idx) {
      var btn = el("button", "rule-tab" + (idx === state.selectedIdx ? " active" : "") + (!rule.enabled ? " disabled-rule" : ""))
      btn.type = "button"
      btn.setAttribute("role", "tab")
      btn.setAttribute("aria-selected", idx === state.selectedIdx ? "true" : "false")
      btn.appendChild(el("span", "rule-dot"))
      btn.appendChild(el("span", "", rule.name || (t("Rule") + " " + (idx + 1))))
      btn.appendChild(el("span", "rule-mode-chip", t(rule.advanced ? "Advanced" : "Simple")))
      var rxCount = Array.isArray(rule.regexes) ? rule.regexes.filter(function (rx) { return rx.enabled !== false && rx.pattern }).length : 0
      if (rxCount > 0) {
        btn.appendChild(el("span", "rule-regex-chip", t("Regex") + " ×" + rxCount))
      }
      btn.addEventListener("click", function () {
        state.selectedIdx = idx
        renderAll()
      })
      els.rulesTabs.appendChild(btn)
    })
    els.delRuleBtn.disabled = state.rules.length <= 1
  }

  function renderTagList(container, items, onRemove) {
    clearNode(container)
    items.forEach(function (item, idx) {
      var chip = el("span", "tag-chip")
      chip.appendChild(el("span", "tag-text", item))
      var rm = el("button", "tag-remove", "×")
      rm.type = "button"
      rm.setAttribute("aria-label", t("Delete") + " " + item)
      rm.addEventListener("click", function () {
        onRemove(idx)
      })
      chip.appendChild(rm)
      container.appendChild(chip)
    })
  }

  function renderKnownProviders() {
    var rule = activeRule()
    if (!state.knownProviders.length) {
      els.knownProvidersWrap.hidden = true
      return
    }
    els.knownProvidersWrap.hidden = false
    clearNode(els.knownProvidersList)
    state.knownProviders.forEach(function (p) {
      var lower = p.id.toLowerCase()
      var selected = rule.providers.some(function (x) { return x.toLowerCase() === lower })
      var label = p.name && p.name !== p.id ? p.id + " (" + p.name + ")" : p.id
      var chip = el("button", "quick-chip" + (selected ? " selected" : ""), label)
      chip.type = "button"
      chip.addEventListener("click", function () {
        toggleListValue(rule.providers, p.id)
        renderScope()
        markEdited()
      })
      els.knownProvidersList.appendChild(chip)
    })
  }

  function renderQuickAgents() {
    var rule = activeRule()
    clearNode(els.quickAgentsList)
    KNOWN_AGENTS.forEach(function (ag) {
      var selected = rule.agents.some(function (x) { return x.toLowerCase() === ag })
      var chip = el("button", "quick-chip" + (selected ? " selected" : ""), ag)
      chip.type = "button"
      chip.addEventListener("click", function () {
        toggleListValue(rule.agents, ag)
        renderScope()
        markEdited()
      })
      els.quickAgentsList.appendChild(chip)
    })
  }

  function toggleListValue(arr, value) {
    var lower = value.toLowerCase()
    for (var i = 0; i < arr.length; i++) {
      if (arr[i].toLowerCase() === lower) {
        arr.splice(i, 1)
        return
      }
    }
    arr.push(value)
  }

  function addTagsFromInput(inputEl, targetArr) {
    var raw = inputEl.value
    if (!raw || !raw.trim()) return
    var parts = raw.split(/[\n,;]+/)
    var added = false
    for (var i = 0; i < parts.length; i++) {
      var v = parts[i].trim()
      if (!v) continue
      var exists = targetArr.some(function (x) { return x.toLowerCase() === v.toLowerCase() })
      if (!exists) {
        targetArr.push(v)
        added = true
      }
    }
    inputEl.value = ""
    if (added) {
      renderScope()
      markEdited()
    }
  }

  function renderScope() {
    var rule = activeRule()
    renderTagList(els.providerTags, rule.providers, function (i) {
      rule.providers.splice(i, 1)
      renderScope()
      markEdited()
    })
    renderTagList(els.modelTags, rule.models, function (i) {
      rule.models.splice(i, 1)
      renderScope()
      markEdited()
    })
    renderTagList(els.agentTags, rule.agents, function (i) {
      rule.agents.splice(i, 1)
      renderScope()
      markEdited()
    })
    renderKnownProviders()
    renderQuickAgents()
  }

  function renderPromptSection() {
    var rule = activeRule()
    els.advancedToggle.checked = rule.advanced
    els.simplePane.hidden = rule.advanced
    els.advancedPane.hidden = !rule.advanced
    els.modeHint.textContent = rule.advanced
      ? t("Message Sequence")
      : t("Simple mode: only injects a system prompt (compatible with official system-prompt).")

    els.simplePromptInput.value = rule.system_prompt
    els.simpleStrategySelect.value = !rule.override ? "keep" : normalizePosition(rule.position)

    if (rule.advanced) {
      renderBlockList()
    }
  }

  function hasTargetScopedRegex(rule) {
    if (!rule || !Array.isArray(rule.regexes)) return false
    for (var i = 0; i < rule.regexes.length; i++) {
      if (rule.regexes[i].scope === "targets") return true
    }
    return false
  }

  function pruneDeletedBlockFromRegexes(rule, deletedId) {
    if (!deletedId || !rule || !Array.isArray(rule.regexes)) return
    var prefixed = "block:" + deletedId
    for (var i = 0; i < rule.regexes.length; i++) {
      var list = rule.regexes[i].targets
      if (!Array.isArray(list)) continue
      rule.regexes[i].targets = list.filter(function (item) {
        return item !== prefixed && item !== deletedId
      })
    }
  }

  function moveBlock(fromIdx, toIdx) {
    var rule = activeRule()
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= rule.blocks.length || toIdx >= rule.blocks.length) return
    var item = rule.blocks.splice(fromIdx, 1)[0]
    rule.blocks.splice(toIdx, 0, item)
    renderBlockList()
    if (hasTargetScopedRegex(rule)) renderRegexList()
    markEdited()
  }

  // ---------------------------------------------------------------------------
  // Global coordinate-based drag & drop for block reordering.
  // Handling dragover/drop on document while a drag is active ensures dropping
  // above the first card, below the last card, or inside gaps always succeeds
  // whenever the blue drop indicator is shown.
  // ---------------------------------------------------------------------------

  function clearDropIndicators() {
    els.blockList.querySelectorAll(".drop-before, .drop-after").forEach(function (n) {
      n.classList.remove("drop-before", "drop-after")
    })
  }

  function computeDropSlot(clientY) {
    if (state.dragIndex < 0) return -1
    var cards = els.blockList.querySelectorAll(".block-card")
    if (!cards.length) return -1
    var slot = cards.length
    for (var i = 0; i < cards.length; i++) {
      var rect = cards[i].getBoundingClientRect()
      if (clientY < rect.top + rect.height / 2) {
        slot = i
        break
      }
    }
    // Dropping back into the dragged card's own slot is a no-op; suppress indicator
    if (slot === state.dragIndex || slot === state.dragIndex + 1) return -1
    return slot
  }

  function applyDropIndicator(slot) {
    clearDropIndicators()
    if (slot < 0) return
    var cards = els.blockList.querySelectorAll(".block-card")
    if (!cards.length) return
    if (slot < cards.length) {
      cards[slot].classList.add("drop-before")
    } else {
      cards[cards.length - 1].classList.add("drop-after")
    }
  }

  function resetDragState() {
    state.dragIndex = -1
    state.dropSlot = -1
    state.dragCancelled = false
    clearDropIndicators()
    els.blockList.querySelectorAll(".is-dragging").forEach(function (n) {
      n.classList.remove("is-dragging")
    })
  }

  function commitDrop(clientY) {
    var from = state.dragIndex
    if (from < 0) return
    // Prefer the slot currently shown by the blue drop indicator (WYSIWYG),
    // falling back to live coordinates only when no indicator was set yet.
    var slot = state.dropSlot
    if (slot < 0 && typeof clientY === "number") slot = computeDropSlot(clientY)
    resetDragState()
    if (slot < 0) return
    var target = from < slot ? slot - 1 : slot
    moveBlock(from, target)
  }

  document.addEventListener("dragover", function (ev) {
    if (state.dragIndex < 0) return
    ev.preventDefault()
    if (ev.dataTransfer) ev.dataTransfer.dropEffect = "move"
    state.dropSlot = computeDropSlot(ev.clientY)
    applyDropIndicator(state.dropSlot)
    // Gentle edge auto-scroll when dragging near viewport top/bottom
    var edge = 56
    if (ev.clientY < edge) window.scrollBy(0, -14)
    else if (ev.clientY > window.innerHeight - edge) window.scrollBy(0, 14)
  })

  document.addEventListener("drop", function (ev) {
    if (state.dragIndex < 0) return
    ev.preventDefault()
    commitDrop(ev.clientY)
  })

  document.addEventListener("keydown", function (ev) {
    if (ev.key === "Escape" && state.dragIndex >= 0) {
      state.dragCancelled = true
      clearDropIndicators()
    }
  })

  function renderBlockList() {
    var rule = activeRule()
    clearNode(els.blockList)

    rule.blocks.forEach(function (block, idx) {
      var isOriginal = block.role === "original"
      var isOrigSys = block.role === "original_system"
      var isMarker = isOriginal || isOrigSys

      var card = el("div", "block-card" + (block.enabled === false ? " is-disabled" : ""))
      card.setAttribute("role", "listitem")
      card.dataset.role = block.role
      card.dataset.index = String(idx)
      card.draggable = true

      card.addEventListener("dragstart", function (ev) {
        if (ev.target && (ev.target.tagName === "TEXTAREA" || ev.target.tagName === "INPUT" || ev.target.tagName === "SELECT")) {
          ev.preventDefault()
          return
        }
        state.dragIndex = idx
        state.dropSlot = -1
        state.dragCancelled = false
        card.classList.add("is-dragging")
        if (ev.dataTransfer) {
          ev.dataTransfer.effectAllowed = "move"
          try { ev.dataTransfer.setData("text/plain", String(idx)) } catch (_) {}
        }
      })

      card.addEventListener("dragend", function () {
        // If the pointer was released past the iframe/window edge while a blue
        // drop indicator was active (and not cancelled with Escape), honor it.
        if (state.dragIndex >= 0 && state.dropSlot >= 0 && !state.dragCancelled) {
          commitDrop()
        } else {
          resetDragState()
        }
      })

      // Left drag handle
      var handle = el("div", "drag-handle", "⠿")
      handle.title = t("Drag to reorder")
      card.appendChild(handle)

      // Card body
      var body = el("div", "block-body")
      var header = el("div", "block-header")
      var titleGroup = el("div", "block-title-group")

      titleGroup.appendChild(el("span", "block-index", "#" + (idx + 1)))

      if (isMarker) {
        var badgeText = isOriginal ? t("Original Messages") : t("Original System Prompt")
        titleGroup.appendChild(el("span", "role-badge " + block.role, badgeText))
        titleGroup.appendChild(el("span", "marker-tag", t("Built-in marker")))
      } else {
        var roleSelect = el("select", "role-select " + block.role)
        ;[
          { value: "system", label: t("System") },
          { value: "user", label: t("User") },
          { value: "assistant", label: t("Assistant") },
        ].forEach(function (opt) {
          var o = el("option", "", opt.label)
          o.value = opt.value
          if (opt.value === block.role) o.selected = true
          roleSelect.appendChild(o)
        })
        roleSelect.addEventListener("change", function () {
          block.role = roleSelect.value
          renderBlockList()
          if (hasTargetScopedRegex(rule)) renderRegexList()
          markEdited()
        })
        titleGroup.appendChild(roleSelect)

        var labelInput = el("input", "block-label-input")
        labelInput.type = "text"
        labelInput.value = block.name || ""
        labelInput.placeholder = t("Label (optional)")
        labelInput.addEventListener("input", function () {
          block.name = labelInput.value
          if (hasTargetScopedRegex(rule)) renderRegexList()
          markEdited()
        })
        titleGroup.appendChild(labelInput)
      }

      header.appendChild(titleGroup)

      // Action buttons
      var actions = el("div", "block-actions")

      if (!isOriginal) {
        var swLabel = el("label", "switch-label")
        var swInput = el("input", "switch-input")
        swInput.type = "checkbox"
        swInput.checked = block.enabled !== false
        swInput.addEventListener("change", function () {
          block.enabled = swInput.checked
          renderBlockList()
          if (hasTargetScopedRegex(rule)) renderRegexList()
          markEdited()
        })
        swLabel.appendChild(swInput)
        if (isOrigSys) {
          swLabel.appendChild(el("span", "switch-text", t(block.enabled !== false ? "Keep" : "Strip")))
        }
        actions.appendChild(swLabel)
      }

      var upBtn = el("button", "icon-btn", "↑")
      upBtn.type = "button"
      upBtn.title = t("Move up")
      upBtn.disabled = idx === 0
      upBtn.addEventListener("click", function () { moveBlock(idx, idx - 1) })
      actions.appendChild(upBtn)

      var downBtn = el("button", "icon-btn", "↓")
      downBtn.type = "button"
      downBtn.title = t("Move down")
      downBtn.disabled = idx === rule.blocks.length - 1
      downBtn.addEventListener("click", function () { moveBlock(idx, idx + 1) })
      actions.appendChild(downBtn)

      if (!isMarker) {
        var dupBtn = el("button", "icon-btn", "⧉")
        dupBtn.type = "button"
        dupBtn.title = t("Duplicate")
        dupBtn.addEventListener("click", function () {
          var copy = clone(block)
          copy.id = uid("blk")
          rule.blocks.splice(idx + 1, 0, copy)
          renderBlockList()
          if (hasTargetScopedRegex(rule)) renderRegexList()
          markEdited()
        })
        actions.appendChild(dupBtn)

        var delBtn = el("button", "icon-btn danger", "×")
        delBtn.type = "button"
        delBtn.title = t("Delete")
        delBtn.addEventListener("click", function () {
          var removed = rule.blocks.splice(idx, 1)[0]
          if (removed && removed.id) pruneDeletedBlockFromRegexes(rule, removed.id)
          renderBlockList()
          if (hasTargetScopedRegex(rule)) renderRegexList()
          markEdited()
        })
        actions.appendChild(delBtn)
      }

      header.appendChild(actions)
      body.appendChild(header)

      if (isMarker) {
        body.appendChild(el("p", "marker-desc", isOriginal
          ? t("Represents the incoming conversation history & user input. Cannot be deleted; drag to position freely.")
          : t("Preserves the agent's original system prompt at this position. Toggle off to strip it.")))
      } else {
        var ta = el("textarea", "block-textarea")
        ta.rows = 3
        ta.value = block.content || ""
        ta.placeholder = t("Write prompt content…")
        ta.addEventListener("input", function () {
          block.content = ta.value
          if (hasTargetScopedRegex(rule)) renderRegexList()
          markEdited()
        })
        body.appendChild(ta)
      }

      card.appendChild(body)
      els.blockList.appendChild(card)
    })
  }

  function addCustomBlock(role) {
    var rule = activeRule()
    var block = { id: uid("blk"), role: role, name: "", content: "", enabled: true }
    var origIdx = -1
    for (var i = 0; i < rule.blocks.length; i++) {
      if (rule.blocks[i].role === "original") {
        origIdx = i
        break
      }
    }
    if (origIdx >= 0) rule.blocks.splice(origIdx, 0, block)
    else rule.blocks.push(block)
    renderBlockList()
    if (hasTargetScopedRegex(rule)) renderRegexList()
    markEdited()
    var inserted = els.blockList.querySelector('[data-index="' + (origIdx >= 0 ? origIdx : rule.blocks.length - 1) + '"] textarea')
    if (inserted) inserted.focus()
  }

  function applyPreset(kind) {
    var rule = activeRule()
    var existingSys = rule.system_prompt || ""
    var origSys = { id: uid("blk"), role: "original_system", enabled: true }
    var origMsg = { id: uid("blk"), role: "original", enabled: true }
    if (kind === "ack") {
      rule.blocks = [
        origSys,
        { id: uid("blk"), role: "system", name: t("System"), content: existingSys || "Follow all instructions carefully.", enabled: true },
        { id: uid("blk"), role: "user", name: "User Ack", content: "Confirm you understand the instructions above.", enabled: true },
        { id: uid("blk"), role: "assistant", name: "Assistant Ack", content: "Understood. I will follow the instructions precisely.", enabled: true },
        origMsg,
      ]
    } else if (kind === "prefill") {
      rule.blocks = [
        origSys,
        origMsg,
        { id: uid("blk"), role: "assistant", name: "Prefill", content: "Sure, here is the direct answer:\n", enabled: true },
      ]
    }
    renderBlockList()
    if (hasTargetScopedRegex(rule)) renderRegexList()
    markEdited()
  }

  // ---------------------------------------------------------------------------
  // Regex replacements UI
  // ---------------------------------------------------------------------------

  var REGEX_FLAGS = [
    { flag: "g", tip: "Flag g: Global match" },
    { flag: "i", tip: "Flag i: Case-insensitive" },
    { flag: "m", tip: "Flag m: Multiline (^ and $)" },
    { flag: "s", tip: "Flag s: Dot matches newline" },
    { flag: "u", tip: "Flag u: Unicode mode" },
  ]

  function directionBadgeText(dir) {
    if (dir === "response") return t("To Client")
    if (dir === "both") return t("Both")
    return t("To Upstream")
  }

  function scopeOptionsForDirection(dir) {
    if (dir === "response") {
      return [
        { value: "all", label: t("All response text") },
        { value: "targets", label: t("Specific entries (Text / Thinking)") },
      ]
    }
    if (dir === "both") {
      return [
        { value: "all", label: t("All (Original + Custom + Response)") },
        { value: "original", label: t("Original + Response") },
        { value: "custom", label: t("Custom + Response") },
        { value: "targets", label: t("Specific entries") },
      ]
    }
    return [
      { value: "all", label: t("All (Original + Custom)") },
      { value: "original", label: t("Original only") },
      { value: "custom", label: t("Custom only") },
      { value: "targets", label: t("Specific entries") },
    ]
  }

  function blockRoleLabel(role) {
    if (role === "system") return t("System")
    if (role === "user") return t("User")
    if (role === "assistant") return t("Assistant")
    return role
  }

  function blockSnippet(block, idx) {
    var head = "#" + (idx + 1) + " " + blockRoleLabel(block.role)
    var detail = block.name && block.name.trim()
      ? block.name.trim()
      : (block.content || "").trim().replace(/\s+/g, " ")
    if (detail.length > 20) detail = detail.slice(0, 20) + "…"
    var text = detail ? head + " · " + detail : head
    if (block.enabled === false) text += " (" + t("disabled") + ")"
    return text
  }

  function findBlockIndexByRole(blocks, role) {
    for (var i = 0; i < blocks.length; i++) {
      if (blocks[i].role === role) return i
    }
    return -1
  }

  function hasTargetValue(targets, value, blockId) {
    if (!Array.isArray(targets)) return false
    if (targets.indexOf(value) >= 0) return true
    if (blockId && targets.indexOf(blockId) >= 0) return true
    return false
  }

  function toggleRegexTarget(rx, value, blockId) {
    if (!Array.isArray(rx.targets)) rx.targets = []
    var idx = rx.targets.indexOf(value)
    var bareIdx = blockId ? rx.targets.indexOf(blockId) : -1
    if (idx >= 0 || bareIdx >= 0) {
      rx.targets = rx.targets.filter(function (v) {
        return v !== value && (!blockId || v !== blockId)
      })
      return
    }
    // Keep original (all) and original_user/original_assistant cleanly mutually exclusive
    if (value === "original") {
      rx.targets = rx.targets.filter(function (v) { return v !== "original_user" && v !== "original_assistant" })
    } else if (value === "original_user" || value === "original_assistant") {
      rx.targets = rx.targets.filter(function (v) { return v !== "original" })
    }
    rx.targets.push(value)
  }

  function moveRegex(fromIdx, toIdx) {
    var rule = activeRule()
    if (!Array.isArray(rule.regexes)) return
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0 || fromIdx >= rule.regexes.length || toIdx >= rule.regexes.length) return
    var item = rule.regexes.splice(fromIdx, 1)[0]
    rule.regexes.splice(toIdx, 0, item)
    renderRegexList()
    markEdited()
  }

  function addRegexRule() {
    var rule = activeRule()
    if (!Array.isArray(rule.regexes)) rule.regexes = []
    var item = normalizeRegexForUI({
      id: uid("rx"),
      enabled: true,
      pattern: "",
      flags: "g",
      replacement: "",
      direction: "request",
      scope: "all",
      targets: [],
    })
    rule.regexes.push(item)
    renderRegexList()
    markEdited()
    var lastInput = els.regexList.querySelector('[data-rx-index="' + (rule.regexes.length - 1) + '"] .regex-pattern-input')
    if (lastInput) lastInput.focus()
  }

  function renderRegexTargetPicker(container, rule, rx) {
    var box = el("div", "regex-targets-box")
    var wantsReq = rx.direction === "request" || rx.direction === "both"
    var wantsResp = rx.direction === "response" || rx.direction === "both"
    var visibleSelected = 0

    function addGroup(labelText, chips, emptyText) {
      var group = el("div", "target-group")
      group.appendChild(el("span", "target-group-label", labelText))
      var list = el("div", "target-chip-list")
      if (!chips.length && emptyText) {
        list.appendChild(el("span", "field-note", emptyText))
      } else {
        chips.forEach(function (item) {
          var selected = hasTargetValue(rx.targets, item.value, item.blockId)
          if (selected) visibleSelected += 1
          var chip = el("button", "target-chip" + (item.roleClass ? " " + item.roleClass : "") + (selected ? " selected" : ""))
          chip.type = "button"
          chip.setAttribute("aria-pressed", selected ? "true" : "false")
          chip.appendChild(el("span", "target-chip-text", (selected ? "✓ " : "") + item.label))
          chip.addEventListener("click", function () {
            toggleRegexTarget(rx, item.value, item.blockId)
            renderRegexList()
            markEdited()
          })
          list.appendChild(chip)
        })
      }
      group.appendChild(list)
      box.appendChild(group)
    }

    if (wantsReq) {
      var origSysIdx = rule.advanced ? findBlockIndexByRole(rule.blocks, "original_system") : -1
      var origMsgIdx = rule.advanced ? findBlockIndexByRole(rule.blocks, "original") : -1
      var origSysLabel = origSysIdx >= 0 ? "#" + (origSysIdx + 1) + " " + t("Original System Prompt") : t("Original System Prompt")
      var origAllLabel = origMsgIdx >= 0 ? "#" + (origMsgIdx + 1) + " " + t("Original Messages (All)") : t("Original Messages (All)")

      addGroup(t("Original entries"), [
        { value: "original_system", label: origSysLabel, roleClass: "role-orig" },
        { value: "original", label: origAllLabel, roleClass: "role-orig" },
        { value: "original_user", label: t("Original · User messages"), roleClass: "role-user" },
        { value: "original_assistant", label: t("Original · Assistant messages"), roleClass: "role-assistant" },
      ])

      var customChips = []
      if (!rule.advanced) {
        customChips.push({ value: "custom_system", label: t("Custom System Prompt"), roleClass: "role-system" })
      } else {
        rule.blocks.forEach(function (b, bIdx) {
          if (b.role === "original" || b.role === "original_system") return
          customChips.push({
            value: "block:" + b.id,
            blockId: b.id,
            label: blockSnippet(b, bIdx),
            roleClass: "role-" + b.role,
          })
        })
      }
      addGroup(t("Custom entries"), customChips, t("No custom blocks in Advanced Orchestration yet."))
    }

    if (wantsResp) {
      addGroup(t("Response entries"), [
        { value: "response_text", label: t("Response · Reply text"), roleClass: "role-user" },
        { value: "response_thinking", label: t("Response · Thinking / Reasoning"), roleClass: "role-orig" },
      ])
    }

    if (visibleSelected === 0) {
      box.appendChild(el("p", "field-note warn-text", t("Select at least one target entry for this regex to take effect.")))
    }

    container.appendChild(box)
  }

  function renderRegexList() {
    var rule = activeRule()
    if (!Array.isArray(rule.regexes)) rule.regexes = []
    clearNode(els.regexList)

    var activeCount = countActiveRegexes(rule)
    if (activeCount > 0) {
      els.regexCountBadge.hidden = false
      els.regexCountBadge.textContent = activeCount + " " + t("regex active")
    } else {
      els.regexCountBadge.hidden = true
    }

    els.regexEmptyState.hidden = rule.regexes.length > 0

    var hasRespDirection = false
    for (var i = 0; i < rule.regexes.length; i++) {
      if (rule.regexes[i].enabled !== false && (rule.regexes[i].direction === "response" || rule.regexes[i].direction === "both")) {
        hasRespDirection = true
        break
      }
    }
    els.regexStreamNote.hidden = !hasRespDirection

    rule.regexes.forEach(function (rx, idx) {
      var syntaxErr = validateRegexSyntax(rx.pattern, rx.flags)
      var card = el("div", "regex-card" + (rx.enabled === false ? " is-disabled" : "") + (syntaxErr ? " has-error" : ""))
      card.setAttribute("role", "listitem")
      card.dataset.direction = rx.direction
      card.dataset.rxIndex = String(idx)

      // Header row
      var header = el("div", "block-header")
      var titleGroup = el("div", "block-title-group")
      titleGroup.appendChild(el("span", "block-index", "#" + (idx + 1)))
      titleGroup.appendChild(el("span", "dir-badge " + rx.direction, directionBadgeText(rx.direction)))

      var nameInput = el("input", "block-label-input")
      nameInput.type = "text"
      nameInput.value = rx.name || ""
      nameInput.placeholder = t("Label (optional)")
      nameInput.addEventListener("input", function () {
        rx.name = nameInput.value
        markEdited()
      })
      titleGroup.appendChild(nameInput)
      header.appendChild(titleGroup)

      var actions = el("div", "block-actions")
      var swLabel = el("label", "switch-label")
      var swInput = el("input", "switch-input")
      swInput.type = "checkbox"
      swInput.checked = rx.enabled !== false
      swInput.addEventListener("change", function () {
        rx.enabled = swInput.checked
        renderRegexList()
        markEdited()
      })
      swLabel.appendChild(swInput)
      actions.appendChild(swLabel)

      var upBtn = el("button", "icon-btn", "↑")
      upBtn.type = "button"
      upBtn.title = t("Move up")
      upBtn.disabled = idx === 0
      upBtn.addEventListener("click", function () { moveRegex(idx, idx - 1) })
      actions.appendChild(upBtn)

      var downBtn = el("button", "icon-btn", "↓")
      downBtn.type = "button"
      downBtn.title = t("Move down")
      downBtn.disabled = idx === rule.regexes.length - 1
      downBtn.addEventListener("click", function () { moveRegex(idx, idx + 1) })
      actions.appendChild(downBtn)

      var dupBtn = el("button", "icon-btn", "⧉")
      dupBtn.type = "button"
      dupBtn.title = t("Duplicate")
      dupBtn.addEventListener("click", function () {
        var copy = clone(rx)
        copy.id = uid("rx")
        rule.regexes.splice(idx + 1, 0, copy)
        renderRegexList()
        markEdited()
      })
      actions.appendChild(dupBtn)

      var delBtn = el("button", "icon-btn danger", "×")
      delBtn.type = "button"
      delBtn.title = t("Delete")
      delBtn.addEventListener("click", function () {
        rule.regexes.splice(idx, 1)
        renderRegexList()
        markEdited()
      })
      actions.appendChild(delBtn)

      header.appendChild(actions)
      card.appendChild(header)

      // Direction & Scope row
      var ctrlGrid = el("div", "regex-controls-grid")

      var dirField = el("label", "regex-field")
      dirField.appendChild(el("span", "regex-field-label", t("Direction")))
      var dirSelect = el("select")
      ;[
        { value: "request", label: t("Outgoing to upstream (Request)") },
        { value: "response", label: t("Returning to client (Response)") },
        { value: "both", label: t("Both (Request + Response)") },
      ].forEach(function (opt) {
        var o = el("option", "", opt.label)
        o.value = opt.value
        if (opt.value === rx.direction) o.selected = true
        dirSelect.appendChild(o)
      })
      dirSelect.addEventListener("change", function () {
        rx.direction = normalizeRegexDirection(dirSelect.value)
        if (rx.direction === "response") {
          if (rx.scope === "original" || rx.scope === "custom") rx.scope = "all"
          if (rx.scope === "targets" && rx.targets.indexOf("response_text") < 0 && rx.targets.indexOf("response_thinking") < 0) {
            rx.targets.push("response_text")
          }
        } else if (rx.direction === "both" && rx.scope === "targets") {
          if (rx.targets.indexOf("response_text") < 0 && rx.targets.indexOf("response_thinking") < 0) {
            rx.targets.push("response_text")
          }
        }
        renderRegexList()
        markEdited()
      })
      dirField.appendChild(dirSelect)
      ctrlGrid.appendChild(dirField)

      var scopeField = el("label", "regex-field")
      scopeField.appendChild(el("span", "regex-field-label", t("Apply scope")))
      var scopeSelect = el("select")
      scopeOptionsForDirection(rx.direction).forEach(function (opt) {
        var o = el("option", "", opt.label)
        o.value = opt.value
        if (opt.value === rx.scope) o.selected = true
        scopeSelect.appendChild(o)
      })
      scopeSelect.addEventListener("change", function () {
        rx.scope = normalizeRegexScope(scopeSelect.value)
        if (rx.scope === "targets" && (!Array.isArray(rx.targets) || !rx.targets.length)) {
          if (rx.direction === "response") rx.targets = ["response_text"]
        }
        renderRegexList()
        markEdited()
      })
      scopeField.appendChild(scopeSelect)
      ctrlGrid.appendChild(scopeField)
      card.appendChild(ctrlGrid)

      // Target entry selector (only when scope === "targets")
      if (rx.scope === "targets") {
        renderRegexTargetPicker(card, rule, rx)
      }

      // Pattern & Flags row
      var patField = el("div", "regex-field")
      patField.appendChild(el("span", "regex-field-label", t("Find pattern (RegExp)")))
      var patRow = el("div", "regex-pattern-row")
      var patWrap = el("div", "regex-input-wrap")
      patWrap.appendChild(el("span", "regex-slash", "/"))
      var patInput = el("input", "regex-pattern-input")
      patInput.type = "text"
      patInput.autocomplete = "off"
      patInput.spellcheck = false
      patInput.value = rx.pattern || ""
      patInput.placeholder = t("Enter regular expression pattern…")
      patWrap.appendChild(patInput)
      patWrap.appendChild(el("span", "regex-slash", "/"))
      patRow.appendChild(patWrap)

      var flagsWrap = el("div", "regex-flags")
      var errNote = el("p", "field-note error-text")
      errNote.hidden = !syntaxErr
      if (syntaxErr) errNote.textContent = t("Invalid regex: ") + syntaxErr

      function refreshSyntaxState() {
        var err = validateRegexSyntax(rx.pattern, rx.flags)
        card.classList.toggle("has-error", Boolean(err))
        errNote.hidden = !err
        errNote.textContent = err ? t("Invalid regex: ") + err : ""
        var cnt = countActiveRegexes(rule)
        els.regexCountBadge.hidden = cnt === 0
        if (cnt > 0) els.regexCountBadge.textContent = cnt + " " + t("regex active")
      }

      REGEX_FLAGS.forEach(function (item) {
        var active = rx.flags.indexOf(item.flag) >= 0
        var fBtn = el("button", "flag-btn" + (active ? " active" : ""), item.flag)
        fBtn.type = "button"
        fBtn.title = t(item.tip)
        fBtn.setAttribute("aria-pressed", active ? "true" : "false")
        fBtn.addEventListener("click", function () {
          var nextFlags = rx.flags.indexOf(item.flag) >= 0
            ? rx.flags.replace(item.flag, "")
            : rx.flags + item.flag
          rx.flags = sanitizeRegexFlags(nextFlags)
          var nowActive = rx.flags.indexOf(item.flag) >= 0
          fBtn.classList.toggle("active", nowActive)
          fBtn.setAttribute("aria-pressed", nowActive ? "true" : "false")
          refreshSyntaxState()
          markEdited()
        })
        flagsWrap.appendChild(fBtn)
      })
      patRow.appendChild(flagsWrap)
      patField.appendChild(patRow)
      patField.appendChild(errNote)
      card.appendChild(patField)

      patInput.addEventListener("input", function () {
        rx.pattern = patInput.value
        refreshSyntaxState()
        markEdited()
      })

      // Replacement row
      var repField = el("label", "regex-field")
      repField.appendChild(el("span", "regex-field-label", t("Replace with")))
      var repTa = el("textarea", "regex-replace-textarea")
      repTa.rows = 2
      repTa.spellcheck = false
      repTa.value = rx.replacement || ""
      repTa.placeholder = t("Replacement text (supports $1, $2, $& capture groups; leave empty to delete matches)…")
      repTa.addEventListener("input", function () {
        rx.replacement = repTa.value
        markEdited()
      })
      repField.appendChild(repTa)
      card.appendChild(repField)

      els.regexList.appendChild(card)
    })
  }

  function renderPreviewAndRaw() {
    var rule = activeRule()
    if (preview) {
      if (state.previewDir === "response") {
        var simR = preview.simulateResponse(rule, state.previewProto, els.sampleReplyInput.value, els.sampleThinkingInput.value)
        els.previewStatusNote.textContent = simR.changed ? "" : t("Unchanged (no active response regex matched)")
        els.previewOutput.textContent = JSON.stringify(simR.payload, null, 2)
      } else {
        var sim = preview.simulate(rule, state.previewProto, els.sampleSysInput.value, els.sampleUserInput.value)
        els.previewStatusNote.textContent = sim.changed ? "" : t("Unchanged (rule has no active prompt effect)")
        els.previewOutput.textContent = JSON.stringify(sim.payload, null, 2)
      }
    }
    if (document.activeElement !== els.rawJsonTextarea) {
      els.rawJsonTextarea.value = JSON.stringify(rulesToOptions(state.rules), null, 2)
      els.rawJsonError.textContent = ""
    }
  }

  function renderAll() {
    var rule = activeRule()
    els.ruleNameInput.value = rule.name || ""
    els.ruleEnabledToggle.checked = rule.enabled !== false
    renderSummary()
    renderRulesTabs()
    renderScope()
    renderPromptSection()
    renderRegexList()
    if (state.previewOpen) renderPreviewAndRaw()
    els.saveBtn.disabled = !state.loaded || state.saving || !state.dirty
    els.discardBtn.disabled = !state.loaded || state.saving || !state.dirty
  }

  function loadOptions(rawOpts) {
    state.rules = optionsToRules(rawOpts)
    state.selectedIdx = 0
    state.savedSnapshot = currentSnapshot()
    state.dirty = false
    renderAll()
  }

  function saveOptions() {
    if (!state.loaded || state.saving || !state.dirty) return
    var payload = rulesToOptions(state.rules)
    if (!state.isMagpie) {
      state.savedSnapshot = JSON.stringify(payload)
      state.dirty = false
      els.saveBtn.disabled = true
      els.discardBtn.disabled = true
      setStatus(t("Saved.") + " (" + t("Preview mode (outside magpie): changes are kept in memory only.") + ")", "ok")
      return
    }
    state.saving = true
    els.saveBtn.disabled = true
    els.discardBtn.disabled = true
    setStatus(t("Saving…"), "")
    Promise.resolve()
      .then(function () { return globalThis.magpie.options.set(payload) })
      .then(function (saved) {
        var next = saved && typeof saved === "object" ? saved : payload
        state.rules = optionsToRules(next)
        if (state.selectedIdx >= state.rules.length) state.selectedIdx = 0
        state.savedSnapshot = currentSnapshot()
        state.dirty = false
        renderAll()
        setStatus(t("Saved."), "ok")
      })
      .catch(function (err) {
        var msg = String(err && err.message ? err.message : err || "")
        if (/429|once a second|too many/i.test(msg)) {
          setStatus(t("Too frequent; please wait a moment and try again."), "error")
        } else {
          setStatus(t("Save failed: ") + (msg || "unknown error"), "error")
        }
      })
      .then(function () {
        state.saving = false
        els.saveBtn.disabled = !state.loaded || !state.dirty
        els.discardBtn.disabled = !state.loaded || !state.dirty
      })
  }

  function handleProviderAction(data) {
    if (!data || !data.provider || !data.provider.id) return
    var pid = String(data.provider.id).trim()
    if (!pid) return
    var lower = pid.toLowerCase()
    for (var i = 0; i < state.rules.length; i++) {
      if (state.rules[i].providers.some(function (x) { return x.toLowerCase() === lower })) {
        state.selectedIdx = i
        renderAll()
        setStatus(t("Provider action: focused rule for ") + pid, "ok")
        return
      }
    }
    var newRule = normalizeRuleForUI({
      name: data.provider.name ? data.provider.name : pid,
      providers: [pid],
      override: true,
      position: "append",
    }, state.rules.length)
    state.rules.push(newRule)
    state.selectedIdx = state.rules.length - 1
    renderAll()
    markEdited()
    setStatus(t("Provider action: created new rule for ") + pid, "ok")
  }

  // Wire up events
  function bindTagInput(inputEl, btnEl, getArr) {
    btnEl.addEventListener("click", function () { addTagsFromInput(inputEl, getArr()) })
    inputEl.addEventListener("keydown", function (ev) {
      if (ev.key === "Enter") {
        ev.preventDefault()
        addTagsFromInput(inputEl, getArr())
      }
    })
  }

  bindTagInput(els.providerInput, els.addProviderBtn, function () { return activeRule().providers })
  bindTagInput(els.modelInput, els.addModelBtn, function () { return activeRule().models })
  bindTagInput(els.agentInput, els.addAgentBtn, function () { return activeRule().agents })

  els.ruleNameInput.addEventListener("input", function () {
    activeRule().name = els.ruleNameInput.value
    markEdited()
  })

  els.ruleEnabledToggle.addEventListener("change", function () {
    activeRule().enabled = els.ruleEnabledToggle.checked
    markEdited()
  })

  els.addRuleBtn.addEventListener("click", function () {
    var r = normalizeRuleForUI({ name: t("Rule") + " " + (state.rules.length + 1), override: true, position: "append" }, state.rules.length)
    state.rules.push(r)
    state.selectedIdx = state.rules.length - 1
    renderAll()
    markEdited()
  })

  els.dupRuleBtn.addEventListener("click", function () {
    var cur = clone(activeRule())
    cur.id = uid("rule")
    cur.name = (cur.name || t("Rule")) + " (copy)"
    var blockIdMap = {}
    cur.blocks = cur.blocks.map(function (b) {
      var oldId = b.id
      var nextId = uid("blk")
      if (oldId) blockIdMap[oldId] = nextId
      b.id = nextId
      return b
    })
    if (Array.isArray(cur.regexes)) {
      cur.regexes = cur.regexes.map(function (rx) {
        rx.id = uid("rx")
        if (Array.isArray(rx.targets)) {
          rx.targets = rx.targets.map(function (item) {
            if (item.indexOf("block:") === 0) {
              var oldB = item.slice(6)
              return blockIdMap[oldB] ? "block:" + blockIdMap[oldB] : item
            }
            return blockIdMap[item] ? "block:" + blockIdMap[item] : item
          })
        }
        return rx
      })
    }
    state.rules.splice(state.selectedIdx + 1, 0, cur)
    state.selectedIdx += 1
    renderAll()
    markEdited()
  })

  els.delRuleBtn.addEventListener("click", function () {
    if (state.rules.length <= 1) {
      setStatus(t("At least one rule must remain."), "error")
      return
    }
    state.rules.splice(state.selectedIdx, 1)
    if (state.selectedIdx >= state.rules.length) state.selectedIdx = state.rules.length - 1
    renderAll()
    markEdited()
  })

  els.simplePromptInput.addEventListener("input", function () {
    activeRule().system_prompt = els.simplePromptInput.value
    markEdited()
  })

  els.simpleStrategySelect.addEventListener("change", function () {
    var rule = activeRule()
    var v = els.simpleStrategySelect.value
    if (v === "keep") {
      rule.override = false
    } else {
      rule.override = true
      rule.position = normalizePosition(v)
    }
    markEdited()
  })

  els.advancedToggle.addEventListener("change", function () {
    var rule = activeRule()
    var next = els.advancedToggle.checked
    rule.advanced = next
    // Seed blocks from existing simple system_prompt on first entry into Advanced mode
    if (next && !hasCustomBlocks(rule.blocks) && rule.system_prompt) {
      rule.blocks = defaultBlocks(rule.system_prompt, rule.position)
      var seededSys = null
      for (var i = 0; i < rule.blocks.length; i++) {
        if (rule.blocks[i].role === "system") { seededSys = rule.blocks[i]; break }
      }
      if (seededSys && Array.isArray(rule.regexes)) {
        rule.regexes.forEach(function (rx) {
          if (!Array.isArray(rx.targets)) return
          var ci = rx.targets.indexOf("custom_system")
          if (ci >= 0) rx.targets[ci] = "block:" + seededSys.id
        })
      }
    }
    renderPromptSection()
    renderRegexList()
    markEdited()
  })

  els.addSysBlockBtn.addEventListener("click", function () { addCustomBlock("system") })
  els.addUserBlockBtn.addEventListener("click", function () { addCustomBlock("user") })
  els.addAssistantBlockBtn.addEventListener("click", function () { addCustomBlock("assistant") })
  els.presetAckBtn.addEventListener("click", function () { applyPreset("ack") })
  els.presetPrefillBtn.addEventListener("click", function () { applyPreset("prefill") })
  els.addRegexBtn.addEventListener("click", addRegexRule)

  els.previewToggleBtn.addEventListener("click", function () {
    state.previewOpen = !state.previewOpen
    els.previewSection.hidden = !state.previewOpen
    els.previewToggleBtn.textContent = t(state.previewOpen ? "Hide preview" : "Show preview")
    if (state.previewOpen) renderPreviewAndRaw()
  })

  els.tabPreviewBtn.addEventListener("click", function () {
    state.previewTab = "preview"
    els.tabPreviewBtn.classList.add("active")
    els.tabRawBtn.classList.remove("active")
    els.previewTabPane.hidden = false
    els.rawTabPane.hidden = true
    renderPreviewAndRaw()
  })

  els.tabRawBtn.addEventListener("click", function () {
    state.previewTab = "raw"
    els.tabRawBtn.classList.add("active")
    els.tabPreviewBtn.classList.remove("active")
    els.previewTabPane.hidden = true
    els.rawTabPane.hidden = false
    els.rawJsonTextarea.value = JSON.stringify(rulesToOptions(state.rules), null, 2)
    els.rawJsonError.textContent = ""
  })

  els.protoSegmented.querySelectorAll("[data-proto]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.previewProto = btn.getAttribute("data-proto")
      els.protoSegmented.querySelectorAll("[data-proto]").forEach(function (b) {
        b.classList.toggle("active", b === btn)
      })
      renderPreviewAndRaw()
    })
  })

  els.previewDirSegmented.querySelectorAll("[data-dir]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      state.previewDir = btn.getAttribute("data-dir")
      els.previewDirSegmented.querySelectorAll("[data-dir]").forEach(function (b) {
        b.classList.toggle("active", b === btn)
      })
      els.previewRequestSamples.hidden = state.previewDir !== "request"
      els.previewResponseSamples.hidden = state.previewDir !== "response"
      renderPreviewAndRaw()
    })
  })

  els.sampleSysInput.addEventListener("input", renderPreviewAndRaw)
  els.sampleUserInput.addEventListener("input", renderPreviewAndRaw)
  els.sampleReplyInput.addEventListener("input", renderPreviewAndRaw)
  els.sampleThinkingInput.addEventListener("input", renderPreviewAndRaw)

  els.applyJsonBtn.addEventListener("click", function () {
    try {
      var parsed = JSON.parse(els.rawJsonTextarea.value)
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        throw new Error("Root must be a JSON object")
      }
      els.rawJsonError.textContent = ""
      state.rules = optionsToRules(parsed)
      state.selectedIdx = 0
      renderAll()
      markEdited()
    } catch (err) {
      els.rawJsonError.textContent = t("Invalid JSON: ") + (err && err.message ? err.message : String(err))
    }
  })

  els.copyJsonBtn.addEventListener("click", function () {
    var txt = JSON.stringify(rulesToOptions(state.rules), null, 2)
    if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
      navigator.clipboard.writeText(txt).then(function () {
        setStatus(t("Copied!"), "ok")
      }).catch(function () {
        els.rawJsonTextarea.select()
      })
    } else {
      els.rawJsonTextarea.select()
    }
  })

  els.saveBtn.addEventListener("click", saveOptions)
  els.discardBtn.addEventListener("click", function () {
    if (!state.savedSnapshot) return
    try {
      loadOptions(JSON.parse(state.savedSnapshot))
      setStatus(t("No unsaved changes."), "")
    } catch (_) {}
  })

  document.addEventListener("keydown", function (ev) {
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "s") {
      ev.preventDefault()
      saveOptions()
    }
  })

  if (i18n) {
    i18n.onChange(function () {
      translateStatic()
      renderAll()
    })
  }

  translateStatic()

  if (state.isMagpie) {
    var host = globalThis.magpie
    if (typeof host.onAction === "function") {
      host.onAction(handleProviderAction)
    }
    var readProviders = typeof host.read === "function"
      ? Promise.resolve(host.read("providers:list")).catch(function () { return [] })
      : Promise.resolve([])

    Promise.all([Promise.resolve(host.options.get()), readProviders])
      .then(function (results) {
        var opts = results[0]
        var provs = Array.isArray(results[1]) ? results[1] : []
        state.knownProviders = provs
        state.loaded = true
        loadOptions(opts)
        setStatus(t("Ready."), "")
      })
      .catch(function (err) {
        state.loaded = false
        setStatus(String(err && err.message ? err.message : err || "Failed to load options"), "error")
      })
  } else {
    state.knownProviders = DEMO_PROVIDERS
    state.loaded = true
    els.envBadge.hidden = false
    els.envBadge.textContent = "Preview"
    loadOptions({
      system_prompt: "Reply in the language the user writes in.",
      override: true,
      position: "append",
      providers: [],
      models: [],
      agents: [],
      advanced: false,
    })
    setStatus(t("Preview mode (outside magpie): changes are kept in memory only."), "")
  }
})()
