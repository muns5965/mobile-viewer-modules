// @module clien-check @version 261223.1 @api 1
// 클리앙 API 점검 모듈. 앱이 넘겨주는 ctx로만 앱과 통신한다 (비밀번호·쿠키·토큰을 다루지 않음).
(function() {
// 항목: [이름, 출처키, 찾을 문자열 목록(공백 무시)]
var CLIEN_API_CHECKS = [
  ['댓글 등록 param 구성', 'view', ['param:{comment:comment,images:[],articleRegister:articleRegister}']],
  ['답글: /comment/regist + reCommentSn', 'view', ['"reWrite"==mode&&(url=API_HOST+"/board/"+_this.env.boardCd+"/"+_this.env.boardSn+"/comment/regist")', '"reWrite"===mode&&(data.param.reCommentSn=commentSn)']],
  ['답글: 2레벨은 부모 번호 사용', 'view', ['commentReMentionOpen=function(commentSn,reCommentSn,reUserId)', '$("#comment_commentSn").val(reCommentSn)']],
  ['답글 멘션 형식 ｢@닉＊id＊님｣', 'view', ['"\\uff62@"+info.nick+"\\uff0a"+info.value+"\\uff0a\\ub2d8\\uff63 "']],
  ['댓글 수정: 원문 data-comment-modify', 'view', ['data-comment-modify']],
  ['댓글 수정: 이미지 data 속성', 'view', ['data("commentImgSn")', 'data("commentImgThumbSn")', 'data("commentImgOriSn")']],
  ['댓글 수정 주소', 'view', ['"/comment/update/"+commentSn']],
  ['댓글 삭제 주소', 'view', ['"/comment/delete/"+commentSn']],
  ['댓글 전체 조회 /comment?ps=999999', 'view', ['+"/comment",data={}', 'order:"date",po:0,ps:999999', 'commentTotalCount:$("#commentCount").val()']],
  ['댓글 총개수 #commentCount', 'page', ['id="commentCount"']],
  ['스크랩 여부: 팝업 new App의 scrapExists', 'scrap', ['scrapExists:']],
  ['토픽 필터 저장: PUT /board/topic-filter/park/preference', 'topic', ['API_HOST+"/board/topic-filter/park/preference",type:"PUT"', 'data:JSON.stringify({enabled:enabled,excludedMask:excludedMask})', '"X-CSRF-TOKEN":$("#topicFilterCsrf").val()']],
  ['토픽 필터 마스크: 전체 & ~보일토픽, data-topic-bit', 'topic', ['excludedMask=16122&~visibleMask', 'data("topic-bit")']],
  ['메모 저장: myUserMemo', 'view', ['"/mypage/memo/block/"+userId', 'myUserMemo:JSON.stringify']],
  ['메모 색상 값 1~5', 'page', ['value="1"checked="checked">', 'mColor01']],
  ['메모 팝업: 차단 필드 (popup/memo.js)', 'memojs', ['blockMessageYn:', 'blockArticleYn:', 'myUserMemo:JSON.stringify(params)']],
  ['스크랩: /scrap/{mode} + param{memo} (popup/scrap.js)', 'scrapjs', ['"/scrap/"+mode', 'param:JSON.stringify(', 'memo:_this.env.iptMemo.val()']],
  ['즐겨찾기 저장 형식', 'storage', ['API_HOST+"/myBookMarkPreference"', 'param:JSON.stringify(data)']],
  ['즐겨찾기 항목(seq/shortcut=seq+1)', 'ui', ['shortcut=isBookmarked+1', 'seq:isBookmarked', 'boardCd:boardCd', 'groupCd:groupCd']],
  ['이미지 업로드 F03', 'cimg', ['url:API_HOST+"/file/uploads"', 'params:{fileType:"F03"}']],
  ['이미지 업로드 응답 배열 전체 사용', 'cimg', ['app.env.images.push(response[0])', 'app.env.images.push(response[index])']],
  ['이미지 삭제 필드', 'cimg', ['API_HOST+"/file/delete"', 'fileType:"F03"', 'thumbSn:thumbSn', 'oriSn:oriSn', 'k:fileKey']],
  ['CSRF 헤더', 'csrfjs', ['setRequestHeader("X-CSRF-TOKEN",']],
  ['로그인 표시 IS_LOGIN / sessionUserId', 'page', ['IS_LOGIN=true;', 'sessionUserId="']],
  ['로그인 판정용 로그아웃 링크', 'page', ['/service/logout']],
  ['로그인: 기기쿠키 CL_DEVICE_{id} → deviceId', 'auth', ['clienCookie.get("CL_DEVICE_"+userId)', '$("#deviceId").val(userId.deviceId)']],
  ['로그인: 폼 POST /service/login (+Google OTP)', 'auth', ['BASE_URL+"/login"', 'API_HOST+"/auth/google/otp"']],
  ['로그인 허용 기기 등록', 'device', ['url:API_HOST+"/mypage/device/add"', 'clienCookie.get("CL_DEVICE_"+sessionUserId)']],
  ['메모 팝업 입력 요소 (앱이 읽는 이름)', 'memo', ['name="memo"', 'name="chk_color"', 'name="blockMessageYn"', 'name="blockArticleYn"']],
  ['스크랩 취소: POST /board/{cd}/{sn}/unscrap (261120v1 이후 코드 모양 변경 — 경로 문자열만 확인)', 'scrapjs', ["/unscrap"]],
  ['신고 창 주소 /popup/singo?boardCd&boardSn(&commentSn)', 'popup', ['this.singoPopup=function(boardCd,boardSn,commentSn)', 'boardCd="?boardCd\\x3d"+boardCd+"\\x26boardSn\\x3d"+boardSn', '"\\x26commentSn\\x3d"+commentSn', 'BASE_URL+"/popup/singo"+boardCd']],
  ['원본 이미지: 클릭 → imgOriPopup', 'view', ['*[data-role\\x3dattach-image]', 'e=$(this).attr("src").split("?")[0]', 'popup.imgOriPopup(width+20,height+']],
  ['원본 이미지 주소 /ori/imgView?imgUrl&subject', 'popup', ['imgUrl=API_HOST+"/ori/imgView?imgUrl\\x3d"+encodeURIComponent(imgUrl)+"\\x26subject\\x3d"+subject']],
  ['본문 이미지 축소본 ?scale=width:480', 'page', ['IMG_PARAMETER="?scale=width:480"']]
];
// clienApiCheck용 원본 이미지 실제 확인 (2026-10-22). 뷰어 loadOriginal이 기대는 것:
// 본문 축소본 740이 열리고, /ori/imgView가 토큰 주소를 주고, 그 주소가 원본 폭(data-img-width)으로 열림
function checkOriImage(page, fetchClien) {
  var names = ['원본 이미지: 본문 740 로드', '원본 이미지: imgView 토큰 주소', '원본 이미지: 토큰 주소 로드 = data-img-width'];
  var m = String(page || '').match(/<img[^>]*src="(https:\/\/edgio\.clien\.net\/[^"?]+)\?scale=[^"]*"[^>]*>/);
  if (!m) return Promise.resolve(names.map(function(n) { return { name: n, skip: true, why: '이미지 없는 글이라 확인 생략' }; }));
  var base = m[1], ow = +((m[0].match(/data-img-width="(\d+)"/) || [])[1] || 0), oh = +((m[0].match(/data-img-height="(\d+)"/) || [])[1] || 0);
  // data-img-width는 회전 전 폭. 세로 사진(EXIF 회전)은 브라우저 폭이 data-img-height와 같다 (2026-12-22 확인)
  var sameW = function(w, max) { return !ow || w === Math.min(max, ow) || (!!oh && w === Math.min(max, oh)); };
  var load = function(u) {
    return new Promise(function(res) {
      var im = new Image(), t = setTimeout(function() { res(0); }, 8000);
      im.onload = function() { clearTimeout(t); res(im.naturalWidth); };
      im.onerror = function() { clearTimeout(t); res(-1); };
      im.src = u;
    });
  };
  return Promise.all([
    load(base + '?scale=width:740'),
    fetchClien('/service/api/ori/imgView?imgUrl=' + encodeURIComponent(base) + '&subject=t').then(function(r) { return r.text(); }).catch(function() { return ''; })
  ]).then(function(a) {
    var w740 = a[0], tok = (String(a[1] || '').match(/id="imgUrl" src="([^"]+__token__=[^"]+)"/) || [])[1];
    var out = [
      { name: names[0], ok: w740 > 0 && sameW(w740, 740), why: '폭 ' + w740 + ' (원본 ' + (ow || '?') + ', -1 실패·0 시간 초과)' },
      { name: names[1], ok: !!tok, why: '응답 ' + String(a[1] || '').length + '자에 id="imgUrl"·__token__ 없음' }
    ];
    if (!tok) { out.push({ name: names[2], ok: false, why: '토큰 주소가 없어 확인 못 함' }); return out; }
    return load(tok.replace(/&amp;/g, '&')).then(function(w) {
      out.push({ name: names[2], ok: w > 0 && sameW(w, Infinity), why: '폭 ' + w + ' / data-img ' + (ow || '?') + 'x' + (oh || '?') });
      return out;
    });
  });
}

function clienApiCheck(ctx) {
  var state = ctx.state, fetchClien = ctx.fetchClien, getClienScriptVersion = ctx.getClienScriptVersion,
      parseDetail = ctx.parseDetail, parseMemoHtml = ctx.parseMemoHtml, parseScrapHtml = ctx.parseScrapHtml,
      parseAuthResponse = ctx.parseAuthResponse, safeLocalSet = ctx.safeLocalSet, APP_BUILD = ctx.APP_BUILD,
      hideClienChangeBanner = ctx.hideClienChangeBanner, parsePostList = ctx.parsePostList;
  var d = state.currentDetail;
  if (!d || !d.clienPath) { console.log('글을 하나 연 상태에서 실행하세요'); return; }
  var got = {};   // 묶음 파일 하나를 여러 항목이 같이 쓰므로 한 번만 받음
  var get = function(u) { return got[u] || (got[u] = fetchClien(u).then(function(r) { return r.text(); }).catch(function() { return ''; })); };
  var norm = function(t) { return String(t || '').replace(/\s+/g, ''); };
  ctx.setChecking(true);   // 점검 중 다시 받는 글 페이지(parseDetail)가 자동 점검을 또 걸지 않게
  return get(d.clienPath).then(function(page) {
    var ver = getClienScriptVersion(page);
    var src = function(re) { var m = page.match(re); return m ? m[1] : ''; };
    // 261016v1부터 묶음: view.js 등은 bundle/view-m.js, storage·ui·auth·popup 등은 bundle/common-m.js (2026-10-22 확인)
    var bView = src(/src="(\/service\/js\/bundle\/view-m\.js[^"]*)"/), bCommon = src(/src="(\/service\/js\/bundle\/common-m\.js[^"]*)"/);
    var urls = {
      view: src(/src="(\/service\/js\/(?:app_m\/pageJs|page\/board)\/view\.js[^"]*)"/) || bView,
      storage: src(/src="(\/service\/js\/common\/clien\.storage\.js[^"]*)"/) || bCommon,
      ui: src(/src="(\/service\/js\/app_m\/clien\.ui\.js[^"]*)"/) || bCommon,
      auth: src(/src="(\/service\/js\/common\/clien\.auth\.js[^"]*)"/) || bCommon,
      popup: src(/src="(\/service\/js\/common\/clien\.popup\.js[^"]*)"/) || bCommon,
      // 261218v1부터 기기 등록(/mypage/device/add) 코드가 글 페이지 안이 아니라 page/common/modal-device.js로 옮겨짐 (2026-12-18 확인, 로그인 상태에서만 실림)
      device: src(/src="(\/service\/js\/page\/common\/modal-device\.js[^"]*)"/)
    };
    // 댓글 이미지 업로드·삭제 코드: 261201v2부터 page/upload/comment-img.js(로그인 페이지) 또는 bundle/view-m.js(묶음)에 있음
    urls.cimg = src(/src="(\/service\/js\/page\/upload\/comment-img\.js[^"]*)"/) || bView;
    // 스크랩 팝업 HTML(scrapExists 확인)과 팝업이 부르는 scrap.js(요청 경로 확인)를 함께 받는다
    // 메모 팝업 HTML과, 261112v5부터 저장 코드가 들어 있는 popup/memo.js를 함께 받는다
    var memoPopup = get('/service/popup/memoInfo/' + encodeURIComponent(d.articleRegister || 'clien'));
    var memoPopupJs = memoPopup.then(function(h) {
      var m = String(h || '').match(/src="(\/service\/js\/page\/popup\/memo\.js[^"]*)"/);
      return m ? get(m[1]) : '';
    });
    var scrapPopup = '';
    var scrapPopupJs = get('/service/popup/scrap?boardCd=' + encodeURIComponent(d.boardCd) + '&boardSn=' + encodeURIComponent(d.boardSn)).then(function(h) {
      scrapPopup = h;
      var m = String(h || '').match(/src="(\/service\/js\/page\/popup\/scrap\.js[^"]*)"/);
      return m ? get(m[1]) : '';
    });
    return Promise.all([
      urls.view ? get(urls.view) : '', urls.storage ? get(urls.storage) : '', urls.ui ? get(urls.ui) : '',
      memoPopup,
      scrapPopupJs,
      urls.auth ? get(urls.auth) : '',
      get('/service/mypage/scrap'),
      urls.popup ? get(urls.popup) : '',
      get('/service/api/mypage/keyword'),
      get('/service/js/common/clien.topic-filter.js' + (ver ? '?' + ver : '')),
      get('/service/board/park'),
      memoPopupJs,
      urls.cimg ? get(urls.cimg) : '',
      urls.device ? get(urls.device) : '',
      bCommon ? get(bCommon) : ''
    ]).then(function(a) {
      var rawMemo = a[3], rawScrapList = a[6];
      var srcs = { page: norm(page), view: norm(a[0]), storage: norm(a[1]), ui: norm(a[2]), memo: norm(a[3]), memojs: norm(a[11]), scrap: norm(scrapPopup), scrapjs: norm(a[4]), auth: norm(a[5]), slist: norm(a[6]), popup: norm(a[7]), topic: norm(a[9]), cimg: norm(a[12]), device: norm(a[13]) || norm(page),
        csrfjs: norm(a[14]) + norm(page) };   // 헤더 붙이는 코드: 261222v2부터 common-m.js의 Layout, 그 전에는 글 페이지 인라인
      var fail = 0, lines = [];
      // 규칙·공지 같은 특수 게시판 글(2026-12-18 확인: /service/board/rule/…)은 view-m.js 묶음·댓글 이미지·메모 색상 UI가 없는 다른 구조다.
      // 이 글에서 점검하면 거짓 ❌/❓가 나므로, 두 신호(묶음·comment-img.js 없음 + 메모 색상 없음)가 모두 없으면 해당 항목만 건너뛴다.
      var special = !urls.cimg && !/mColor0[1-5]/.test(page);
      var partial = false;
      CLIEN_API_CHECKS.forEach(function(c) {
        if (special && (c[1] === 'cimg' || c[0] === '메모 색상 값 1~5')) {
          partial = true;
          lines.push('— ' + c[0] + ': 이 글(' + (d.boardCd || '?') + ')은 댓글·메모 UI가 없는 게시판이라 해당 없음 (모두의공원 글에서 확인)');
          return;
        }
        var hay = srcs[c[1]];
        if (!hay) { fail++; lines.push('❓ ' + c[0] + ' — ' + c[1] + ' 소스를 받지 못함'); return; }
        var miss = c[2].filter(function(n) { return hay.indexOf(norm(n)) < 0; });
        if (miss.length) { fail++; lines.push('❌ ' + c[0] + ' — 없음: ' + miss.join(' | ')); }
        else lines.push('✅ ' + c[0]);
      });
      // CSRF: 클리앙이 실제로 쓰는 토큰과 앱이 뽑는 토큰이 같은지. 261222v2부터 new Layout({csrfToken:'…'}), 그 전에는 인라인 setRequestHeader
      var clienTok = (page.match(/new\s+Layout\(\s*\{[^}]*?csrfToken\s*:\s*['"]([^'"]+)['"]/) || page.match(/"X-CSRF-TOKEN"\s*,\s*"([^"]+)"/) || [])[1] || '';
      var appTokDetail = ''; try { appTokDetail = parseDetail(page).csrf || ''; } catch (e) {}
      var appTokForm = (page.match(/name="_csrf"\s+value="([^"]+)"/) || [])[1] || '';
      var dyn = function(ok, name, why) { if (!ok) fail++; lines.push((ok ? '✅ ' : '❌ ') + name + (ok ? '' : ' — ' + why)); };
      dyn(!!clienTok && appTokDetail === clienTok, 'CSRF: 댓글·이미지용 토큰(parseDetail) = 클리앙 토큰', '앱:' + (appTokDetail ? appTokDetail.slice(0, 8) + '…' : '없음') + ' / 클리앙:' + (clienTok ? clienTok.slice(0, 8) + '…' : '없음'));
      dyn(!!clienTok && appTokForm === clienTok, 'CSRF: 메모·스크랩·로그아웃용 토큰(_csrf 폼) = 클리앙 토큰', '앱:' + (appTokForm ? appTokForm.slice(0, 8) + '…' : '없음') + ' / 클리앙:' + (clienTok ? clienTok.slice(0, 8) + '…' : '없음'));
      // 실제 읽기 (2026-10-15): 규격이 같아도 앱이 받은 페이지를 못 읽으면 실패
      var pd = null; try { pd = parseDetail(page); } catch (e) {}
      dyn(!!(pd && pd.title && String(pd.body || '').trim()), '본문 읽기: 제목·본문 (parseDetail)', '제목=' + (pd && pd.title ? '있음' : '없음') + ' / 본문=' + (pd && String(pd.body || '').trim() ? '있음' : '없음') + ' / 페이지 ' + String(page || '').length + '자');
      var pl = null; try { pl = parsePostList(a[10]).posts.filter(function(p) { return p.id && p.href && !p.deleted; }); } catch (e) {}
      dyn(!!(pl && pl.length), '목록 읽기: 모두의공원 글 수 (parsePostList)', '글 ' + (pl ? pl.length : '?') + '개 / 페이지 ' + String(a[10] || '').length + '자');
      // 메모 팝업: 앱 파서가 색상을 읽는지 (기본으로 하나는 선택돼 있음)
      var mp = null; try { mp = parseMemoHtml(rawMemo); } catch (e) {}
      dyn(!!(mp && /^mColor0[1-5]$/.test(mp.color)), '메모 팝업 파싱: 색상 읽기', '결과=' + JSON.stringify(mp));
      // 스크랩 목록: 스크랩이 있으면 앱 파서가 항목을 읽는지
      var sp = null; try { sp = parseScrapHtml(rawScrapList); } catch (e) {}
      var spItems = sp ? (sp.items || sp.scraps || sp.list || (Array.isArray(sp) ? sp : [])) : [];
      if (/class="[^"]*list_item/.test(rawScrapList || '')) dyn(spItems.length > 0, '스크랩 목록 파싱', '목록은 있는데 앱이 0개로 읽음');
      else lines.push('— 스크랩 목록 파싱: 스크랩이 없어 확인 생략');
      // 키워드 API: 앱이 쓰는 keywordYn(켜기/끄기)·blockKeyword·highlightKeyword가 있는지
      var kw = null; try { kw = JSON.parse(a[8]); } catch (e) {}
      dyn(!!(kw && (typeof kw.keywordYn === 'boolean' || kw.keywordYn === 'Y' || kw.keywordYn === 'N') && 'blockKeyword' in kw && 'highlightKeyword' in kw),
        '키워드 API: keywordYn·blockKeyword·highlightKeyword', '응답=' + String(a[8] || '').slice(0, 120));
      // 원본 이미지 (2026-10-22): 740 로드, imgView 토큰, 토큰 주소 실제 로드 (이미지 없는 글이면 생략)
      return checkOriImage(page, fetchClien).then(function(oi) {
      oi.forEach(function(x) { if (x.skip) lines.push('— ' + x.name + ': ' + x.why); else dyn(x.ok, x.name, x.why); });
      // 앱 로그인 판정(parseAuthResponse)의 아이디가 클리앙 sessionUserId와 같은지
      var sid = (page.match(/sessionUserId\s*=\s*"([^"]*)"/) || [])[1] || '';
      return parseAuthResponse({ ok: true, text: function() { return Promise.resolve(page); } }).then(function(auth) {
      var same = !!sid && auth && auth.userId === sid;
      if (!same) fail++;
      lines.push((same ? '✅ ' : '❌ ') + '앱 로그인 판정 아이디 = sessionUserId' + (same ? '' : ' — 앱:' + (auth && auth.userId) + ' / 클리앙:' + sid));
      var total = lines.filter(function(l) { return l.charAt(0) !== '—'; }).length;
      // 불일치 항목 이름(❌ 불일치, ❓ 소스를 받지 못함)을 저장: 자동 점검의 띠와, 같은 버전·빌드에서의 재표시에 사용
      var failNames = lines.filter(function(l) { var c = l.charAt(0); return c === '❌' || c === '❓'; }).map(function(l) { return l.slice(2).split(' — ')[0]; });
      ctx.setLast({ ver: ver, fails: failNames, total: total });
      if (ver) safeLocalSet('clien_js_ver_chk', JSON.stringify({ ver: ver, build: APP_BUILD, fails: failNames }));
      if (!fail && !partial) hideClienChangeBanner();   // 일부를 건너뛴 점검은 '전체 통과'로 치지 않음
      console.log('[clienApiCheck] 클리앙 스크립트 ' + (ver || '?') + ' / 통과 ' + (total - fail) + '/' + total + '\n' + lines.join('\n'));
      if (!fail && ver && !partial) { safeLocalSet('clien_js_ver_ok', ver); safeLocalSet('clien_js_ver_ok_build', APP_BUILD); console.log('기준 버전을 ' + ver + '(으)로 갱신'); }
      return fail ? '실패 ' + fail + '건' : (partial ? '통과 (일부 해당 없음 — 일반 글에서 다시 확인)' : '전체 통과');
      });
      });
    });
  }).then(function(v) { ctx.setChecking(false); return v; }, function(e) { ctx.setChecking(false); throw e; });
}
window.ClienModules.register('clien-check', { api: 1, version: '261223.1', run: clienApiCheck });
})();
