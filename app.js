(() => {
  const $ = (id) => document.getElementById(id);
  const tg = window.Telegram?.WebApp;

  if (tg) {
    try {
      tg.ready();
      tg.expand();
      tg.setHeaderColor?.("#07080a");
      tg.setBackgroundColor?.("#07080a");
    } catch (_) {}
  }

  const API_BASE = (new URLSearchParams(window.location.search).get("api") || "").replace(
    /\/+$/,
    ""
  );

  let clientId = "";
  try {
    clientId = localStorage.getItem("serega_ep6_cid") || "";
    if (!clientId) {
      clientId = "u_" + Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
      localStorage.setItem("serega_ep6_cid", clientId);
    }
  } catch (_) {
    clientId = "u_" + Math.random().toString(36).slice(2, 11);
  }

  // Полная карта 6 интерактивных сценариев (1 бесплатный + 5 за 99 ₽; в каждом 2 выбора × 5 видеосцен)
  const SCENARIOS = [
    {
      num: 1,
      id: "sc1",
      title: "Ночной перехват",
      free: true,
      poster: "./media/thumbs/s1_a1.jpg",
      idleClip: "./media/idle_marina.mp4",
      hook: "Марина вызвала к бате медфургон из пансионата. У Серёги и Макса есть десять минут до вывоза.",
      question: "Машина пансионата уже едет к дому деда. Какой ход сделает Серёга?",
      summaryAfter:
        "Макс нашёл на доверенности свежую печать: Марина уже взяла два миллиона задатка за квартиру бати!",
      choiceA: {
        key: "sc1_a",
        title: "Перекрыть двор на «Урале»",
        sub: "Срезать гаражами с Максом и встать поперёк медфургона",
        thumb: "./media/thumbs/s1_a1.jpg",
        clips: ["s1_a1", "s1_a2", "s1_3", "s1_4", "s1_5"],
      },
      choiceB: {
        key: "sc1_b",
        title: "Набрать деда и закрыть засов",
        sub: "Предупредить Петра Иваныча не открывать дверь изнутри",
        thumb: "./media/thumbs/s1_b1.jpg",
        clips: ["s1_b1", "s1_b2", "s1_3", "s1_4", "s1_5"],
      },
    },
    {
      num: 2,
      id: "sc2",
      title: "Липовый диагноз",
      free: false,
      poster: "./media/thumbs/s2_b1.jpg",
      idleClip: "./media/idle_climax.mp4",
      hook: "Врач пансионата ждёт в прихожей, а Марина трясёт доверенностью на продажу квартиры.",
      question: "Врач требует собирать вещи деда. Как Серёга сорвёт госпитализацию?",
      summaryAfter:
        "Врач отказался участвовать в афере, но из буфета пропал паспорт деда, а трассу Андрея замело до утра!",
      choiceA: {
        key: "sc2_a",
        title: "Проверить память деда при враче",
        sub: "Показать счета и заказы воды, разбив ложь про деменцию",
        thumb: "./media/thumbs/s2_a1.jpg",
        clips: ["s2_a1", "s2_a2", "s2_3", "s2_4", "s2_5"],
      },
      choiceB: {
        key: "sc2_b",
        title: "Включить камеру и назвать статью",
        sub: "Записать бейдж врача и предупредить о прокуратуре",
        thumb: "./media/thumbs/s2_b1.jpg",
        clips: ["s2_b1", "s2_b2", "s2_3", "s2_4", "s2_5"],
      },
    },
    {
      num: 3,
      id: "sc3",
      title: "Тайна тридцати тысяч",
      free: false,
      poster: "./media/thumbs/s3_b1.jpg",
      idleClip: "./media/idle_climax.mp4",
      hook: "До утренней сделки перекупщика нужны железные улики подлога Марины.",
      question: "Где Серёга и Макс найдут главную улику против доверенности?",
      summaryAfter:
        "Подделка подписи доказана! В соседнем квартале ещё горит свет в офисе перекупщика Аркадия, где сидит Марина.",
      choiceA: {
        key: "sc3_a",
        title: "Осмотреть аптечку и переводы",
        sub: "Проверить, куда уходили по 30 тысяч Андрея на лекарства",
        thumb: "./media/thumbs/s3_a1.jpg",
        clips: ["s3_a1", "s3_a2", "s3_3", "s3_4", "s3_5"],
      },
      choiceB: {
        key: "sc3_b",
        title: "Открыть тайник в коляске «Урала»",
        sub: "Забрать у Мастера в гараже спрятанную кожаную папку деда",
        thumb: "./media/thumbs/s3_b1.jpg",
        clips: ["s3_b1", "s3_b2", "s3_3", "s3_4", "s3_5"],
      },
    },
    {
      num: 4,
      id: "sc4",
      title: "Капкан у перекупщика",
      free: false,
      poster: "./media/thumbs/s4_a1.jpg",
      idleClip: "./media/idle_climax.mp4",
      hook: "Риелтор Аркадий уже выложил на стол пачку наличных за квартиру Петра Иваныча.",
      question: "Марина готовится подписать акт наличных. Как сорвать сделку?",
      summaryAfter:
        "Аркадий отменил выплату и пригрозил Марине двойной неустойкой! В панике она мчится на такси к отцу.",
      choiceA: {
        key: "sc4_a",
        title: "Прижать перекупщика с Максом",
        sub: "Объявить Аркадию о покупке жилья по рисованной подписи",
        thumb: "./media/thumbs/s4_a1.jpg",
        clips: ["s4_a1", "s4_a2", "s4_3", "s4_4", "s4_5"],
      },
      choiceB: {
        key: "sc4_b",
        title: "Выложить справку и письмо деда",
        sub: "Сравнить подлинный почерк бати прямо под лампой",
        thumb: "./media/thumbs/s4_b1.jpg",
        clips: ["s4_b1", "s4_b2", "s4_3", "s4_4", "s4_5"],
      },
    },
    {
      num: 5,
      id: "sc5",
      title: "Ночной натиск",
      free: false,
      poster: "./media/thumbs/s5_3.jpg",
      idleClip: "./media/idle_climax.mp4",
      hook: "Марина летит к отцу выбивать дарственную слезами, пока Андрей прорывается сквозь буран.",
      question: "Надо опередить такси Марины. Какой план выберет Серёга?",
      summaryAfter:
        "Дед отказался подписывать дарственную, а на лестнице уже звучат тяжёлые шаги с ночной трассы!",
      choiceA: {
        key: "sc5_a",
        title: "Первым подготовить деда",
        sub: "Раскрыть Петру Иванычу правду об авансе до её приезда",
        thumb: "./media/thumbs/s5_a1.jpg",
        clips: ["s5_a1", "s5_a2", "s5_3", "s5_4", "s5_5"],
      },
      choiceB: {
        key: "sc5_b",
        title: "Встретить у подъезда участкового",
        sub: "Передать майору снимки подделки и подняться вместе",
        thumb: "./media/thumbs/s5_b1.jpg",
        clips: ["s5_b1", "s5_b2", "s5_3", "s5_4", "s5_5"],
      },
    },
    {
      num: 6,
      id: "sc6",
      title: "Пять литров и два шлема",
      free: false,
      poster: "./media/thumbs/s6_3.jpg",
      idleClip: "./media/idle_reunion.mp4",
      hook: "Финал сезона: возвращение сына Андрея с вахты и судьба Марины.",
      question: "Вся семья и улики в сборе. Какую точку поставим в финале сезона?",
      summaryAfter:
        "Паспорт и ключи возвращены, Андрей вернулся к отцу с водой и двумя шлемами, а Серёга стал родным человеком в доме!",
      choiceA: {
        key: "sc6_a",
        title: "Оформить по закону с участковым",
        sub: "Зафиксировать подделку подписи и забрать ключи Марины",
        thumb: "./media/thumbs/s6_a1.jpg",
        clips: ["s6_a1", "s6_a2", "s6_3", "s6_4", "s6_5"],
      },
      choiceB: {
        key: "sc6_b",
        title: "Забрать паспорт без протокола",
        sub: "Вернуть бумаги отцу и выставить Марину разбираться с долгом",
        thumb: "./media/thumbs/s6_b1.jpg",
        clips: ["s6_b1", "s6_b2", "s6_3", "s6_4", "s6_5"],
      },
    },
  ];

  let completedPaths = {};
  try {
    completedPaths = JSON.parse(localStorage.getItem("serega_ep6_done") || "{}");
  } catch (_) {}

  function markPathDone(pathKey) {
    completedPaths[pathKey] = true;
    try {
      localStorage.setItem("serega_ep6_done", JSON.stringify(completedPaths));
    } catch (_) {}
  }

  const videos = [$("videoA"), $("videoB")];
  let activeIdx = 0;
  let muted = false;
  let gesturesUnlocked = false;
  let currentScenarioIdx = 0; // 0..5
  let currentBranchSide = "A"; // "A" | "B"
  let activeQueue = []; // list of 5 clip URLs
  let queuePos = 0;
  let pendingTargetScenarioIdx = 1;
  let pendingYkId = "";
  try {
    pendingYkId = localStorage.getItem("serega_ep6_yk_pid") || "";
  } catch (_) {}

  const appState = {
    unlocked: false,
    starsPrice: 55,
    rubPrice: 99,
    hasStarsBot: false,
    hasYookassa: false,
    demoUnlock: true,
    botUsername: "",
    publicUrl: window.location.origin,
    votesByScenario: {},
  };

  function haptic(type = "medium") {
    try {
      tg?.HapticFeedback?.impactOccurred?.(type);
      if (navigator.vibrate) navigator.vibrate(type === "heavy" ? 26 : 13);
    } catch (_) {}
  }

  function unlockVideoElementsInGesture(standbyIdx) {
    if (gesturesUnlocked) return;
    gesturesUnlocked = true;
    const other = videos[1 - standbyIdx];
    try {
      other.muted = true;
      const p = other.play();
      if (p && p.then) {
        p.then(() => {
          other.pause();
          other.muted = muted;
        }).catch(() => {
          other.muted = muted;
        });
      }
    } catch (_) {}
  }

  async function apiPost(path, body = {}) {
    const r = await fetch(`${API_BASE}${path}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...body,
        clientId,
        initData: tg?.initData || "",
      }),
    });
    return r.json();
  }

  function updatePayUi() {
    $("payRubBtnText").textContent = `Открыть все 5 сценариев за ${appState.rubPrice} ₽ (СБП / карта)`;
    $("payStarsBtnText").textContent = `Оплатить ${appState.starsPrice} Telegram Stars`;
    $("payDemoTestBtn").hidden = !appState.demoUnlock;

    const banner = $("hubUnlockBanner");
    if (appState.unlocked) {
      banner.classList.add("is-unlocked");
      $("bundleBannerTitle").textContent = "Пакет открыт: доступны все 6 сценариев!";
      $("bundleBannerPill").textContent = "Открыто";
      $("hubSubStatus").textContent = "Все 6 сценариев и 12 сюжетных путей разблокированы";
    } else {
      banner.classList.remove("is-unlocked");
      $("bundleBannerTitle").textContent = `Открыть сразу все 5 сценариев — ${appState.rubPrice} ₽`;
      $("bundleBannerPill").textContent = `${appState.rubPrice} ₽`;
      $("hubSubStatus").textContent = `1-й сценарий бесплатно · Сценарии 2–6 в пакете за ${appState.rubPrice} ₽`;
    }
  }

  async function syncServerState() {
    try {
      const qs = new URLSearchParams({
        clientId,
        initData: tg?.initData || "",
      });
      const r = await fetch(`${API_BASE}/api/state?${qs.toString()}`);
      const d = await r.json();
      if (d.ok) {
        Object.assign(appState, d);
        updatePayUi();
      }
      if (pendingYkId && !appState.unlocked) {
        const chk = await apiPost("/api/yookassa/check", { paymentId: pendingYkId });
        if (chk.paid) {
          try {
            localStorage.removeItem("serega_ep6_yk_pid");
          } catch (_) {}
          pendingYkId = "";
          appState.unlocked = true;
          updatePayUi();
          openScenarioChoice(pendingTargetScenarioIdx);
        }
      }
    } catch (_) {
      updatePayUi();
    }
  }

  function pluralVotes(n) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return `${n} голос`;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} голоса`;
    return `${n} голосов`;
  }

  const SCREENS = ["startScreen", "choiceScreen", "hubScreen", "endScreen", "paySheet"];

  function hideScreens() {
    for (const id of SCREENS) $(id).hidden = true;
    $("playbackBar").hidden = true;
    $("storyBars").hidden = true;
  }

  function setSegmentBars(activeIndex, pctInsideActive) {
    for (let i = 0; i < 5; i++) {
      const el = $(`segFill${i}`);
      if (i < activeIndex) el.style.width = "100%";
      else if (i > activeIndex) el.style.width = "0%";
      else el.style.width = `${Math.max(0, Math.min(100, pctInsideActive))}%`;
    }
  }

  function preloadClip(src) {
    const standby = videos[1 - activeIdx];
    if (standby.getAttribute("data-clip") !== src) {
      standby.setAttribute("data-clip", src);
      standby.src = src;
      try {
        standby.load();
      } catch (_) {}
    }
  }

  function playSingleClip(src, opts = {}) {
    const {
      loop = false,
      preloadNext = null,
      onEnded = null,
      onNextTap = null,
      onPrevTap = null,
      nextLabel = "Дальше",
      badge = null,
      segmentIdx = null,
    } = opts;

    if (badge) $("stageBadgeText").textContent = badge;

    const prev = videos[activeIdx];
    const nextIdx = 1 - activeIdx;
    const next = videos[nextIdx];

    unlockVideoElementsInGesture(nextIdx);

    prev.ontimeupdate = null;
    prev.onended = null;
    prev.onplaying = null;

    if (next.getAttribute("data-clip") !== src) {
      next.setAttribute("data-clip", src);
      next.src = src;
    }

    next.loop = loop;
    next.muted = muted;
    try {
      if (next.readyState >= 1) next.currentTime = 0;
    } catch (_) {}

    if (!loop) {
      $("progressFill").style.width = "0%";
      $("playbackBar").hidden = false;
      $("singleProgressTrack").hidden = segmentIdx !== null;
      $("storyBars").hidden = segmentIdx === null;
      if (segmentIdx !== null) setSegmentBars(segmentIdx, 0);

      $("prevPieceBtn").hidden = !onPrevTap;
      $("prevPieceBtn").onclick = () => {
        $("videoLoader").hidden = true;
        if (onPrevTap) onPrevTap();
      };
      $("nextPieceLabel").textContent = nextLabel;
      $("nextPieceBtn").onclick = () => {
        $("videoLoader").hidden = true;
        if (onNextTap) onNextTap();
      };
    }

    $("videoLoader").hidden = loop || next.readyState >= 3;

    let switched = false;
    const revealActive = () => {
      if (switched) return;
      switched = true;
      $("videoLoader").hidden = true;
      next.classList.add("is-active");
      prev.classList.remove("is-active");
      setTimeout(() => {
        try {
          prev.pause();
        } catch (_) {}
      }, 110);
      activeIdx = nextIdx;
      if (preloadNext) {
        setTimeout(() => preloadClip(preloadNext), 140);
      }
    };

    next.onplaying = revealActive;
    next.onloadeddata = () => {
      if (loop) revealActive();
    };

    next.ontimeupdate = () => {
      if (next.currentTime > 0.01) revealActive();
      if (!loop && next.duration) {
        const pct = Math.min(100, (next.currentTime / next.duration) * 100);
        if (segmentIdx !== null) setSegmentBars(segmentIdx, pct);
        else $("progressFill").style.width = `${pct}%`;
      }
    };

    next.onended = () => {
      $("videoLoader").hidden = true;
      if (!loop && onEnded) onEnded();
    };

    try {
      const p = next.play();
      if (p && p.catch) {
        p.catch(() => {
          muted = true;
          syncMuteUi();
          next.play().then(revealActive).catch(revealActive);
        });
      }
    } catch (_) {
      revealActive();
    }
  }

  function syncMuteUi() {
    $("iconSoundOn").hidden = muted;
    $("iconSoundOff").hidden = !muted;
    videos.forEach((v) => {
      v.muted = muted;
    });
  }

  $("muteBtn").onclick = () => {
    muted = !muted;
    syncMuteUi();
  };

  // ШАГ 0: Входной мост из финала 5-й серии -> Выбор Сценария 1
  function startFromBridge() {
    currentScenarioIdx = 0;
    hideScreens();
    haptic("light");
    apiPost("/api/event", { event: "start_play" }).catch(() => {});
    playSingleClip("./media/ep5_bridge.mp4", {
      badge: "Связка с 5-й серией",
      preloadNext: SCENARIOS[0].idleClip,
      nextLabel: "К выбору",
      onNextTap: () => openScenarioChoice(0),
      onEnded: () => openScenarioChoice(0),
    });
  }

  // Открыть экран выбора ветки А или Б для сценария idx (0..5)
  function openScenarioChoice(idx) {
    const sc = SCENARIOS[idx];
    if (!sc.free && !appState.unlocked) {
      pendingTargetScenarioIdx = idx;
      openPaySheet();
      return;
    }

    currentScenarioIdx = idx;
    hideScreens();
    $("videoLoader").hidden = true;
    haptic("medium");

    $("choiceScenarioTag").textContent = sc.free
      ? `Сценарий ${sc.num} из 6 · Бесплатно`
      : `Сценарий ${sc.num} из 6 · ${sc.title}`;
    $("choiceQuestionTitle").textContent = sc.question;

    $("choiceImgA").src = sc.choiceA.thumb;
    $("choiceTitleA").textContent = sc.choiceA.title;
    $("choiceSubA").textContent = sc.choiceA.sub;

    $("choiceImgB").src = sc.choiceB.thumb;
    $("choiceTitleB").textContent = sc.choiceB.title;
    $("choiceSubB").textContent = sc.choiceB.sub;

    $("choiceScreen").hidden = false;
    playSingleClip(sc.idleClip, {
      loop: true,
      badge: `Сценарий ${sc.num} · ${sc.title}`,
      preloadNext: `./media/clips/${sc.choiceA.clips[0]}.mp4`,
    });
  }

  // Запуск выбранной ветки из 5 последовательных кусочков!
  function startBranch5Clips(side) {
    const sc = SCENARIOS[currentScenarioIdx];
    currentBranchSide = side;
    const branch = side === "A" ? sc.choiceA : sc.choiceB;

    hideScreens();
    haptic("medium");

    apiPost("/api/vote", { choice: branch.key })
      .then((d) => {
        if (d.votesByScenario) appState.votesByScenario = d.votesByScenario;
      })
      .catch(() => {});

    activeQueue = branch.clips.map((cid) => `./media/clips/${cid}.mp4`);
    queuePos = 0;
    playQueuePiece(0);
  }

  function playQueuePiece(pos) {
    const sc = SCENARIOS[currentScenarioIdx];
    queuePos = pos;
    const isLast = pos >= activeQueue.length - 1;
    const nextSrc = !isLast ? activeQueue[pos + 1] : sc.idleClip;

    const advance = () => {
      if (!isLast) {
        playQueuePiece(pos + 1);
      } else {
        const branch = currentBranchSide === "A" ? sc.choiceA : sc.choiceB;
        markPathDone(branch.key);
        showScenarioEnd();
      }
    };

    playSingleClip(activeQueue[pos], {
      badge: `Сценарий ${sc.num} · Сцена ${pos + 1} из 5`,
      segmentIdx: pos,
      preloadNext: nextSrc,
      nextLabel: isLast ? "К развязке" : `Сцена ${pos + 2}/5`,
      onPrevTap: pos > 0 ? () => playQueuePiece(pos - 1) : null,
      onNextTap: advance,
      onEnded: advance,
    });
  }

  function showScenarioEnd() {
    const sc = SCENARIOS[currentScenarioIdx];
    hideScreens();
    $("videoLoader").hidden = true;
    playSingleClip(sc.idleClip, {
      loop: true,
      badge: `Сценарий ${sc.num} завершён`,
    });

    $("endTitle").textContent =
      sc.num === 6 ? "Финал сезона пройден!" : `Сценарий ${sc.num} «${sc.title}» пройден!`;
    $("endSubtitle").textContent = sc.summaryAfter;

    const v = appState.votesByScenario?.[sc.id] || { aPct: 68, bPct: 32, total: 500 };
    $("voteNameA").textContent = sc.choiceA.title;
    $("voteNameB").textContent = sc.choiceB.title;
    $("pctA").textContent = `${v.aPct}%`;
    $("pctB").textContent = `${v.bPct}%`;
    $("barA").style.width = `${v.aPct}%`;
    $("voteTotalLabel").textContent = pluralVotes(v.total || 500);

    const otherSide = currentBranchSide === "A" ? sc.choiceB : sc.choiceA;
    $("tryOtherPathText").textContent = `Второй путь: «${otherSide.title}» (5 сцен)`;

    if (sc.num < 6) {
      const nextSc = SCENARIOS[currentScenarioIdx + 1];
      if (appState.unlocked) {
        $("nextScenarioBtnText").textContent = `Включить Сценарий ${nextSc.num}: «${nextSc.title}» →`;
      } else {
        $("nextScenarioBtnText").textContent = `Открыть следующие 5 сценариев за ${appState.rubPrice} ₽`;
      }
    } else {
      $("nextScenarioBtnText").textContent = "Поделиться сериалом в Telegram";
    }

    $("endScreen").hidden = false;
  }

  // КАРТА ВСЕХ 6 СЦЕНАРИЕВ
  function renderHub() {
    updatePayUi();
    const wrap = $("scenariosList");
    wrap.innerHTML = "";

    SCENARIOS.forEach((sc, idx) => {
      const doneA = Boolean(completedPaths[sc.choiceA.key]);
      const doneB = Boolean(completedPaths[sc.choiceB.key]);
      const doneCnt = (doneA ? 1 : 0) + (doneB ? 1 : 0);
      const isAccessible = sc.free || appState.unlocked;

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `scenario-row${idx === currentScenarioIdx ? " is-active-sc" : ""}`;

      let pillClass = isAccessible ? "is-free" : "is-locked";
      let pillText = sc.free
        ? "Бесплатно"
        : isAccessible
        ? "Открыто"
        : `В пакете ${appState.rubPrice} ₽`;
      if (doneCnt > 0) {
        pillClass = "is-free";
        pillText = `Пройдено ${doneCnt}/2`;
      }

      btn.innerHTML = `
        <img class="sc-thumb" src="${sc.poster}" alt="${sc.title}">
        <div class="sc-info">
          <div class="sc-top-line">
            <span class="sc-num">СЦЕНАРИЙ ${sc.num}</span>
            <span class="sc-pill ${pillClass}">${pillText}</span>
          </div>
          <strong>${sc.title}</strong>
          <p>${sc.hook}</p>
          <span class="sc-meta">2 сюжетных выбора · по 5 видеосцен в каждом</span>
        </div>
      `;

      btn.onclick = () => {
        if (isAccessible) {
          if (idx === 0 && doneCnt === 0) startFromBridge();
          else openScenarioChoice(idx);
        } else {
          pendingTargetScenarioIdx = idx;
          openPaySheet();
        }
      };

      wrap.appendChild(btn);
    });
  }

  function openHub() {
    try {
      videos[activeIdx].pause();
    } catch (_) {}
    renderHub();
    $("hubScreen").hidden = false;
    haptic("light");
  }

  function openPaySheet() {
    updatePayUi();
    $("payError").hidden = true;
    $("paySheet").hidden = false;
    haptic("light");
  }

  $("openHubTopBtn").onclick = openHub;
  $("openHubStartBtn").onclick = openHub;
  $("openHubEndBtn").onclick = openHub;

  $("closeHubBtn").onclick = () => {
    $("hubScreen").hidden = true;
    try {
      videos[activeIdx].play().catch(() => {});
    } catch (_) {}
  };

  $("hubUnlockBanner").onclick = () => {
    if (!appState.unlocked) {
      pendingTargetScenarioIdx = 1;
      openPaySheet();
    } else {
      openScenarioChoice(1);
    }
  };

  $("closeSheetBtn").onclick = () => {
    $("paySheet").hidden = true;
  };

  // Оплата 99 ₽ ЮKassa / СБП
  $("payRubBtn").onclick = async () => {
    $("payError").hidden = true;
    try {
      const d = await apiPost("/api/yookassa/create", {});
      if (!d.ok || !d.confirmationUrl) {
        $("payError").textContent =
          d.error || "Для реального СБП укажи ключи ЮKassa в /bot-setup или открой тест 0 ₽ ниже.";
        $("payError").hidden = false;
        return;
      }
      pendingYkId = d.paymentId;
      try {
        localStorage.setItem("serega_ep6_yk_pid", pendingYkId);
      } catch (_) {}
      window.location.href = d.confirmationUrl;
    } catch (_) {
      $("payError").textContent = "Используй оплату Stars или кнопку тестового открытия (0 ₽) ниже.";
      $("payError").hidden = false;
    }
  };

  // Оплата Telegram Stars (XTR)
  $("payStarsRealBtn").onclick = async () => {
    $("payError").hidden = true;
    try {
      const d = await apiPost("/api/create-stars-invoice", {});
      if (!d.ok) {
        $("payError").textContent = d.error || "Используй тестовое открытие ниже.";
        $("payError").hidden = false;
        return;
      }
      if (tg?.openInvoice) {
        tg.openInvoice(d.invoiceUrl, (status) => {
          if (status === "paid") {
            appState.unlocked = true;
            updatePayUi();
            $("paySheet").hidden = true;
            openScenarioChoice(pendingTargetScenarioIdx);
          }
        });
      } else {
        window.open(d.invoiceUrl, "_blank");
      }
    } catch (_) {
      $("payError").textContent = "Ошибка связи с Telegram Stars. Нажми тест 0 ₽ ниже.";
      $("payError").hidden = false;
    }
  };

  // Тестовое открытие всех 5 сценариев (0 ₽)
  $("payDemoTestBtn").onclick = async () => {
    try {
      const d = await apiPost("/api/demo-unlock", {});
      if (d.votesByScenario) appState.votesByScenario = d.votesByScenario;
    } catch (_) {}
    appState.unlocked = true;
    updatePayUi();
    $("paySheet").hidden = true;
    openScenarioChoice(pendingTargetScenarioIdx);
  };

  $("nextScenarioBtn").onclick = () => {
    const sc = SCENARIOS[currentScenarioIdx];
    if (sc.num < 6) {
      pendingTargetScenarioIdx = currentScenarioIdx + 1;
      if (appState.unlocked) {
        openScenarioChoice(currentScenarioIdx + 1);
      } else {
        openPaySheet();
      }
    } else {
      const shareTarget = appState.botUsername
        ? `https://t.me/${appState.botUsername}`
        : appState.publicUrl || window.location.href;
      const text =
        "Интерактивный сериал «Курьер Серёга · Пять литров» — 6 сценариев и выборы прямо на видео!";
      const url = `https://t.me/share/url?url=${encodeURIComponent(shareTarget)}&text=${encodeURIComponent(text)}`;
      if (tg?.openTelegramLink) tg.openTelegramLink(url);
      else window.open(url, "_blank");
    }
  };

  $("tryOtherPathBtn").onclick = () => {
    const nextSide = currentBranchSide === "A" ? "B" : "A";
    startBranch5Clips(nextSide);
  };

  $("playStartBtn").onclick = () => startFromBridge();
  $("choosePathABtn").onclick = () => startBranch5Clips("A");
  $("choosePathBBtn").onclick = () => startBranch5Clips("B");

  preloadClip("./media/ep5_bridge.mp4");
  syncServerState();
})();
