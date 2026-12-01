(function () {
  var TEMPLATES = window.FC1061_TEMPLATES || [];
  var DIR = document.body.getAttribute("data-dir") || "a";
  var q = new URLSearchParams(location.search);
  var scene = q.get("s") || document.body.getAttribute("data-default") || "open";
  var phone = q.has("phone");
  if (phone) document.body.classList.add("phone");

  var PRESETS = {
    today: { q: "", picked: "", today: true },
    open: { q: "", picked: "", focus: true },
    typing: { q: "estate", picked: "" },
    one: { q: "rrsp", picked: "" },
    none: { q: "xyz", picked: "" },
    cleared: { q: "", picked: "", focus: true },
    selected: { q: "", picked: "estate-planning-basics" },
    "hidden-sel": { q: "market", picked: "estate-planning-basics" },
    "empty-lib": { empty: true }
  };

  var state = Object.assign({ q: "", picked: "", today: false, empty: false, focus: false }, PRESETS[scene] || PRESETS.open);

  document.querySelectorAll(".scene").forEach(function (sc) { sc.classList.remove("on"); });
  var el = document.querySelector('.scene[data-s="' + scene + '"]') || document.querySelector(".scene");
  if (el) {
    el.classList.add("on");
    scene = el.getAttribute("data-s");
    state = Object.assign({ q: "", picked: "", today: false, empty: false, focus: false }, PRESETS[scene] || PRESETS.open);
  }

  document.querySelectorAll(".mockbar button[data-s]").forEach(function (b) {
    if (b.getAttribute("data-s") === scene) b.classList.add("on");
    b.onclick = function () { go(b.getAttribute("data-s")); };
  });
  document.querySelectorAll(".mockbar button[data-dev]").forEach(function (b) {
    if ((b.getAttribute("data-dev") === "phone") === phone) b.classList.add("on");
    b.onclick = function () {
      var u = new URLSearchParams(location.search);
      u.set("s", scene);
      if (b.getAttribute("data-dev") === "phone") u.set("phone", "1");
      else u.delete("phone");
      location.search = u.toString();
    };
  });

  function go(x) {
    var u = new URLSearchParams(location.search);
    u.set("s", x);
    location.search = u.toString();
  }
  window.FCgo = go;
  document.querySelectorAll("[data-go]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      go(a.getAttribute("data-go"));
    });
  });

  function toast(m) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = m;
    t.classList.add("on");
    clearTimeout(t._t);
    t._t = setTimeout(function () { t.classList.remove("on"); }, 2800);
  }
  window.FCtoast = toast;

  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function highlight(text, query) {
    var raw = String(text || "");
    var qtrim = (query || "").trim();
    if (!qtrim) return esc(raw);
    var lower = raw.toLowerCase();
    var needle = qtrim.toLowerCase();
    var out = "";
    var i = 0;
    var idx;
    while ((idx = lower.indexOf(needle, i)) !== -1) {
      out += esc(raw.slice(i, idx));
      out += "<mark>" + esc(raw.slice(idx, idx + needle.length)) + "</mark>";
      i = idx + needle.length;
    }
    out += esc(raw.slice(i));
    return out;
  }

  function matches(t, query) {
    var n = (query || "").trim().toLowerCase();
    if (!n) return true;
    return (t.name || "").toLowerCase().indexOf(n) !== -1 || (t.subject || "").toLowerCase().indexOf(n) !== -1;
  }

  function filtered() {
    return TEMPLATES.filter(function (t) { return matches(t, state.q); });
  }

  function groupByLetter(rows) {
    var groups = [];
    var last = "";
    rows.forEach(function (t) {
      var letter = ((t.name || "").charAt(0) || "#").toUpperCase();
      if (letter !== last) {
        groups.push({ letter: letter, rows: [] });
        last = letter;
      }
      groups[groups.length - 1].rows.push(t);
    });
    return groups;
  }

  function renderList(root) {
    var picker = root.querySelector("[data-picker]");
    if (!picker) return;
    var today = state.today || picker.getAttribute("data-mode") === "today";
    var emptyLib = state.empty || picker.getAttribute("data-mode") === "empty";
    var qv = today ? "" : state.q;
    var rows = emptyLib ? [] : (today ? TEMPLATES : filtered());
    var total = TEMPLATES.length;
    var showSearch = !today && !emptyLib;
    var sticky = DIR === "b" && showSearch;
    var useGroups = DIR === "b" && showSearch && !(qv || "").trim();

    var html = "";
    if (emptyLib) {
      html += '<p class="empty-copy">No email templates found.</p>';
    } else {
      if (showSearch) {
        html += '<div class="searchwrap' + (sticky ? " sticky" : "") + '">';
        html += '<label class="tf' + (qv || state.focus ? " filled" : "") + '">';
        html += '<span class="tflab">Search by name or subject</span>';
        html += '<span class="tffield">';
        html += '<span class="ico" aria-hidden="true"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3-3"/></svg></span>';
        html += '<input type="search" id="tpl-search" value="' + esc(qv) + '" autocomplete="off" spellcheck="false" aria-label="Search by name or subject" placeholder=" ">';
        html += (qv ? '<button type="button" class="clearx" data-clear aria-label="Clear search">×</button>' : "");
        html += "</span></label>";
        if ((qv || "").trim()) {
          html += '<div class="count">' + rows.length + " of " + total + " templates</div>";
        } else {
          html += '<div class="count">' + total + " templates</div>";
        }
        html += "</div>";
      }
      if (!rows.length) {
        html += '<div class="empty-match">';
        html += "<p>No templates match “" + esc((qv || "").trim()) + "”</p>";
        html += '<button type="button" class="btn t" data-clear>Clear search</button>';
        html += "</div>";
      } else if (useGroups) {
        html += '<div class="tpl-list" role="listbox" aria-label="Email templates">';
        groupByLetter(rows).forEach(function (g) {
          html += '<div class="az" aria-hidden="true">' + esc(g.letter) + "</div>";
          g.rows.forEach(function (t) {
            html += rowHtml(t, qv);
          });
        });
        html += "</div>";
      } else {
        html += '<div class="tpl-list" role="listbox" aria-label="Email templates">';
        rows.forEach(function (t) { html += rowHtml(t, qv); });
        html += "</div>";
      }
    }

    var hiddenSel = state.picked && rows.every(function (t) { return t.id !== state.picked; });
    var actionsNote = "";
    if (hiddenSel && !today && !emptyLib) {
      var sel = TEMPLATES.filter(function (t) { return t.id === state.picked; })[0];
      actionsNote = '<div class="selnote">Selected: ' + esc(sel ? sel.name : "template") + " (hidden by this search). Insert stays available.</div>";
    }

    picker.innerHTML = html;
    var insertBtn = root.querySelector("[data-insert]");
    if (insertBtn) {
      if (state.picked) insertBtn.removeAttribute("disabled");
      else insertBtn.setAttribute("disabled", "disabled");
    }
    var noteSlot = root.querySelector("[data-selnote]");
    if (noteSlot) noteSlot.innerHTML = actionsNote;

    var input = picker.querySelector("#tpl-search");
    if (input) {
      input.addEventListener("input", function () {
        state.q = input.value;
        state.focus = true;
        renderList(root);
        var again = root.querySelector("#tpl-search");
        if (again) {
          again.focus();
          var len = again.value.length;
          try { again.setSelectionRange(len, len); } catch (e) {}
        }
      });
      input.addEventListener("keydown", function (e) {
        if (e.key === "Enter") {
          e.preventDefault();
          onEnter();
        }
      });
      if (state.focus || scene === "open" || scene === "cleared") {
        setTimeout(function () {
          var f = root.querySelector("#tpl-search");
          if (f && !phone) f.focus();
          if (f && phone) f.focus();
        }, 30);
      }
    }
    picker.querySelectorAll("[data-clear]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.q = "";
        state.focus = true;
        renderList(root);
        var f = root.querySelector("#tpl-search");
        if (f) f.focus();
      });
    });
    picker.querySelectorAll("[data-id]").forEach(function (b) {
      b.addEventListener("click", function () {
        state.picked = b.getAttribute("data-id");
        renderList(root);
      });
    });
  }

  function rowHtml(t, query) {
    var on = state.picked === t.id ? " on" : "";
    return (
      '<button type="button" class="tpl' + on + '" role="option" aria-selected="' + (on ? "true" : "false") + '" data-id="' + esc(t.id) + '">' +
      '<span class="tn">' + highlight(t.name, query) + "</span>" +
      '<span class="ts">' + highlight(t.subject, query) + "</span>" +
      "</button>"
    );
  }

  function onEnter() {
    if (state.today || state.empty) return;
    var rows = filtered();
    if (rows.length === 1) {
      state.picked = rows[0].id;
      renderActive();
      toast("Inserts “" + rows[0].name + "” (only match) and closes the dialog.");
      return;
    }
    if (state.picked) {
      var t = TEMPLATES.filter(function (x) { return x.id === state.picked; })[0];
      toast("Inserts “" + (t ? t.name : "the selected template") + "” and closes the dialog.");
      return;
    }
    toast("Pick a template, or narrow the search to one match, then press Enter.");
  }

  function onEsc(e) {
    if (e.key !== "Escape") return;
    var activeScene = document.querySelector(".scene.on");
    if (!activeScene) return;
    if (state.today || state.empty) {
      e.preventDefault();
      toast("Closes the dialog. Nothing is inserted.");
      return;
    }
    if ((state.q || "").length) {
      e.preventDefault();
      state.q = "";
      state.focus = true;
      renderList(activeScene);
      var f = activeScene.querySelector("#tpl-search");
      if (f) f.focus();
      toast("Clears the search. Press Esc again to close.");
      return;
    }
    e.preventDefault();
    toast("Closes the dialog. Nothing is inserted.");
  }

  function renderActive() {
    var root = document.querySelector(".scene.on");
    if (root) renderList(root);
  }

  document.querySelectorAll(".scene").forEach(function (sc) {
    if (!sc.classList.contains("on")) return;
    renderList(sc);
  });

  document.querySelectorAll("[data-insert]").forEach(function (b) {
    b.addEventListener("click", function () {
      if (b.hasAttribute("disabled")) return;
      var t = TEMPLATES.filter(function (x) { return x.id === state.picked; })[0];
      toast("Inserts subject and body from “" + (t ? t.name : "the selected template") + "” and closes the dialog.");
    });
  });
  document.querySelectorAll("[data-cancel]").forEach(function (b) {
    b.addEventListener("click", function () {
      toast("Closes the dialog. Nothing is inserted.");
    });
  });
  document.addEventListener("keydown", onEsc);

  /* B: start scrolled so the sticky search can be seen in the sticky scene */
  if (DIR === "b" && scene === "sticky") {
    setTimeout(function () {
      var list = document.querySelector(".scene.on .tpl-list");
      var dlg = document.querySelector(".scene.on .picker");
      if (list && dlg) dlg.querySelector(".pbody").scrollTop = 220;
    }, 50);
  }
})();
