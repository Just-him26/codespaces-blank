window.JarvisBudget = (() => {
  async function getState() {
    const d = await chrome.storage.local.get(["j_budget"]);
    return d.j_budget || { limit: 500, spent: 0, logs: [] };
  }

  async function saveState(state) {
    await chrome.storage.local.set({ j_budget: state });
  }

  async function run(raw) {
    const low = raw.toLowerCase();
    const st = await getState();
    const amtMatch = raw.match(/\$?\s*(\d+(\.\d{1,2})?)/);
    const numStr = amtMatch && amtMatch.at(1) ? amtMatch.at(1) : null;

    if ((low.includes("spent") || low.includes("log") || low.includes("bought")) && numStr) {
      const amt = parseFloat(numStr);
      const lbl = raw.replace(/.*(spent|log|bought)\s*\$?\d+(\.\d{1,2})?\s*(on|for)?/i, "").trim() || "Expense";
      st.spent = Number((st.spent + amt).toFixed(2));
      st.logs.unshift({ label: lbl, amount: amt });
      await saveState(st);
      return "Logged $" + amt.toFixed(2) + " for " + lbl + ". Remaining budget: $" + Math.max(0, st.limit - st.spent).toFixed(2) + ".";
    }

    if (low.includes("set budget") && numStr) {
      st.limit = parseFloat(numStr);
      await saveState(st);
      return "Monthly budget limit updated to $" + st.limit.toFixed(2) + ".";
    }

    return "You have spent $" + st.spent.toFixed(2) + " of your $" + st.limit.toFixed(2) + " budget.";
  }

  async function render(box) {
    const st = await getState();
    const pct = Math.min(100, Math.round((st.spent / (st.limit || 1)) * 100));
    const barColor = pct > 85 ? "#f87171" : "#00f0ff";
    const logsHtml = st.logs.length
      ? st.logs.slice(0, 5).map((l) => '<div class="j-row"><span>' + l.label + '</span><span>-$' + l.amount.toFixed(2) + '</span></div>').join("")
      : '<span style="font-size:12px;opacity:0.6;">No expenses logged yet.</span>';

    box.innerHTML =
      '<div class="j-title">BUDGET TELEMETRY ($' + st.spent.toFixed(2) + ' / $' + st.limit.toFixed(2) + ')</div>' +
      '<div style="width:100%;height:8px;background:rgba(255,255,255,0.1);border-radius:5px;overflow:hidden;">' +
      '<div style="width:' + pct + '%;height:100%;background:' + barColor + ';"></div>' +
      '</div>' +
      '<div style="display:flex;gap:6px;">' +
      '<input id="j-bg-l" class="j-input" placeholder="Item (e.g. Lunch)..." />' +
      '<input id="j-bg-a" type="number" class="j-input" style="width:75px;" placeholder="$" />' +
      '<button class="j-btn on" id="j-bg-add">Log</button>' +
      '<button class="j-btn" id="j-bg-rst">Reset</button>' +
      '</div>' +
      '<div class="j-stack">' + logsHtml + '</div>';

    document.getElementById("j-bg-add").onclick = async () => {
      const l = document.getElementById("j-bg-l").value.trim() || "Item";
      const a = parseFloat(document.getElementById("j-bg-a").value);
      if (!isNaN(a) && a > 0) {
        st.spent = Number((st.spent + a).toFixed(2));
        st.logs.unshift({ label: l, amount: a });
        await saveState(st);
        render(box);
      }
    };
    document.getElementById("j-bg-rst").onclick = async () => {
      await saveState({ limit: st.limit, spent: 0, logs: [] });
      render(box);
    };
  }

  return { run: run, render: render };
})();
