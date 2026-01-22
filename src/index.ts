export default {
  async fetch(request: Request) {
    // Mock aggregated feedback insights (allowed by the PDF)
    type FeedbackSource =
      | "Customer Support Tickets"
      | "GitHub Issues"
      | "Discord"
      | "Community Forums"
      | "Email"
      | "X / Twitter";
    type Sentiment = "positive" | "neutral" | "negative";
    type Severity = "major" | "minor";
    type Theme =
      | "Platform Availability"
      | "Performance"
      | "Pricing & Billing"
      | "Documentation"
      | "UX & Workflow"
      | "Security & Controls"
      | "Reliability & Bugs";

    type Resolution = {
      title: string;
      description: string;
      refUrl: string;
    };

    type FeedbackItem = {
      id: string;
      source: FeedbackSource;
      message: string;
      url: string;
      theme: Theme;
      sentiment: Sentiment;
      severity: Severity;
      timestamp: string;
      resolution?: Resolution;
    };

    const resolutionByTheme: Record<Theme, Resolution> = {
      "Platform Availability": {
        title: "Reference: Availability incident triage",
        description:
          "Historically, intermittent 5xx/timeout reports are validated by correlating timestamps with edge health and routing changes. This reference outlines the checks we used in prior incidents.",
        refUrl: "https://example.com/runbooks/availability-triage"
      },
      "Performance": {
        title: "Reference: Performance regression checklist",
        description:
          "When users report slow dashboards or increased latency, we typically validate by reproducing on a representative dataset and checking recently shipped query/index changes.",
        refUrl: "https://example.com/runbooks/performance-regression"
      },
      "Pricing & Billing": {
        title: "Reference: Billing adjustment playbook",
        description:
          "For proration/seat-count confusion, prior resolutions involved clarifying billing rules and issuing adjustments when account state and invoices diverged.",
        refUrl: "https://example.com/docs/billing-adjustments"
      },
      Documentation: {
        title: "Reference: Documentation escalation path",
        description:
          "For recurring docs confusion, we previously resolved issues by consolidating guides, adding a single canonical example, and linking errors to the right doc section.",
        refUrl: "https://example.com/docs/doc-escalation"
      },
      "UX & Workflow": {
        title: "Reference: UX workflow improvements",
        description:
          "Similar requests were addressed by shipping small workflow enhancements (export, faster filters) and documenting workarounds while changes were in progress.",
        refUrl: "https://example.com/design/ux-workflows"
      },
      "Security & Controls": {
        title: "Reference: Security controls debugging",
        description:
          "For WAF/rate-limiting header inconsistencies and rule propagation questions, prior resolutions focused on clarifying expected behavior and narrowing scope to specific endpoints.",
        refUrl: "https://example.com/runbooks/security-controls"
      },
      "Reliability & Bugs": {
        title: "Reference: Bug triage + mitigation",
        description:
          "When client-breaking behavior is reported, prior resolutions involved confirming a repro, documenting interim mitigations, and tracking the fix to a specific release.",
        refUrl: "https://example.com/runbooks/bug-triage"
      }
    };

    const mkId = (prefix: string, n: number) => prefix + "-" + String(1000 + n);
    const mkIso = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 60 * 60 * 1000).toISOString();
    const mkUrl = (source: FeedbackSource, id: string) => {
      const base = "https://example.com";
      if (source === "Customer Support Tickets") return base + "/support/tickets/" + id;
      if (source === "GitHub Issues") return base + "/github/issues/" + id;
      if (source === "Discord") return base + "/discord/threads/" + id;
      if (source === "Community Forums") return base + "/community/posts/" + id;
      if (source === "Email") return base + "/email/threads/" + id;
      return base + "/x/status/" + id;
    };

    const templates: Array<{
      theme: Theme;
      severity: Severity;
      sentiment: Sentiment;
      messages: string[];
    }> = [
      {
        theme: "Platform Availability",
        severity: "major",
        sentiment: "negative",
        messages: [
          "Seeing intermittent 522/524 timeouts for ~15 minutes; checkout failed for a subset of users.",
          "We had an outage-like spike in 5xx responses; customers reported the site as down.",
          "API calls started timing out globally; retries helped but caused cascading delays."
        ]
      },
      {
        theme: "Reliability & Bugs",
        severity: "major",
        sentiment: "negative",
        messages: [
          "Bug: rate limiting headers appear inconsistent across endpoints and broke our client logic.",
          "Workers deployment failed with a confusing error; rollback required to restore traffic.",
          "After enabling a feature flag, traffic routing behaved unexpectedly for one zone."
        ]
      },
      {
        theme: "Pricing & Billing",
        severity: "major",
        sentiment: "negative",
        messages: [
          "Billing looks incorrect: we were charged for seats that were removed; proration is unclear.",
          "Invoice shows unexpected overage charges; can you confirm how this is calculated?",
          "Pricing is hard to predict at scale; we need clearer estimates before rollout."
        ]
      },
      {
        theme: "Performance",
        severity: "minor",
        sentiment: "negative",
        messages: [
          "Dashboard UI feels slow when filtering large time ranges; queries take ~10–15 seconds.",
          "Increased latency compared to last week; TTFB is up in a few regions.",
          "Analytics pages are noticeably slower on large accounts."
        ]
      },
      {
        theme: "Security & Controls",
        severity: "minor",
        sentiment: "neutral",
        messages: [
          "WAF rule changes sometimes take a long time to apply. Is there a way to confirm propagation?",
          "Question: is there a recommended approach to test managed WAF rules safely?",
          "We need clearer guidance on rate limiting behavior when multiple rules overlap."
        ]
      },
      {
        theme: "Documentation",
        severity: "minor",
        sentiment: "negative",
        messages: [
          "Docs are confusing for setting up cron triggers; we kept hitting the same error.",
          "Docs typo: the API example uses an outdated field name.",
          "The docs are scattered—can we get a single end-to-end guide?"
        ]
      },
      {
        theme: "UX & Workflow",
        severity: "minor",
        sentiment: "neutral",
        messages: [
          "Feature request: add a way to export analytics to CSV from the UI.",
          "Would love bulk actions for cache rules—editing one-by-one is tedious.",
          "The settings navigation is confusing; it took time to find the right page."
        ]
      },
      {
        theme: "UX & Workflow",
        severity: "minor",
        sentiment: "positive",
        messages: [
          "Love the updated cache rules UI—much easier to understand. Nice work!",
          "The new onboarding flow was smoother; we set up a zone in minutes.",
          "Performance insights are more actionable now—appreciate the clearer breakdown."
        ]
      },
      {
        theme: "Performance",
        severity: "minor",
        sentiment: "positive",
        messages: [
          "Page loads feel snappier behind Cloudflare this month—nice improvement.",
          "Cache hit rate improved after the last release; our origin load dropped.",
          "Lower latency in APAC after enabling the new setting—thanks!"
        ]
      }
    ];

    const sources: FeedbackSource[] = [
      "Customer Support Tickets",
      "GitHub Issues",
      "Discord",
      "Community Forums",
      "Email",
      "X / Twitter"
    ];

    const sourceSchedule: FeedbackSource[] = [
      "Customer Support Tickets",
      "Customer Support Tickets",
      "Customer Support Tickets",
      "GitHub Issues",
      "GitHub Issues",
      "Discord",
      "Community Forums",
      "Community Forums",
      "Email",
      "X / Twitter"
    ];

    const feedback: FeedbackItem[] = [];
    const targetCount = 84;
    for (let i = 0; i < targetCount; i++) {
      const source = sourceSchedule[(i * 7 + 3) % sourceSchedule.length];
      const tpl = templates[(i * 5 + (source === "Customer Support Tickets" ? 1 : source === "GitHub Issues" ? 2 : source === "Discord" ? 3 : source === "Email" ? 4 : 0)) % templates.length];
      const msg = tpl.messages[i % tpl.messages.length];
      const idPrefix =
        source === "Customer Support Tickets"
          ? "SUP"
          : source === "GitHub Issues"
            ? "GH"
            : source === "Discord"
              ? "DIS"
              : source === "Community Forums"
                ? "COM"
                : source === "Email"
                  ? "EML"
                  : "X";

      const id = mkId(idPrefix, i);
      const timestamp = mkIso((i * 3) % (24 * 10));
      const item: FeedbackItem = {
        id,
        source,
        message: msg,
        theme: tpl.theme,
        sentiment: tpl.sentiment,
        severity: tpl.severity,
        timestamp,
        url: mkUrl(source, id)
      };
      if (item.severity === "major") item.resolution = resolutionByTheme[item.theme];
      feedback.push(item);
    }

    const viewModel = {
      feedback
    };

    const html = `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Feedback Insight Assistant</title>
    <style>
      :root { color-scheme: light; }
      body { font-family: ui-sans-serif, system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif; margin: 0; background: #0b1220; color: #e6e8ef; }
      .container { max-width: 980px; margin: 0 auto; padding: 28px 18px 50px; }
      h1 { margin: 0 0 8px; font-size: 20px; letter-spacing: 0.2px; }
      .subtle { color: #b3b9c9; font-size: 13px; }
      .card { background: rgba(255,255,255,0.06); border: 1px solid rgba(255,255,255,0.09); border-radius: 12px; padding: 14px; }
      .row { display: grid; grid-template-columns: 1fr; gap: 12px; }
      @media (min-width: 860px) { .row.two { grid-template-columns: 1fr 1fr; } }
      .metrics { display: grid; grid-template-columns: repeat(3, minmax(0, 1fr)); gap: 10px; margin-top: 10px; }
      .metric { background: rgba(0,0,0,0.18); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 10px; }
      .metric .label { color: #b3b9c9; font-size: 12px; }
      .metric .value { font-size: 18px; font-weight: 650; margin-top: 2px; }
      .btns { display: grid; grid-template-columns: 1fr; gap: 8px; margin-top: 10px; }
      @media (min-width: 860px) { .btns { grid-template-columns: 1fr 1fr; } }
      button { width: 100%; text-align: left; padding: 10px 12px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.12); background: rgba(255,255,255,0.08); color: #e6e8ef; cursor: pointer; }
      button:hover { background: rgba(255,255,255,0.12); }
      .answer { margin-top: 10px; padding: 12px; border-radius: 10px; border: 1px solid rgba(120,160,255,0.35); background: rgba(60,90,160,0.18); }
      .answer h2 { margin: 0 0 6px; font-size: 14px; color: #d7e1ff; }
      .answer p { margin: 0; color: #e6e8ef; line-height: 1.35; }
      table { width: 100%; border-collapse: collapse; margin-top: 10px; }
      th, td { font-size: 13px; padding: 10px 8px; border-top: 1px solid rgba(255,255,255,0.10); vertical-align: top; }
      th { color: #b3b9c9; font-weight: 600; text-align: left; }
      a { color: #9db8ff; text-decoration: none; }
      a:hover { text-decoration: underline; }
      .pill { display: inline-block; padding: 2px 8px; border-radius: 999px; font-size: 12px; border: 1px solid rgba(255,255,255,0.14); background: rgba(0,0,0,0.20); }
      .pill.neg { border-color: rgba(255,120,120,0.55); }
      .pill.pos { border-color: rgba(120,255,170,0.45); }
      .pill.maj { border-color: rgba(255,190,120,0.55); }
      .footerNote { margin-top: 12px; color: #b3b9c9; font-size: 12px; }
    </style>
  </head>
  <body>
    <div class="container">
      <h1>Feedback Insight Assistant</h1>
      <div class="subtle">Mock feedback items embedded in a Cloudflare Worker. Rule-based aggregation (no external services).</div>

      <div class="card" style="margin-top: 14px;">
        <div style="font-weight: 650;">What’s going on?</div>
        <div class="subtle" id="summary" style="margin-top: 6px;"></div>
        <div class="subtle" style="margin-top: 10px;">Filters (optional)</div>
        <div style="display: grid; grid-template-columns: 1fr; gap: 10px; margin-top: 6px;">
          <div style="display: grid; grid-template-columns: 1fr; gap: 10px; align-items: center;">
            <label style="display:flex; gap:10px; align-items:center;">
              <span class="subtle" style="min-width: 110px;">Time window</span>
              <select id="timeWindow" style="flex:1; padding: 8px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.12); background: rgba(0,0,0,0.18); color: #e6e8ef;">
                <option value="all" selected>All</option>
                <option value="7d">Last 7 days</option>
                <option value="24h">Last 24 hours</option>
              </select>
            </label>

            <label style="display:flex; gap:10px; align-items:center;">
              <span class="subtle" style="min-width: 110px;">Top themes</span>
              <select id="topN" style="flex:1; padding: 8px; border-radius: 10px; border: 1px solid rgba(255,255,255,0.12); background: rgba(0,0,0,0.18); color: #e6e8ef;">
                <option value="all" selected>All</option>
                <option value="3">Top 3</option>
                <option value="5">Top 5</option>
              </select>
            </label>

            <label style="display:flex; gap:10px; align-items:center;">
              <span class="subtle" style="min-width: 110px;">Severity</span>
              <span style="display:flex; gap:10px; align-items:center;">
                <input id="majorOnly" type="checkbox" />
                <span class="subtle">Show only major items</span>
              </span>
            </label>
          </div>
          <div>
            <button id="applyFilters" style="text-align:center;">Apply filters</button>
          </div>
        </div>
        <div class="metrics" aria-label="health snapshot">
          <div class="metric"><div class="label">Total feedback count</div><div class="value" id="mTotal"></div></div>
          <div class="metric"><div class="label">Negative sentiment %</div><div class="value" id="mNeg"></div></div>
          <div class="metric"><div class="label">Major severity count</div><div class="value" id="mMaj"></div></div>
        </div>
      </div>

      <div class="row two" style="margin-top: 12px;">
        <div class="card">
          <div style="font-weight: 650;">Ask a predefined PM question</div>
          <div class="subtle" style="margin-top: 6px;">Answers are generated only from the summary, health snapshot, breakdown by source, top themes, and the drill-down items below.</div>
          <div class="btns" style="margin-top: 10px;">
            <button data-q="q1">1) What’s going on with user feedback right now?</button>
            <button data-q="q2">2) What is the most severe issue we should worry about?</button>
            <button data-q="q3">3) Which theme is driving the most complaints?</button>
            <button data-q="q4">4) Is user sentiment mostly positive, neutral, or negative?</button>
            <button data-q="q5">5) What should we investigate next?</button>
            <button data-q="q6">6) What are customers saying we’re doing well?</button>
          </div>
          <div class="answer" id="answer" role="region" aria-live="polite" style="display:none;">
            <h2 id="answerTitle"></h2>
            <p id="answerBody"></p>
          </div>
        </div>

        <div class="card">
          <div style="font-weight: 650;">Breakdown by source</div>
          <table aria-label="breakdown by source">
            <thead><tr><th>Source</th><th>Count</th></tr></thead>
            <tbody id="bySource"></tbody>
          </table>

          <div style="font-weight: 650; margin-top: 12px;">Top themes</div>
          <table aria-label="top themes">
            <thead><tr><th>Theme</th><th>Count</th></tr></thead>
            <tbody id="topThemes"></tbody>
          </table>
        </div>
      </div>

      <div class="card" style="margin-top: 12px;">
        <div style="font-weight: 650;">Drill-down (validation)</div>
        <div class="subtle" style="margin-top: 6px;">A small slice of individual feedback items with placeholder links to original sources.</div>
        <table aria-label="drilldown table">
          <thead>
            <tr>
              <th>Snippet</th>
              <th>Source</th>
              <th>Theme</th>
              <th>Sentiment</th>
              <th>Severity</th>
              <th>Timestamp</th>
              <th>Link</th>
              <th>Reference</th>
            </tr>
          </thead>
          <tbody id="drilldown"></tbody>
        </table>
        <div class="footerNote">Prototype note: theme/sentiment/severity are derived from simple keyword rules and are intentionally imperfect.</div>
      </div>
    </div>

    <div id="modal" style="position: fixed; inset: 0; display:none; align-items: center; justify-content: center; background: rgba(0,0,0,0.55); padding: 18px;">
      <div class="card" style="max-width: 720px; width: 100%; background: #0e172a; border-color: rgba(255,255,255,0.18);">
        <div style="display:flex; justify-content: space-between; align-items: start; gap: 12px;">
          <div>
            <div style="font-weight: 650;" id="modalTitle"></div>
            <div class="subtle" id="modalSub" style="margin-top: 4px;"></div>
          </div>
          <button id="closeModal" style="width: auto;">Close</button>
        </div>
        <div style="margin-top: 10px;" id="modalBody"></div>
      </div>
    </div>

    <script>
      const VM = ${JSON.stringify(viewModel)};

      const el = (id) => document.getElementById(id);

      let state = {
        timeWindow: 'all',
        majorOnly: false,
        topN: 'all'
      };

      function parseTimeWindowMs(key) {
        if (key === '24h') return 24 * 60 * 60 * 1000;
        if (key === '7d') return 7 * 24 * 60 * 60 * 1000;
        return null;
      }

      function applyFiltersToItems(items) {
        const now = Date.now();
        const windowMs = parseTimeWindowMs(state.timeWindow);
        return items.filter((it) => {
          if (state.majorOnly && it.severity !== 'major') return false;
          if (windowMs != null) {
            const t = Date.parse(it.timestamp);
            if (Number.isFinite(t) && now - t > windowMs) return false;
          }
          return true;
        });
      }

      function computeAggregates(items) {
        const total = items.length;
        const neg = items.filter((i) => i.sentiment === 'negative').length;
        const major = items.filter((i) => i.severity === 'major').length;
        const negPct = total === 0 ? 0 : Math.round((neg / total) * 100);

        const bySource = {};
        for (const it of items) bySource[it.source] = (bySource[it.source] || 0) + 1;
        const bySourceRows = Object.keys(bySource)
          .sort()
          .map((k) => ({ source: k, count: bySource[k] }));

        const byTheme = {};
        for (const it of items) byTheme[it.theme] = (byTheme[it.theme] || 0) + 1;
        let topThemes = Object.keys(byTheme)
          .map((k) => ({ theme: k, count: byTheme[k] }))
          .sort((a, b) => b.count - a.count);

        const topNVal = state.topN === 'all' ? null : Number(state.topN);
        if (topNVal != null && Number.isFinite(topNVal)) topThemes = topThemes.slice(0, topNVal);

        const topTheme = topThemes[0] ? topThemes[0].theme : 'Other';
        const topThemeCount = topThemes[0] ? topThemes[0].count : 0;

        const summary =
          'Feedback is concentrated in ' +
          topTheme +
          ' (' +
          topThemeCount +
          '/' +
          total +
          ') with ' +
          negPct +
          '% negative sentiment and ' +
          major +
          ' major concerns flagged.';

        return {
          summary,
          health: { total, negPct, major },
          bySourceRows,
          topThemes
        };
      }

      function render() {
        const filtered = applyFiltersToItems(VM.feedback);
        const agg = computeAggregates(filtered);

        el('summary').textContent = agg.summary;
        el('mTotal').textContent = String(agg.health.total);
        el('mNeg').textContent = String(agg.health.negPct) + '%';
        el('mMaj').textContent = String(agg.health.major);

        el('bySource').innerHTML = agg.bySourceRows
          .map((r) => '<tr><td>' + r.source + '</td><td>' + r.count + '</td></tr>')
          .join('');

        el('topThemes').innerHTML = agg.topThemes
          .map((r) => '<tr><td>' + r.theme + '</td><td>' + r.count + '</td></tr>')
          .join('');

        const drill = filtered.slice(0, 15);
        el('drilldown').innerHTML = drill
          .map((r) => {
            const sPill = r.sentiment === 'negative' ? 'pill neg' : (r.sentiment === 'positive' ? 'pill pos' : 'pill');
            const sevPill = r.severity === 'major' ? 'pill maj' : 'pill';
            const refBtn = r.resolution
              ? '<button data-action="solution" data-id="' + r.id + '" style="width:auto;">View solution</button>'
              : '';
            return (
              '<tr>' +
              '<td>' + escapeHtml(r.message) + '</td>' +
              '<td>' + r.source + '</td>' +
              '<td>' + r.theme + '</td>' +
              '<td><span class="' + sPill + '">' + r.sentiment + '</span></td>' +
              '<td><span class="' + sevPill + '">' + r.severity + '</span></td>' +
              '<td>' + escapeHtml(r.timestamp) + '</td>' +
              '<td><a href="' + r.url + '" target="_blank" rel="noreferrer">open</a></td>' +
              '<td>' + refBtn + '</td>' +
              '</tr>'
            );
          })
          .join('');
      }

      function escapeHtml(str) {
        return String(str)
          .replaceAll('&', '&amp;')
          .replaceAll('<', '&lt;')
          .replaceAll('>', '&gt;')
          .replaceAll('"', '&quot;')
          .replaceAll("'", '&#39;');
      }

      function showAnswer(title, body) {
        el('answerTitle').textContent = title;
        el('answerBody').textContent = body;
        el('answer').style.display = 'block';
      }

      function handleQuestion(key) {
        const filtered = applyFiltersToItems(VM.feedback);
        const agg = computeAggregates(filtered);

        if (key === 'q1') {
          showAnswer(
            "What’s going on with user feedback right now?",
            agg.summary
          );
          return;
        }

        if (key === 'q2') {
          const majorItems = filtered.filter((f) => f.severity === 'major');
          const item = majorItems[0] || filtered[0];
          const line = item
            ? 'Most severe flagged item: “' + item.message + '” (source: ' + item.source + ', theme: ' + item.theme + '). Validate via the link in the drill-down.'
            : 'There are ' + agg.health.major + ' major concerns flagged. Validate by scanning the drill-down for “major” items.';
          showAnswer("What is the most severe issue we should worry about?", line);
          return;
        }

        if (key === 'q3') {
          const top = agg.topThemes[0];
          const line = top
            ? 'The most concentrated theme is ' + top.theme + ' (' + top.count + ' items). Use the drill-down links to confirm the underlying details.'
            : 'No themes available.';
          showAnswer("Which theme is driving the most complaints?", line);
          return;
        }

        if (key === 'q4') {
          const pct = agg.health.negPct;
          let label = 'neutral';
          if (pct >= 50) label = 'negative';
          else if (pct <= 20) label = 'positive';
          const line = 'Negative sentiment is ' + pct + '%, so overall sentiment is mostly ' + label + ' (rule-of-thumb based on negative share only).';
          showAnswer("Is user sentiment mostly positive, neutral, or negative?", line);
          return;
        }

        if (key === 'q5') {
          const top = agg.topThemes[0];
          const majorCount = agg.health.major;
          const main = top ? top.theme : 'the top theme';
          const line =
            'Investigate ' + main + ' first: it has the highest concentration in the current feedback. ' +
            'Also prioritize the ' + majorCount + ' item(s) flagged as major by reviewing their drill-down links for context and impact.';
          showAnswer("What should we investigate next?", line);
          return;
        }

        if (key === 'q6') {
          const positives = filtered.filter((f) => f.sentiment === 'positive');
          if (positives.length === 0) {
            showAnswer("What are customers saying we’re doing well?", 'No positive feedback in the current filtered view. Try removing filters to see more.' );
            return;
          }
          const byTheme = {};
          for (const it of positives) byTheme[it.theme] = (byTheme[it.theme] || 0) + 1;
          const top = Object.keys(byTheme)
            .map((k) => ({ theme: k, count: byTheme[k] }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 3);
          const examples = positives.slice(0, 2).map((p) => '“' + p.message + '”');
          const line =
            'Positive signal themes: ' +
            top.map((t) => t.theme + ' (' + t.count + ')').join(', ') +
            '. Example feedback: ' +
            examples.join('  ');
          showAnswer("What are customers saying we’re doing well?", line);
          return;
        }
      }

      function openModal(item) {
        const modal = el('modal');
        el('modalTitle').textContent = item && item.resolution ? item.resolution.title : 'Reference';
        el('modalSub').textContent = item ? (item.id + ' • ' + item.source + ' • ' + item.theme) : '';
        const body = item && item.resolution
          ? '<div style="line-height:1.35;">' + escapeHtml(item.resolution.description) + '</div>' +
            '<div style="margin-top:10px;"><a href="' + item.resolution.refUrl + '" target="_blank" rel="noreferrer">Open reference link</a></div>'
          : '<div>No reference available.</div>';
        el('modalBody').innerHTML = body;
        modal.style.display = 'flex';
      }

      function closeModal() {
        el('modal').style.display = 'none';
      }

      document.addEventListener('click', (e) => {
        const btn = e.target && e.target.closest ? e.target.closest('button[data-q]') : null;
        if (btn) {
          handleQuestion(btn.getAttribute('data-q'));
          return;
        }

        const sol = e.target && e.target.closest ? e.target.closest('button[data-action="solution"]') : null;
        if (sol) {
          const id = sol.getAttribute('data-id');
          const item = VM.feedback.find((x) => x.id === id);
          openModal(item);
          return;
        }

        const close = e.target && e.target.closest ? e.target.closest('#closeModal') : null;
        if (close) {
          closeModal();
          return;
        }

        const apply = e.target && e.target.closest ? e.target.closest('#applyFilters') : null;
        if (apply) {
          state = {
            timeWindow: el('timeWindow').value,
            topN: el('topN').value,
            majorOnly: !!el('majorOnly').checked
          };
          render();
          return;
        }
      });

      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') closeModal();
      });

      render();
    </script>
  </body>
</html>`;

    return new Response(html, {
      headers: {
        "Content-Type": "text/html; charset=utf-8",
        "Cache-Control": "no-store"
      }
    });
  }
};
