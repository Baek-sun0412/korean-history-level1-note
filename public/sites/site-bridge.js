(function () {
  var SITES = [
    { id: '01-prehistoric', code: '01', name: '선사·초기국가', file: '01-prehistoric.html' },
    { id: '02-three-kingdoms', code: '02', name: '삼국·남북국', file: '02-three-kingdoms.html' },
    { id: '03-goryeo', code: '03', name: '고려', file: '03-goryeo.html' },
    { id: '04-joseon-early', code: '04', name: '조선 전기', file: '04-joseon-early.html' },
    { id: '05-joseon-late', code: '05', name: '조선 후기', file: '05-joseon-late.html' },
    { id: '06-modern-transition', code: '06', name: '개항기·일제강점기', file: '06-modern-transition.html' },
    { id: '07-contemporary', code: '07', name: '현대사', file: '07-contemporary.html' },
  ]

  var currentScript = document.currentScript
  var eraKey = (currentScript && currentScript.getAttribute('data-era')) || 'default'
  var storageKey = 'hanneunggeom-site-state:' + eraKey

  // 1. Browser localStorage polyfill for Gemini Notebook's window.notebookAppApi
  if (!window.notebookAppApi) {
    window.notebookAppApi = {
      getAppState: function () {
        try {
          var raw = window.localStorage.getItem(storageKey)
          return Promise.resolve(raw ? JSON.parse(raw) : null)
        } catch (_err) {
          return Promise.resolve(null)
        }
      },
      setAppState: function (state) {
        try {
          window.localStorage.setItem(storageKey, JSON.stringify(state))
        } catch (_err) {
          // Ignore quota/private-mode errors gracefully
        }
        return Promise.resolve()
      },
      triggerFileDownload: function (opts) {
        try {
          var payload = opts && typeof opts.content === 'string' ? opts.content : ''
          var mime = (opts && opts.contentType) || 'text/plain;charset=utf-8'
          if (mime.indexOf('charset') === -1) mime += ';charset=utf-8'
          var filename = (opts && opts.filename) || 'study-report.txt'
          var needsBom = mime.indexOf('csv') !== -1 || mime.indexOf('text/') !== -1
          var blobParts = needsBom && payload.charCodeAt(0) !== 0xfeff ? ['\uFEFF', payload] : [payload]
          var blob = new Blob(blobParts, { type: mime })
          var url = URL.createObjectURL(blob)
          var a = document.createElement('a')
          a.href = url
          a.download = filename
          document.body.appendChild(a)
          a.click()
          a.remove()
          setTimeout(function () {
            URL.revokeObjectURL(url)
          }, 1000)
        } catch (_err) {
          // Ignore download failures gracefully
        }
        return Promise.resolve()
      },
      notifyAppReady: function () {
        return Promise.resolve()
      },
    }
  }

  // 2. Inject a lightweight top navigation bar to return to the main app & switch eras
  function mountReturnBar() {
    if (document.getElementById('hanneunggeom-return-bar')) return

    var idx = -1
    for (var i = 0; i < SITES.length; i++) {
      if (SITES[i].id === eraKey) {
        idx = i
        break
      }
    }
    var prevSite = idx > 0 ? SITES[idx - 1] : null
    var nextSite = idx >= 0 && idx < SITES.length - 1 ? SITES[idx + 1] : null

    var style = document.createElement('style')
    style.textContent =
      '#hanneunggeom-return-bar{' +
      'position:sticky;top:0;z-index:9999;' +
      'display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap;' +
      'padding:8px 14px;background:rgba(250,248,245,0.96);backdrop-filter:blur(8px);' +
      'border-bottom:1px solid #e6e0d6;color:#1c222b;' +
      'font-family:"Pretendard","Noto Sans KR",-apple-system,BlinkMacSystemFont,sans-serif;' +
      'font-size:13px;line-height:1.3;box-sizing:border-box;}' +
      '#hanneunggeom-return-bar a,#hanneunggeom-return-bar select{' +
      'font-family:inherit;font-size:12px;text-decoration:none;box-sizing:border-box;}' +
      '#hanneunggeom-return-bar .hg-home-btn{' +
      'display:inline-flex;align-items:center;gap:6px;padding:6px 11px;border-radius:8px;' +
      'background:#1d4e89;color:#ffffff;font-weight:700;white-space:nowrap;}' +
      '#hanneunggeom-return-bar .hg-home-btn:hover{background:#163d6b;}' +
      '#hanneunggeom-return-bar .hg-nav-group{' +
      'display:inline-flex;align-items:center;gap:6px;flex-wrap:nowrap;}' +
      '#hanneunggeom-return-bar .hg-era-select{' +
      'padding:5px 8px;border-radius:8px;border:1px solid #d5cdbf;background:#ffffff;color:#1c222b;font-weight:600;max-width:165px;}' +
      '#hanneunggeom-return-bar .hg-step-btn{' +
      'display:inline-flex;align-items:center;justify-content:center;padding:5px 9px;border-radius:8px;' +
      'border:1px solid #d5cdbf;background:#ffffff;color:#1c222b;font-weight:600;white-space:nowrap;}' +
      '#hanneunggeom-return-bar .hg-step-btn:hover{background:#f2eee6;}' +
      '#hanneunggeom-return-bar .hg-step-btn.disabled{opacity:0.4;pointer-events:none;}' +
      '@media (max-width:520px){#hanneunggeom-return-bar{padding:7px 10px;}' +
      '#hanneunggeom-return-bar .hg-home-label-full{display:none;}' +
      '#hanneunggeom-return-bar .hg-step-text{display:none;}}' +
      '@media print{#hanneunggeom-return-bar{display:none!important;}}'
    document.head.appendChild(style)

    var bar = document.createElement('nav')
    bar.id = 'hanneunggeom-return-bar'
    bar.setAttribute('aria-label', '한능검 1급 학습 노트 이동 바')

    var homeLink = document.createElement('a')
    homeLink.href = '../'
    homeLink.className = 'hg-home-btn'
    homeLink.innerHTML =
      '<span aria-hidden="true">←</span><span>학습 노트<span class="hg-home-label-full">로 돌아가기</span></span>'

    var navGroup = document.createElement('div')
    navGroup.className = 'hg-nav-group'

    var prevBtn = document.createElement('a')
    prevBtn.className = 'hg-step-btn' + (prevSite ? '' : ' disabled')
    prevBtn.href = prevSite ? './' + prevSite.file : '#'
    prevBtn.setAttribute('aria-label', '이전 시대 브리핑')
    prevBtn.innerHTML = '<span aria-hidden="true">‹</span><span class="hg-step-text"> 이전</span>'

    var select = document.createElement('select')
    select.className = 'hg-era-select'
    select.setAttribute('aria-label', '시대별 브리핑 사이트 전환')
    for (var j = 0; j < SITES.length; j++) {
      var opt = document.createElement('option')
      opt.value = './' + SITES[j].file
      opt.textContent = SITES[j].code + ' ' + SITES[j].name
      if (SITES[j].id === eraKey) opt.selected = true
      select.appendChild(opt)
    }
    select.addEventListener('change', function () {
      if (select.value) window.location.href = select.value
    })

    var nextBtn = document.createElement('a')
    nextBtn.className = 'hg-step-btn' + (nextSite ? '' : ' disabled')
    nextBtn.href = nextSite ? './' + nextSite.file : '#'
    nextBtn.setAttribute('aria-label', '다음 시대 브리핑')
    nextBtn.innerHTML = '<span class="hg-step-text">다음 </span><span aria-hidden="true">›</span>'

    navGroup.appendChild(prevBtn)
    navGroup.appendChild(select)
    navGroup.appendChild(nextBtn)

    bar.appendChild(homeLink)
    bar.appendChild(navGroup)

    if (document.body.firstChild) {
      document.body.insertBefore(bar, document.body.firstChild)
    } else {
      document.body.appendChild(bar)
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountReturnBar)
  } else {
    mountReturnBar()
  }
})()
