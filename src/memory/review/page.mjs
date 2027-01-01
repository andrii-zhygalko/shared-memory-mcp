/** Owner review pages. Only trusted static markup and individually escaped data. */
import { escapeHtml as esc } from '../../platform/html.mjs';

// The CSP permits only these exact bytes.
export const STYLE = `:root {
 color-scheme: light dark;
 --paper:#fff; --ink:#191a1c; --dim:#595e64; --rule:#dedfdf;
 --wash:#f6f7f7; --hot:#ff741c; --warm:#fff3e8; --rust:#994109;
 --red:#ac3030; --rose:#ffe8e6; --green:#186143; --mint:#daf4e5;
 font: 16px/1.5 system-ui,sans-serif; background:var(--paper); color:var(--ink);
}
@media(prefers-color-scheme:dark){
 :root{--paper:#18191b;--ink:#f7f7f6;--dim:#b8bbc0;--rule:#3b3d41;--wash:#212326;--warm:#37281f;--rust:#ffb175;--red:#ffa39c;--rose:#492726;--green:#94e6bb;--mint:#1c4030}
}
*{box-sizing:border-box;min-width:0;overflow-wrap:anywhere}
body,h1,h2,p,dl,dd,pre{margin:0}
a{color:inherit;text-underline-offset:4px}
a:hover,summary:hover{color:var(--rust)}
:focus-visible{outline:3px solid var(--rust);outline-offset:3px}
.skip{position:absolute;top:-100px;background:var(--paper);padding:10px}
.skip:focus{top:0}
svg{width:19px;height:19px;flex:none;vertical-align:middle}
header{border-bottom:1px solid var(--rule)}
.bar,main{max-width:1232px;margin:auto;padding-inline:36px}
.bar,nav,.brand,nav a,.btn,.row,.actions,.label{display:flex;align-items:center;gap:10px}
.bar{min-height:74px;gap:56px}
.brand{font-size:21px;font-weight:730;letter-spacing:-.9px}
.brand svg{color:var(--hot);width:30px;height:30px}
nav a,.btn,.item,.brand,.exit{text-decoration:none}
nav{gap:26px}
nav a{min-height:74px;border-block:3px solid transparent;color:var(--dim);font-weight:600;font-size:15px}
nav [aria-current]{color:var(--ink);border-bottom-color:var(--hot)}
nav small{background:var(--wash);padding:1px 7px;border-radius:6px}
.bar form{margin-left:auto}
.exit{background:none;border:none;cursor:pointer;color:var(--dim);font-size:14px;padding-block:12px}
main{padding-block:40px 56px}
.layout{display:grid;grid-template-columns:30% 1fr;gap:5%}
h1{font-size:34px;letter-spacing:-1.5px;line-height:1.2}
h1 span{color:var(--hot)}
h2{font-size:26px;letter-spacing:-.75px;line-height:1.3}
small,.small,dt{font-size:14px;color:var(--dim)}
code,pre,.id,.tag{font-family:Consolas,ui-monospace,monospace}
.id{font-weight:600}
aside>p{margin:6px 0 24px}
.item{display:block;border:1px solid transparent;border-bottom-color:var(--rule);padding:17px 16px}
.item:hover{background:var(--wash)}
.item[aria-current]{background:var(--warm);border:1px solid var(--hot);border-radius:11px}
.item .id{display:block;font-size:17px;margin-bottom:8px;line-height:1.3}
.row{flex-wrap:wrap;font-size:14px;color:var(--dim);gap:8px}
.row time{margin-left:auto}
.label{font-weight:600;gap:6px;color:var(--ink)}
.item[aria-current] .label,.accent{color:var(--rust)}
.danger{color:var(--red)}
.tag{font-size:13px;font-weight:600;letter-spacing:.04em;text-transform:uppercase}
.reader{border-left:1px solid var(--rule);padding-left:7%}
.id.title{margin:12px 0 6px;font-size:31px}
.lead{margin-bottom:26px}
.box{padding:18px 22px 21px;background:var(--wash);border-radius:12px;margin:12px 0}
.box.next{background:var(--paper);border:1px solid var(--rule)}
.copy{white-space:pre-wrap;font-size:18px;line-height:1.6;margin-top:8px;max-width:68ch;unicode-bidi:plaintext}
del,ins{padding:1px 2px;border-radius:3px}
del{color:var(--red);background:var(--rose)}
ins{color:var(--green);background:var(--mint);text-decoration-thickness:1px;text-underline-offset:3px}
dl{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin-block:24px}
dd{font-size:15px;margin-top:4px;font-weight:500}
details{border-block:1px solid var(--rule);margin-top:16px}
summary{cursor:pointer;font-size:15px;font-weight:600;padding:15px 0}
pre{white-space:pre-wrap;font-size:14px;background:var(--wash);padding:16px;margin-bottom:14px}
.actions{margin:24px 0 10px;flex-wrap:wrap}
.btn{display:inline-flex;justify-content:center;min-height:46px;padding:10px 18px;font-size:15px;font-weight:600;border:1px solid var(--rule);border-radius:9px}
.btn:hover,.item:hover{border-color:var(--dim)}
.primary{background:var(--ink);color:var(--paper);border-color:var(--ink)}
.primary:hover{background:var(--hot);color:#171717}
.warn{padding:16px 18px;border-left:4px solid var(--hot);background:var(--warm);margin:18px 0}
.warn.danger{border-color:var(--red);background:var(--rose)}
.single{max-width:680px;margin:6vh auto}
.single>p, .single h1{margin-bottom:20px}
.mobile{display:none}
.group{margin:22px 0 0;padding-left:12px}
@media(max-width:980px){
 .bar,main{padding-inline:22px}
 .layout{gap:3%;grid-template-columns:32% 1fr}
  .reader{padding-left:5%}
 dl{grid-template-columns:1fr 1fr}
 .bar{gap:24px}
 .item{padding:14px 10px}
}
@media(max-width:760px){
 .bar,main{padding-inline:16px}
 .bar{flex-wrap:wrap;gap:0;justify-content:space-between;padding-top:6px}
 nav{order:3;width:100%}
 nav a{min-height:50px}
 .brand{font-size:19px}
 .layout{display:block}
 main{padding-block:18px 36px}
 aside>h1{font-size:23px}
 aside>p,#queue:not(:target){display:none}
 .mobile{display:block;margin:0 0 12px;border-top:0}
 .mobile{padding-block:10px;min-height:44px}
  .reader{border:0;padding:0}
 .id.title{font-size:25px;margin-top:8px}
 .lead{margin-bottom:18px}
 .copy{font-size:16px}
 .box{padding:14px 15px}
 dl{gap:14px 10px;margin-block:18px}
 dd{font-size:14px}
 .actions .btn{flex:auto}
 .single{margin:24px auto}
}
button{font:inherit;cursor:pointer;color:inherit;background:var(--paper)}
ul,ol{list-style:none;padding:0;margin:0}
form{margin:0}
.item,.block{display:block}
.notice{padding:14px 18px;border-left:4px solid var(--green);background:var(--mint);margin-bottom:20px}
.notice a,.warn a{font-weight:600}
.section{font-size:20px;margin-block:24px 12px}
.batch article{margin:26px 0;border-top:1px solid var(--rule);padding-top:24px}
.batch{max-width:820px;margin:auto}
.batch summary{min-height:44px}
.group{margin:18px 0 8px;padding:0}
aside .btn{width:100%;margin-top:12px}
.meta-old{display:block;color:var(--dim);font-weight:400}
.changed{color:var(--rust)}
.evidence{padding:12px 0}
.evidence pre{margin:6px 0;white-space:pre-wrap}
p + .btn,details p,.back{margin-block:14px}
.back{display:inline-block;padding-block:10px}
.btn.danger{border-color:var(--red)}
.btn.danger:hover{background:var(--rose);color:var(--red)}
.primary:hover{color:#181818}
#content:focus{outline:none}
@media(max-width:480px){
 .bar{gap:0}
 .actions form,.actions .btn{width:100%}
 .btn{white-space:normal}
 .single h1{font-size:27px}
}`;
export const STYLE_HASH = 'sha256-jI3iE62Jc+qkUFvbSgTMqdaTlk9YYnEzYM9HWXEVXuI=';

const time = ms => new Date(ms).toISOString();
const display = iso => iso ? iso.replace('T', ' ').replace(/(:\d\d)\.000Z$/, '$1 UTC').replace(/Z$/, ' UTC') : 'No expiry';
const hidden = values => Object.entries(values).map(([name, value]) => `<input type="hidden" name="${esc(name)}" value="${esc(value)}">`).join('');

const paths = {
  brand: 'M2 7 12 2l10 5-10 5z M2 12l10 5 10-5 M2 17l10 5 10-5',
  Inbox: 'M3 13 6 5h12l3 8v6H3z M3 13h5l2 3h4l2-3h5',
  Library: 'M4 4v16 M9 4v16 M14 6l5 14',
  Update: 'M4 20l5-1L21 7l-4-4L5 15z M14 6l4 4',
  New: 'M5 12h14 M12 5v14',
  Delete: 'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
  check: 'M4 12l5 5L20 6',
  folder: 'M3 5h7l2 3h9v11H3z'
};
const icon = name => `<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${name === 'brand' ? 2.4 : 1.75}" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`;

function doc(title, body, area, csrf) {
  const tab = (name, url) => `<a href="${url}"${area === name ? ' aria-current="page"' : ''}>${icon(name)}${name}</a>`;
  const nav = area ? `<nav aria-label="Workspace">${tab('Inbox', '/review')}${tab('Library', '/review/library')}</nav>
<form method="post" action="/review/logout">${hidden({ csrf })}<button class="exit">Sign out</button></form>` : '';
  return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} · Shared Memory</title><style>${STYLE}</style><body><a class="skip" href="#content">Skip to content</a>
<header><div class="bar"><a class="brand" href="/review">${icon('brand')}Shared Memory</a>${nav}</div></header>
<main>${body}</main></body></html>`;
}

function single(title, body) {
  return doc(title, `<section class="single" id="content" tabindex="-1"><h1>${esc(title)}</h1>${body}</section>`);
}

export function loginPage(focus = null) {
  return single('Sign in to review', `<p>Only the configured GitHub owner can view and approve proposals. GitHub verifies identity without requesting access to repositories or other GitHub data.</p>
<form method="post" action="/review/login">${focus ? hidden({ p: focus }) : ''}<button class="btn primary">Sign in with GitHub</button></form>`);
}

export function signedInPage(next = null) {
  return single('Sign-in verified', `<p>This browser stays authorized for 12 hours. Signing out ends the session immediately.</p>
<a class="btn primary" href="${next ? `/review?p=${esc(next)}` : '/review'}">${next ? 'Open the proposal' : 'Open proposals'}</a>`);
}

export function messagePage(title, text) {
  return single(title, `<p>${esc(text)}</p><a class="btn" href="/review">Back to Inbox</a>`);
}

function workspace(area, count, list, reader, csrf, result, notice = '') {
  return doc(area, `${resultNotice(result)}${notice}<div class="layout"><aside>
<h1>${area}<span aria-hidden="true">.</span></h1><p class="small">${count}</p>
<a class="mobile" href="#queue">${count} · Show list</a>
<div id="queue"><a class="mobile" href="#content">Close list</a>${list}</div></aside>
<div class="reader" id="content" tabindex="-1">${reader}</div></div>`, area, csrf);
}

const box = (title, escapedText, kind = '') => `<section class="box ${kind}"><h3 class="tag">${title}</h3><p class="copy">${escapedText}</p></section>`;
const field = (label, value) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`;

function evidenceSection(command) {
  const parts = [];
  if (Array.isArray(command.links)) {
    const items = command.links.length
      ? command.links.map(link => `<li>${esc(String(link?.type ?? ''))} -&gt; ${esc(String(link?.target_id ?? ''))}</li>`).join('')
      : '<li>(none)</li>';
    parts.push(`<h4>Links</h4><ul>${items}</ul>`);
  }
  if (Array.isArray(command.witnesses)) {
    const items = command.witnesses.length
      ? command.witnesses.map(witness => {
        const fields = Object.entries(witness ?? {}).filter(([key]) => key !== 'kind')
          .map(([key, value]) => ` <code>${esc(key)}=${esc(typeof value === 'string' ? JSON.stringify(value) : JSON.stringify(value) ?? String(value))}</code>`).join('');
        return `<li>${esc(String(witness?.kind ?? ''))}${fields}</li>`;
      }).join('')
      : '<li>(none)</li>';
    parts.push(`<h4>Witnesses</h4><ul>${items}</ul>`);
  }
  return parts.join('');
}

function conflictSection(row) {
  const conflicts = Array.isArray(row.explicit_conflicts) ? row.explicit_conflicts : [];
  if (!conflicts.length) return '';
  const items = conflicts.map(c => `<li>${esc(String(c.type ?? ''))} ${esc(String(c.direction ?? ''))} ${esc(String(c.target_id ?? ''))} (v${esc(String(c.target_version ?? '?'))})</li>`).join('');
  return `<h4>Explicit conflict if approved</h4><p>Nothing changes while this proposal is pending. If approved, both facts show as contested until resolved by a normal versioned change or deletion.</p><ul>${items}</ul>`;
}

function versionLine(row) {
  const current = row.head_version === null ? 'none' : `v${row.head_version}${row.head_deleted ? ' (deleted)' : ''}`;
  return `from v${row.expected_version} to v${row.expected_version + 1}; current: ${current}`;
}
function card(row, csrf) {
  const command = JSON.parse(row.payload_json), put = row.operation === 'put';
  const kind = put ? (row.expected_version === 0 ? 'new fact' : 'update') : 'logical deletion';
  const head = row.head_payload && !row.head_deleted ? JSON.parse(row.head_payload) : null;
  const details = [['Collection', row.collection_id], ['Fact ID', row.fact_id], ['Version', versionLine(row)], ['Proposed by', row.creator],
    ['Created', time(row.created_at_ms)], ['Proposal expires', time(row.expires_at_ms)],
    ...(put ? [['Source', command.source], ['Observed at', command.observed_at], ['Valid from', command.valid_from], ['Valid until', command.expires_at ?? 'no expiry']] : [])];
  const reject = `<form method="post" action="/review/discard">${hidden({ csrf, collection: row.collection_id, proposal_id: row.id })}
<button>Reject and delete proposal</button></form>`;
  let decision;
  if (row.status === 'approved') {
    decision = row.approval_live
      ? `<p><strong>Approved but not yet saved</strong> (the fact changed in the meantime, or another proposal targeted the same fact). The client can still write it until ${esc(time(row.approval_expires_at_ms))}, if the version allows it; otherwise reject it.</p>`
      : '<p><strong>Approval expired.</strong> It will not be written; the client must submit a new proposal.</p>';
    decision += reject;
  } else if (row.blocked) {
    decision = `<p><strong>Cannot approve:</strong> ${esc(row.blocked)}</p>${reject}`;
  } else {
    decision = `<form method="post" action="/review/approve">${hidden({ csrf, collection: row.collection_id, proposal_id: row.id, expected_digest: row.digest })}
<button>Approve and save</button></form>${reject}
<p>Approving immediately saves this exact content. Rejecting immediately deletes the proposal text. Without a decision, the proposal expires and is deleted.</p>`;
  }
  return `<article id="p-${esc(row.id)}"><h3>${esc(row.collection_id)} / ${esc(row.fact_id)}: ${esc(kind)}</h3><dl>${details.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
${put ? conflictSection(row) : ''}
${put ? evidenceSection(command) : ''}
${put ? `<h4>Proposed content</h4><pre>${esc(command.content)}</pre>` : ''}
${head ? `<h4>${put ? 'Current content' : 'Content to be hidden'} (v${esc(row.head_version)})</h4><pre>${esc(head.content)}</pre>` : ''}
<details><summary>Exact command and digest</summary><pre>${esc(JSON.stringify(command, null, 2))}</pre>
<p>SHA-256 of the command bound to the owner: <code>${esc(row.digest)}</code></p></details>${decision}</article>`;
}

const explanations = {
  Deleted: 'Agents no longer receive this fact. The last saved text remains in history.',
  Expired: 'The validity period ended. Agents no longer receive this fact.',
  'Not valid yet': 'Agents cannot retrieve this fact until its validity period starts.'
};

function statusOf(fact, command, now) {
  if (fact.deleted) return 'Deleted';
  if (command.expires_at && Date.parse(command.expires_at) <= now) return 'Expired';
  if (Date.parse(command.valid_from) > now) return 'Not valid yet';
  return 'Current';
}

export function libraryPage({ facts, collections, csrf, selector, now, result }) {
  const more = facts.length > 400;
  const rows = facts.slice(0, 400).map(fact => {
    const command = JSON.parse(fact.last_put);
    return { ...fact, command, status: statusOf(fact, command, now) };
  });
  const selected = rows.find(row => String(row.selector) === selector) ?? rows[0];
  const list = collections.map(collection => {
    const items = rows.filter(row => row.collection_id === collection).map(row =>
      `<li><a class="item" href="/review/library?fact=${esc(row.selector)}"${row === selected ? ' aria-current="page"' : ''}>
<span class="id">${esc(row.id)}</span><span class="row">${row.status} · v${esc(row.version)}</span></a></li>`).join('');
    return `<section><h2 class="group row">${icon('folder')}${esc(collection)}</h2>
${items ? `<ul>${items}</ul>` : `<p class="small">${more ? 'No facts shown.' : 'No stored facts.'}</p>`}
<a class="btn" href="/review/export?collection=${encodeURIComponent(collection)}">Export ${esc(collection)} (JSON)</a></section>`;
  }).join('');
  const reader = selected ? storedFact(selected, csrf) : '<h2>Library is empty</h2><p>Saved facts will appear here.</p>';
  return workspace('Library', `${rows.length} stored fact${rows.length === 1 ? '' : 's'}${more ? ' shown' : ''}`,
    list, reader, csrf, result, more ? '<p class="warn">Only the first 400 facts are shown. More exist. Export a collection to inspect the full set.</p>' : '');
}

function storedFact(fact, csrf) {
  const c = fact.command;
  return `<article><div class="row">${icon('folder')}${esc(fact.collection_id)} · v${esc(fact.version)} · <strong>${fact.status}</strong></div>
<h2 class="id title">${esc(fact.id)}</h2>
${explanations[fact.status] ? `<p class="warn">${explanations[fact.status]}</p>` : ''}
${box(fact.deleted ? 'Last saved version · kept in history' : 'Stored content', esc(c.content))}
<dl>${field('Source', c.source)}${field('Valid from', display(c.valid_from))}${field('Valid until', display(c.expires_at))}
${field('Observed', display(c.observed_at))}${field('Saved versions', fact.versions)}</dl>
<details><summary>Manage memory</summary><p>Permanent deletion removes the text of every version.</p>
<form method="post" action="/review/purge">${hidden({ csrf, collection: fact.collection_id, fact_id: fact.id })}
<div class="actions"><button class="btn danger">Review permanent deletion…</button></div></form></details></article>`;
}

export function purgePage({ fact, csrf }) {
  return doc('Permanent deletion', `<section id="content" tabindex="-1" class="single"><h1>Permanently delete ${esc(fact.collection_id)} / ${esc(fact.id)}?</h1>
${fact.last_put ? `<p class="box copy">${esc(JSON.parse(fact.last_put).content)}</p>` : ''}
<p>Text from all ${esc(fact.versions)} saved versions, related proposals and search indexes will be deleted. Only a minimal record remains with the fact ID, last version, actor and time. The ID cannot be reused.</p>
<p><strong>This cannot be undone.</strong> Cloudflare retains database recovery copies for up to 7 days. Until then, text remains recoverable through those copies. Export the collection first if you want a copy.</p>
<div class="actions"><a class="btn primary" href="/review/library?fact=${esc(fact.selector)}">Cancel</a>
<form method="post" action="/review/purge/confirm">${hidden({ csrf, collection: fact.collection_id, fact_id: fact.id, confirm: 'permanent' })}
<button class="btn danger">Yes, permanently delete</button></form></div></section>`, 'Library', csrf);
}

/** One form per collection: the approvable pending proposals shown above, each bound to its digest. */
function approveAll(pending, csrf, limit) {
  const byCollection = new Map();
  for (const row of pending.filter(r => r.operation === 'put' && !r.blocked)) byCollection.set(row.collection_id, [...(byCollection.get(row.collection_id) ?? []), row]);
  return [...byCollection].filter(([, list]) => list.length > 1).map(([collection, list]) => {
    const items = list.slice(0, limit);
    return `<form method="post" action="/review/approve-all">${hidden({ csrf, collection })}${items.map(r => `<input type="hidden" name="item" value="${esc(`${r.id}:${r.digest}`)}">`).join('')}
<button>Approve and save all ${items.length} pending proposals for ${esc(collection)} shown above</button></form>`;
  }).join('');
}

function resultNotice({ done, deleted, unsaved, skipped, discarded, purged } = {}) {
  const notices = [];
  if (done) notices.push(`Saved ${done} fact${done === 1 ? '' : 's'}.`);
  if (deleted) notices.push(`Deleted ${deleted} fact${deleted === 1 ? '' : 's'}.`);
  if (!done && !deleted && (unsaved || skipped)) notices.push('Nothing was saved.');
  if (unsaved) notices.push(`<a href="/review#unsaved">Approved but not saved: ${unsaved}</a>.`);
  if (skipped) notices.push(`Skipped ${skipped} because the proposal changed, expired or was no longer available.`);
  if (discarded === 1) notices.push('Proposal discarded.');
  if (purged === 1) notices.push('Fact permanently deleted.');
  return notices.length ? `<p class="notice" role="status">${notices.join(' ')}</p>` : '';
}

export function reviewPage({ rows, more, csrf, collections, batchLimit = 25, result, focus = null }) {
  const pending = rows.filter(r => r.status === 'pending'), approved = rows.filter(r => r.status === 'approved');
  if (focus) {
    const body = rows.length ? rows.map(r => card(r, csrf)).join('')
      : `<p>${focus.saved ? 'This proposal has already been saved.' : 'This proposal is no longer available: it was rejected or expired.'}</p>`;
    return doc('Proposal', `<h1>Proposal</h1>${body}<p><a href="/review">All proposals and stored memory</a></p>`);
  }
  const section = (title, list, empty) => `<h2>${esc(title)} (${list.length})</h2>${list.length ? list.map(r => card(r, csrf)).join('') : `<p>${esc(empty)}</p>`}`;
  return doc('Proposals to review', `<h1 id="content">Proposals to review</h1><a href="/review/library">Library</a>
<p>Collections: ${esc(collections.join(', '))}. You approve an exact command: a client change requires new approval.</p>
${resultNotice(result)}
<form method="post" action="/review/logout">${hidden({ csrf })}<button>Sign out</button></form>
${section('Pending', pending, 'No pending proposals.')}
${pending.some(r => r.operation === 'delete') ? '<p>Deletions require individual approval.</p>' : ''}
${approveAll(pending, csrf, batchLimit)}
${approved.length ? `<section id="unsaved">${section('Approved but not saved', approved, '')}</section>` : ''}
${more ? '<p>Only the oldest proposals are shown; the others will appear later.</p>' : ''}
`);
}
