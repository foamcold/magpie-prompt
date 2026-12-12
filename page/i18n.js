// Bilingual i18n helper synced with magpie.theme.lang (zh / zh-TW / en).
(function () {
  "use strict"

  var ZH = {
    "Prompt Studio": "提示词工作室",
    "Rules": "规则列表",
    "Add rule": "新建规则",
    "Duplicate": "复制",
    "Delete": "删除",
    "Rule name": "规则名称",
    "Enabled": "启用此规则",
    "Disabled": "已停用",
    "Default rule": "默认规则",
    "New rule": "新建规则",
    "Rule": "规则",
    "active": "条规则生效",
    "Targeting Scope": "生效范围",
    "All conditions are optional. When none are set, the rule applies to all requests by default. Multiple filled conditions must all match (AND).": "以下条件均为可选：全部留空时默认对所有请求生效；填写多个条件时需同时满足（AND）。",
    "Provider IDs (optional)": "供应商 ID（可选）",
    "Provider IDs": "供应商 ID",
    "Leave empty to match all providers. Supports * wildcard.": "留空则对所有供应商生效，支持 * 通配符。",
    "Add provider ID (supports * wildcard) and press Enter…": "输入供应商 ID（支持 * 通配符）回车添加…",
    "Configured in magpie:": "Magpie 已配置供应商：",
    "Models (optional)": "模型前缀（可选）",
    "Add model prefix (e.g. gemini-2.5, google/gemini) and press Enter…": "输入模型前缀（如 gemini-2.5、google/gemini）回车添加…",
    "Agents (optional)": "客户端 Agent（可选）",
    "Add agent ID (e.g. claude, codex, pi, opencode) and press Enter…": "输入 Agent ID（如 claude、codex、pi、opencode）回车添加…",
    "Quick pick:": "快捷选择：",
    "Prompt Configuration": "提示词配置",
    "Advanced Orchestration": "高级编排模式",
    "Freely arrange system, user, assistant prompts and original message markers": "开启后可自由编排系统提示词、用户提示词、助手提示词与原文标识的任意顺序",
    "Simple mode: only injects a system prompt (compatible with official system-prompt).": "默认简单模式：仅注入系统提示词（与官方 system-prompt 插件完全兼容）。",
    "System prompt": "系统提示词",
    "Enter your system prompt…": "请输入要注入的系统提示词…",
    "When request already has a system prompt": "当请求已有系统提示词时",
    "Keep original only (do not override)": "仅保留原系统提示词（不追加）",
    "Append after original (keeps prompt cache)": "追加到原系统提示词之后（推荐，保护 Prompt Cache）",
    "Prepend before original (New API style)": "前置到原系统提示词之前（New API 风格）",
    "Replace original system prompt completely (not recommended)": "完全替换原系统提示词（不推荐）",
    "Message Sequence": "消息编排顺序",
    "Drag cards or use up/down arrows to reorder. Place user/assistant prompts before the Original Messages marker to insert them between system prompt and user input, or after it to append/prefill.": "拖拽卡片左侧手柄或点击上下箭头即可自由调整顺序。将用户/助手提示词放到「原文标识」之前，即插入在系统提示词与原文之间；放到之后则追加到对话末尾（可用于 Prefill）。",
    "+ System": "+ 系统提示词",
    "+ User": "+ 用户提示词",
    "+ Assistant": "+ 助手提示词",
    "Presets:": "快捷模板：",
    "Few-shot / Ack before original": "系统 + 确认对话 + 原文",
    "Prefill assistant after original": "原文 + 助手预填",
    "Original System Prompt": "原系统提示词",
    "Original Messages": "原文标识",
    "Built-in marker": "内置标识",
    "Preserves the agent's original system prompt at this position. Toggle off to strip it.": "代表客户端原本的系统提示词；可自由调整顺序，关闭开关则移除原系统提示词。",
    "Represents the incoming conversation history & user input. Cannot be deleted; drag to position freely.": "代表客户端发来的原始对话消息流。不可删除，可自由拖拽位置，在其前后插入任意提示词。",
    "Keep": "保留",
    "Strip": "移除",
    "System": "系统",
    "User": "用户",
    "Assistant": "助手",
    "Label (optional)": "备注名（可选）",
    "Write prompt content…": "输入提示词内容…",
    "Move up": "上移",
    "Move down": "下移",
    "Drag to reorder": "拖拽排序",
    "Anthropic & Gemini note: all enabled System blocks are combined into the top-level system field in their relative order; Chat & Responses keep mid-conversation System blocks in place.": "协议说明：Anthropic 与 Gemini 的系统提示词块会按相对顺序汇总到顶层 system/systemInstruction 字段；OpenAI Chat 与 Responses 支持在对话任意位置原位保留 system 块。",
    "Live Preview & Raw JSON": "实时协议预览 & 原始 JSON",
    "Protocol preview": "协议输出预览",
    "Raw options JSON": "原始 Options JSON",
    "Sample original system prompt": "示例原系统提示词",
    "Sample original user message": "示例用户原文",
    "Unchanged (rule has no active prompt effect)": "未修改（当前规则无有效提示词变更）",
    "Apply JSON": "应用 JSON",
    "Copy JSON": "复制 JSON",
    "Copied!": "已复制！",
    "Invalid JSON: ": "JSON 格式错误：",
    "Reading settings…": "正在读取设置…",
    "Ready.": "已就绪。",
    "Preview mode (outside magpie): changes are kept in memory only.": "本地预览模式（非 Magpie 环境）：更改仅保存在当前页面内存中。",
    "Unsaved changes.": "有未保存的更改。",
    "No unsaved changes.": "所有更改均已保存。",
    "Saving…": "正在保存…",
    "Saved.": "保存成功，网关将在 1 秒内热生效。",
    "Save failed: ": "保存失败：",
    "Too frequent; please wait a moment and try again.": "保存过于频繁（Magpie 限流 1 秒/次），请稍后再试。",
    "Discard changes": "放弃修改",
    "Save changes": "保存更改",
    "All requests": "全部请求",
    "Simple": "简单",
    "Advanced": "高级",
    "Add": "添加",
    "Provider action: focused rule for ": "已定位供应商规则：",
    "Provider action: created new rule for ": "已为该供应商新建规则：",
    "At least one rule must remain.": "至少保留一条规则（可将其设为停用）。",
    "Show preview": "展开预览",
    "Hide preview": "收起预览",
    "Regex Replacements": "正则替换",
    "Find and replace text with regular expressions before sending upstream or when returning to the client. Scope can target custom prompts, original messages, all text, or specific entries.": "支持在发送到上游前或返回到客户端时执行正则查找替换，可自由选择自定义、原文、全部或指定条目生效。",
    "Add regex": "添加正则",
    "No regex rules yet. Click \"+ Add regex\" to rewrite outgoing requests or incoming responses.": "暂无正则规则，点击「+ 添加正则」即可配置发送前或返回时的正则替换。",
    "Response streaming note: non-streaming replies apply regex to the full response; streaming replies (SSE) apply regex per chunk in real time.": "流式说明：非流式回复会对完整返回内容执行正则；流式回复（SSE）按分片实时执行，跨分片拆分的长匹配在流式模式下可能无法完整命中。",
    "Regex": "正则",
    "regex active": "条正则启用",
    "Direction": "生效方向",
    "Outgoing to upstream (Request)": "发送到上游（请求）",
    "Returning to client (Response)": "返回到客户端（回复）",
    "Both (Request + Response)": "双向（发送 + 返回）",
    "To Upstream": "发送到上游",
    "To Client": "返回客户端",
    "Both": "双向",
    "Apply scope": "生效范围",
    "All (Original + Custom)": "全部（原文 + 自定义）",
    "Original only": "仅原文",
    "Custom only": "仅自定义",
    "Specific entries": "指定条目",
    "All response text": "全部回复正文",
    "Specific entries (Text / Thinking)": "指定条目（正文 / 思考内容）",
    "All (Original + Custom + Response)": "全部（原文 + 自定义 + 回复正文）",
    "Original + Response": "仅原文 + 回复正文",
    "Custom + Response": "仅自定义 + 回复正文",
    "Target entries": "指定生效条目",
    "Original entries": "原文条目",
    "Custom entries": "自定义条目",
    "Response entries": "返回条目",
    "Original Messages (All)": "原文对话（全部）",
    "Original · User messages": "原文 · 仅用户消息",
    "Original · Assistant messages": "原文 · 仅助手消息",
    "Custom System Prompt": "自定义系统提示词",
    "Response · Reply text": "返回 · 回复正文",
    "Response · Thinking / Reasoning": "返回 · 思考/推理内容",
    "No custom blocks in Advanced Orchestration yet.": "高级编排中暂无自定义条目。",
    "Select at least one target entry for this regex to take effect.": "请至少勾选一个生效条目，否则此正则不会生效。",
    "Find pattern (RegExp)": "查找正则（Pattern）",
    "Enter regular expression pattern…": "输入正则表达式（无需首尾斜杠）…",
    "Replace with": "替换为",
    "Replacement text (supports $1, $2, $& capture groups; leave empty to delete matches)…": "替换文本（支持 $1、$2、$& 等捕获组，留空表示删除匹配内容）…",
    "Invalid regex: ": "正则语法错误：",
    "Flag g: Global match": "g：全局替换所有匹配",
    "Flag i: Case-insensitive": "i：忽略大小写",
    "Flag m: Multiline (^ and $)": "m：多行模式（^/$ 匹配行首行尾）",
    "Flag s: Dot matches newline": "s：点号 . 匹配换行符",
    "Flag u: Unicode mode": "u：Unicode 模式",
    "Preview request": "发送预览",
    "Preview response": "返回预览",
    "Sample model response": "示例模型回复正文",
    "Sample thinking content (optional)": "示例思考/推理内容（可选）",
    "Unchanged (no active response regex matched)": "未修改（当前规则无生效的返回正则命中）",
    "disabled": "已停用",
  }

  function normalizeLang(value) {
    var lower = String(value || "").toLowerCase()
    if (lower.indexOf("zh") === 0) return "zh"
    return "en"
  }

  function detectInitialLang() {
    var host = globalThis.magpie
    if (host && host.theme && host.theme.lang) return normalizeLang(host.theme.lang)
    if (typeof navigator !== "undefined" && navigator.language) return normalizeLang(navigator.language)
    return "zh"
  }

  var lang = detectInitialLang()
  var listeners = []

  function applyTheme(theme) {
    if (!theme) return
    if (theme.lang) lang = normalizeLang(theme.lang)
    if (typeof document !== "undefined" && document.documentElement) {
      document.documentElement.lang = lang === "zh" ? "zh-CN" : "en"
      document.title = lang === "zh" ? "提示词工作室 · Prompt Studio" : "Prompt Studio"
    }
    for (var i = 0; i < listeners.length; i++) {
      try { listeners[i](lang) } catch (_) {}
    }
  }

  globalThis.PromptStudioI18n = {
    get lang() { return lang },
    setLang: function (next) {
      lang = normalizeLang(next)
      applyTheme({ lang: lang })
    },
    t: function (text) {
      return lang === "zh" ? (ZH[text] || text) : text
    },
    onChange: function (fn) {
      if (typeof fn === "function") listeners.push(fn)
    },
  }

  var host = globalThis.magpie
  if (host) {
    if (host.theme) applyTheme(host.theme)
    if (host.ready && typeof host.ready.then === "function") {
      host.ready.then(applyTheme).catch(function () {})
    }
    if (typeof host.onTheme === "function") host.onTheme(applyTheme)
  } else {
    applyTheme({ lang: lang })
  }
})()
