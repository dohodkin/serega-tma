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

  const API_BASE = (new URLSearchParams(window.location.search).get("api") || "").replace(/\/+$/, "");

  const CLIPS = {
    ep5Bridge: "./media/ep5_bridge.mp4",
    idleMarina: "./media/idle_marina.mp4",
    branchA: "./media/branch_a_free.mp4",
    branchB: "./media/branch_b_free.mp4",
    idleClimax: "./media/idle_climax.mp4",
    finaleFree: "./media/finale_free.mp4",
    finaleVip: "./media/finale_vip.mp4",
    idleReunion: "./media/idle_reunion.mp4",
  };

  const videos = [$("videoA"), $("videoB")];
  let activeIdx = 0;
  let muted = false;
  let timer1 = null;
  let currentBranch = "ural";
  let gesturesUnlocked = false;
  let pendingYkId = "";
  try {
    pendingYkId = localStorage.getItem("serega_ep6_yk_pid") || "";
  } catch (_) {}

  const appState = {
    unlocked: false,
    starsPrice: 35,
    rubPrice: 59,
    hasStarsBot: false,
    hasYookassa: false,
    demoUnlock: true,
    botUsername: "",
    publicUrl: window.location.origin,
    votes: { ural: 320, police: 129, uralPct: 71, policePct: 29 },
  };

  function haptic(type = "medium") {
    try {
      tg?.HapticFeedback?.impactOccurred?.(type);
      if (navigator.vibrate) navigator.vibrate(type === "heavy" ? 28 : 14);
    } catch (_) {}
  }

  // Unlock BOTH <video> elements inside the user's first tap gesture for iOS Safari / Telegram WKWebView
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
    $("starsPriceLabel").textContent = appState.unlocked ? "Открыто" : String(appState.starsPrice);
    $("payStarsBtnText").textContent = `Открыть за ${appState.starsPrice} Telegram Stars`;
    $("payRubBtnText").textContent = `Оплатить ${appState.rubPrice} ₽ по СБП / карте`;
    $("payRubBtn").hidden = !appState.hasYookassa;
    $("payDemoTestBtn").hidden = !appState.demoUnlock;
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
        renderVotes(appState.votes);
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
          playVipFinale();
        }
      }
    } catch (_) {}
  }

  function pluralVotes(n) {
    const m10 = n % 10;
    const m100 = n % 100;
    if (m10 === 1 && m100 !== 11) return `${n} голос`;
    if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return `${n} голоса`;
    return `${n} голосов`;
  }

  function renderVotes(v) {
    if (!v) return;
    appState.votes = v;
    $("pctUral").textContent = `${v.uralPct}%`;
    $("pctPolice").textContent = `${v.policePct}%`;
    $("barUral").style.width = `${v.uralPct}%`;
    const total = v.ural + v.police;
    $("voteTotalLabel").textContent = pluralVotes(total);
  }

  const SCREENS = ["startScreen", "choice1Screen", "choice2Screen", "paySheet", "endScreen"];

  function hideScreens() {
    if (timer1) {
      clearInterval(timer1);
      timer1 = null;
    }
    for (const id of SCREENS) $(id).hidden = true;
    $("playbackBar").hidden = true;
  }

  function preloadClip(src) {
    const standby = videos[1 - activeIdx];
    if (!standby.getAttribute("data-clip") || standby.getAttribute("data-clip") !== src) {
      standby.setAttribute("data-clip", src);
      standby.src = src;
      try {
        standby.load();
      } catch (_) {}
    }
  }

  function playScene(src, opts = {}) {
    const {
      loop = false,
      preloadNext = null,
      onEnded = null,
      allowSkipToChoice = null,
      badge = null,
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
      $("skipBtn").hidden = !allowSkipToChoice;
      $("skipBtn").onclick = () => {
        $("videoLoader").hidden = true;
        if (allowSkipToChoice) allowSkipToChoice();
      };
    }

    // Show subtle loader only if frame isn't decoded yet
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
      }, 120);
      activeIdx = nextIdx;
      if (preloadNext) {
        setTimeout(() => preloadClip(preloadNext), 180);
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
        $("progressFill").style.width = `${pct}%`;
      }
    };

    next.onended = () => {
      $("videoLoader").hidden = true;
      if (!loop && onEnded) onEnded();
    };

    // Call play() SYNCHRONOUSLY inside user tap stack (essential for iOS Telegram WebView!)
    try {
      const p = next.play();
      if (p && p.catch) {
        p.catch(() => {
          muted = true;
          syncMuteUi();
          next.play().then(revealActive).catch(() => {
            revealActive();
          });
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

  function startEpisode() {
    hideScreens();
    haptic("light");
    apiPost("/api/event", { event: "start_play" }).catch(() => {});
    playScene(CLIPS.ep5Bridge, {
      badge: "Пять литров · Серия 6",
      preloadNext: CLIPS.idleMarina,
      allowSkipToChoice: () => showBranchChoice(),
      onEnded: () => showBranchChoice(),
    });
  }

  function showBranchChoice() {
    hideScreens();
    $("videoLoader").hidden = true;
    haptic("medium");
    $("choice1Screen").hidden = false;
    playScene(CLIPS.idleMarina, {
      loop: true,
      badge: "Твой выбор · Бесплатно",
      preloadNext: CLIPS.branchA,
    });

    const totalMs = 10000;
    const started = performance.now();
    timer1 = setInterval(() => {
      const left = Math.max(0, totalMs - (performance.now() - started));
      $("timer1Bar").style.width = `${(left / totalMs) * 100}%`;
      $("timer1Text").textContent = `${Math.ceil(left / 1000)} с`;
      if (left <= 0) {
        clearInterval(timer1);
        timer1 = null;
        playFreeBranch("ural");
      }
    }, 90);
  }

  function playFreeBranch(branch) {
    currentBranch = branch;
    hideScreens();
    haptic("medium");
    apiPost("/api/vote", { choice: branch })
      .then((d) => renderVotes(d.votes))
      .catch(() => {});
    const clip = branch === "ural" ? CLIPS.branchA : CLIPS.branchB;
    const label =
      branch === "ural" ? "Ветка А · Прорыв на «Урале»" : "Ветка Б · Вызов участкового";
    playScene(clip, {
      badge: label,
      preloadNext: CLIPS.idleClimax,
      allowSkipToChoice: () => showFinaleFork(),
      onEnded: () => showFinaleFork(),
    });
  }

  function showFinaleFork() {
    hideScreens();
    $("videoLoader").hidden = true;
    haptic("heavy");
    updatePayUi();
    $("choice2Screen").hidden = false;
    playScene(CLIPS.idleClimax, {
      loop: true,
      badge: "Развязка сезона",
      preloadNext: appState.unlocked ? CLIPS.finaleVip : CLIPS.finaleFree,
    });
  }

  function playFreeFinale() {
    hideScreens();
    haptic("medium");
    apiPost("/api/event", { event: "finale_free" }).catch(() => {});
    playScene(CLIPS.finaleFree, {
      badge: "Бесплатная концовка",
      preloadNext: CLIPS.idleClimax,
      onEnded: () => showEndSummary(false),
    });
  }

  function playVipFinale() {
    appState.unlocked = true;
    updatePayUi();
    hideScreens();
    haptic("heavy");
    apiPost("/api/event", { event: "finale_vip" }).catch(() => {});
    playScene(CLIPS.finaleVip, {
      badge: "Полный VIP-финал",
      preloadNext: CLIPS.idleReunion,
      onEnded: () => showEndSummary(true),
    });
  }

  $("chooseVipFinaleBtn").onclick = () => {
    if (appState.unlocked) {
      playVipFinale();
      return;
    }
    preloadClip(CLIPS.finaleVip);
    $("payError").hidden = true;
    $("paySheet").hidden = false;
    haptic("light");
  };

  $("chooseFreeFinaleBtn").onclick = () => playFreeFinale();

  $("closeSheetBtn").onclick = () => {
    $("paySheet").hidden = true;
  };

  $("payStarsRealBtn").onclick = async () => {
    $("payError").hidden = true;
    try {
      const d = await apiPost("/api/create-stars-invoice", {});
      if (!d.ok) {
        $("payError").textContent =
          d.error || "Привяжи токен бота в /bot-setup или запусти тестовый просмотр ниже.";
        $("payError").hidden = false;
        return;
      }
      if (tg?.openInvoice) {
        tg.openInvoice(d.invoiceUrl, (status) => {
          if (status === "paid") {
            playVipFinale();
          }
        });
      } else {
        window.open(d.invoiceUrl, "_blank");
      }
    } catch (_) {
      $("payError").textContent = "Ошибка связи. Используй тестовый запуск ниже.";
      $("payError").hidden = false;
    }
  };

  $("payRubBtn").onclick = async () => {
    $("payError").hidden = true;
    try {
      const d = await apiPost("/api/yookassa/create", {});
      if (!d.ok || !d.confirmationUrl) {
        $("payError").textContent = d.error || "ЮKassa ещё не подключена.";
        $("payError").hidden = false;
        return;
      }
      pendingYkId = d.paymentId;
      try {
        localStorage.setItem("serega_ep6_yk_pid", pendingYkId);
      } catch (_) {}
      window.location.href = d.confirmationUrl;
    } catch (_) {
      $("payError").textContent = "Не удалось создать платёж СБП.";
      $("payError").hidden = false;
    }
  };

  $("payDemoTestBtn").onclick = async () => {
    try {
      const d = await apiPost("/api/demo-unlock", {});
      if (d.votes) renderVotes(d.votes);
    } catch (_) {}
    playVipFinale();
  };

  function showEndSummary(watchedVip) {
    hideScreens();
    $("videoLoader").hidden = true;
    const otherLabel =
      currentBranch === "ural"
        ? "Пройти ветку Б (с участковым)"
        : "Пройти ветку А (прорыв на «Урале»)";
    $("tryOtherBranchText").textContent = otherLabel;

    if (watchedVip) {
      playScene(CLIPS.idleReunion, { loop: true, badge: "Финал сезона" });
      $("endTitle").textContent = "Семья снова вместе!";
      $("endSubtitle").textContent =
        "Подделка Марины вскрыта, Андрей вернулся с вахты, а завтра они с Серёгой заведут красный «Урал».";
      $("watchVipFromEndBtn").hidden = true;
      $("replayVipBtn").hidden = false;
    } else {
      playScene(CLIPS.idleClimax, { loop: true, badge: "Порог отстояли" });
      $("endTitle").textContent = "Порог отстояли!";
      $("endSubtitle").textContent =
        "Серёга не пустил санитаров в квартиру. Открой полный финал из 3 сцен: разоблачение Марины и приезд сына Андрея.";
      $("watchVipFromEndBtn").hidden = false;
      $("replayVipBtn").hidden = true;
    }
    $("endScreen").hidden = false;
  }

  $("watchVipFromEndBtn").onclick = () => {
    if (appState.unlocked) playVipFinale();
    else {
      preloadClip(CLIPS.finaleVip);
      $("payError").hidden = true;
      $("paySheet").hidden = false;
    }
  };

  $("replayVipBtn").onclick = () => playVipFinale();

  $("tryOtherBranchBtn").onclick = () => {
    const nextBranch = currentBranch === "ural" ? "police" : "ural";
    playFreeBranch(nextBranch);
  };

  $("shareTgBtn").onclick = () => {
    const shareTarget = appState.botUsername
      ? `https://t.me/${appState.botUsername}`
      : appState.publicUrl || window.location.href;
    const text =
      "Курьер Серёга · Пять литров (6-я серия) — интерактивный финал прямо в Telegram!";
    const url = `https://t.me/share/url?url=${encodeURIComponent(shareTarget)}&text=${encodeURIComponent(text)}`;
    if (tg?.openTelegramLink) tg.openTelegramLink(url);
    else window.open(url, "_blank");
  };

  $("playStartBtn").onclick = () => startEpisode();
  $("chooseBranchABtn").onclick = () => playFreeBranch("ural");
  $("chooseBranchBBtn").onclick = () => playFreeBranch("police");

  preloadClip(CLIPS.ep5Bridge);
  syncServerState();
})();
