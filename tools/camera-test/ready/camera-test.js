var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// tools/camera-test/main.js
var import_node_fs = __toESM(require("node:fs"), 1);
var import_node_http = __toESM(require("node:http"), 1);
var import_node_https = __toESM(require("node:https"), 1);
var import_node_os = __toESM(require("node:os"), 1);
var import_node_path = __toESM(require("node:path"), 1);
var import_node_child_process = require("node:child_process");
var import_node_sdk = require("@smartspectra/node-sdk");
var import_messages = require("@smartspectra/node-sdk/messages");

// src/points.js
var PARTS = {
  outline: [10, 297, 284, 389, 454, 361, 397, 379, 400, 152, 176, 150, 172, 132, 234, 162, 54, 67],
  lipsOut: [61, 40, 37, 0, 267, 270, 291, 321, 314, 17, 84, 91],
  lipsIn: [78, 80, 82, 13, 312, 310, 308, 318, 317, 14, 87, 88],
  eyeA: [33, 161, 159, 157, 133, 154, 145, 163],
  eyeB: [263, 388, 386, 384, 362, 381, 374, 390],
  browA: [70, 63, 105, 66, 107],
  browB: [300, 293, 334, 296, 336],
  nose: [6, 195, 4, 2, 129, 358],
  iris: [468, 473]
};
var RANGE = {};
var PICKED = [];
for (const [name, list] of Object.entries(PARTS)) {
  RANGE[name] = [PICKED.length, PICKED.length + list.length];
  PICKED.push(...list);
}
var COUNT = PICKED.length;
function pick(points, frameHeight) {
  const out = new Float32Array(COUNT * 2);
  PICKED.forEach((index, i) => {
    out[i * 2] = points[index].x / frameHeight;
    out[i * 2 + 1] = points[index].y / frameHeight;
  });
  return out;
}

// tools/camera-test/notes.js
var BREATH = 6e3;
var mean = (l) => l.reduce((s, v) => s + v, 0) / l.length;
function match(a, b) {
  const x = mean(a), y = mean(b);
  let xy = 0, xx = 0, yy = 0;
  a.forEach((v, i) => {
    xy += (v - x) * (b[i] - y);
    xx += (v - x) ** 2;
    yy += (b[i] - y) ** 2;
  });
  return xx && yy ? xy / Math.sqrt(xx * yy) : 0;
}
function following(breath, zero, from, to, lag) {
  const s = breath.filter((b) => b[0] >= from && b[0] <= to);
  if (s.length < 20 || s.at(-1)[0] - s[0][0] < (to - from) * 0.7) return 0;
  return match(s.map((b) => b[2]), s.map((b) => -Math.cos((b[0] - lag + zero) / BREATH * 2 * Math.PI)));
}
function report(L) {
  const zero = L.zero ?? 0, sec = (ms) => `${(ms / 1e3).toFixed(1)}s`, out = [];
  const at = (id) => L.steps.find((s) => s[1] === id)?.[0], after = (id) => {
    const i = L.steps.findIndex((s) => s[1] === id);
    return L.steps[i + 1]?.[0] ?? L.end;
  };
  const run2 = L.ranAt ?? L.states.find((s) => s[1] === "Running")?.[0];
  const held = (list) => {
    const m = {};
    list.forEach((h, i) => {
      m[h[1]] = (m[h[1]] ?? 0) + (list[i + 1]?.[0] ?? L.end) - h[0];
    });
    return Object.entries(m).map(([k, v]) => `${k} (${sec(v)})`).join(", ") || "none";
  };
  const first = (list, from, ok = () => true) => list.find((x) => x[0] >= from && ok(x))?.[0];
  const span = (from, t) => t === void 0 || from === void 0 ? "never" : sec(t - from);
  let lag = 0, best = 0;
  for (const id of ["quiet1", "quiet2", "back"]) if (at(id) !== void 0) for (let l = 0; l < BREATH; l += 200) {
    const m = following(L.breath, zero, after(id) - 24e3, after(id), l);
    if (m > best) {
      best = m;
      lag = l;
    }
  }
  const starts = (from, to) => {
    for (let t = from; t + 9e3 <= to; t += 500) if (following(L.breath, zero, t, t + 9e3, lag) > 0.7) return t;
  };
  out.push("STILL HERE CAMERA TEST", `Ended after ${sec(L.end)}: ${L.why}.`, "");
  out.push(`Presage running after: ${span(0, run2)}`);
  if (L.ranWhy) out.push(`How I knew: ${L.ranWhy}.`);
  if (L.tries?.length) out.push(`Tried: ${L.tries.map((t) => `${t[1]} at ${sec(t[0])}`).join(", ")}.`);
  if (L.cameras) out.push(`Cameras: ${L.cameras.join(", ") || "none found"}.`);
  if (L.reach) out.push(`Can this PC reach Presage: ${L.reach}.`);
  if (run2 === void 0) {
    out.push("", `Presage went through: ${L.states.map((s) => `${s[1]} ${sec(s[0])}`).join(", ") || "nothing"}`);
    out.push(`Camera checks: ${held(L.hints)}`, `Batches of readings: ${L.batches ?? 0}`);
    out.push(`Errors: ${L.errors.map((e) => `${sec(e[0])} code ${e[1]}: ${e[2]}`).join(" | ") || "none"}`);
    return out.join("\n") + "\n";
  }
  out.push("", "1. BREATHING (times count from when Presage started running)");
  out.push(`First reading: ${span(run2, first(L.breath, run2))}. Marked steady: ${span(run2, first(L.breath, run2, (b) => b[3]))}.`);
  out.push(`Best match with the ring: ${best.toFixed(2)} (1 is perfect, above 0.7 counts as following), ${sec(lag)} behind it.`);
  if (at("quiet1") !== void 0) out.push(`Follows the ring from: ${span(run2, best > 0.7 ? starts(at("quiet1"), after("quiet1")) : void 0)}`);
  if (at("quiet2") !== void 0) {
    const t = at("quiet2");
    out.push(`After talking, steady again in ${span(t, first(L.breath, t, (b) => b[3]))}, follows the ring again in ${span(t, best > 0.7 ? starts(t, after("quiet2")) : void 0)}.`);
  }
  if (at("talk") !== void 0) {
    const s = L.breath.filter((b) => b[0] >= at("talk") && b[0] < after("talk"));
    out.push(`While talking: ${s.length} readings, ${s.length ? Math.round(s.filter((b) => b[3]).length / s.length * 100) : 0}% marked steady.`);
  }
  out.push("", "2. LEAVING THE PICTURE");
  if (at("leave") !== void 0) {
    const a = at("leave"), b = after("leave"), last = (l) => l.filter((x) => x[0] >= a && x[0] < b).at(-1)?.[0];
    const sat = first(L.hints, a, (h) => h[1] === "NoFaceFound" && h[0] < b), tail = L.breath.filter((x) => x[0] >= b - 5e3 && x[0] < b);
    out.push(`Asked to leave at ${sec(a)}, called back at ${sec(b)}.`);
    out.push(`Presage said "no face" after ${span(a, sat)}. Last face points after ${span(a, last(L.face))}.`);
    out.push(tail.length ? `The breathing line KEPT SENDING while away: ${tail.length} readings in the last 5 seconds, ${tail.filter((x) => x[3]).length} marked steady, moving by ${(Math.max(...tail.map((x) => x[2])) - Math.min(...tail.map((x) => x[2]))).toFixed(4)}.` : `The breathing line stopped, ${span(a, last(L.breath))} after being asked to leave.`);
    out.push(`Coming back: face points in ${span(b, first(L.face, b))}, breathing in ${span(b, first(L.breath, b))}, steady in ${span(b, first(L.breath, b, (x) => x[3]))}, follows the ring in ${span(b, best > 0.7 ? starts(b, after("back")) : void 0)}.`);
  } else out.push("Not reached.");
  out.push("", "3. WI-FI OFF");
  if (at("wifi") !== void 0) {
    const off = first(L.network, at("wifi") - 5e3, (n) => n[1] === "off"), from = off ?? at("wifi"), end = (l) => l.at(-1)?.[0], err = first(L.errors, at("wifi"));
    out.push(off === void 0 ? "I didn't see the network go off, so these count from when I asked." : `Network went off at ${sec(off)}.`);
    out.push(`Last breathing reading ${span(from, end(L.breath))} later, last pulse ${span(from, end(L.pulse))}, last face points ${span(from, end(L.face))}.`);
    out.push(err === void 0 ? "No error appeared before the test ended." : `Presage gave an error ${span(from, err)} after.`);
  } else out.push("Not reached.");
  out.push("", "4. PULSE AND FACE");
  out.push(`Heart rate first seen: ${span(run2, first(L.pulse, run2))}. Marked steady: ${span(run2, first(L.pulse, run2, (p) => p[4]))}.`);
  const f = L.face.filter((x) => x[0] >= (at("quiet1") ?? run2) && x[0] < (after("quiet1") ?? L.end)), len = (f.at(-1)?.[0] - f[0]?.[0]) / 1e3;
  out.push(f.length > 1 ? `Face points: ${(f.length / len).toFixed(1)} times a second.` : `Face points: none.${L.oddFace ? ` (Presage sent ${L.oddFace} points, not 478.)` : ""}`);
  out.push("", `Camera warnings: ${held(L.hints)}`);
  out.push(`Errors: ${L.errors.map((e) => `${sec(e[0])} code ${e[1]}: ${e[2]}`).join(" | ") || "none"}`);
  return out.join("\n") + "\n";
}

// tools/camera-test/page.html
var page_default = '<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Still Here camera test</title>\n<style>\n*{box-sizing:border-box}[hidden]{display:none!important}\nbody{margin:0;height:100vh;background:#1b1440;color:#fff1d6;font:18px/1.4 system-ui,sans-serif;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.1fr);overflow:hidden}\n#you{position:relative;background:#171036}canvas{position:absolute;inset:0;width:100%;height:100%}\n#face{transform:scaleX(-1)}#line{top:auto;height:90px;bottom:0}\n#tag{position:absolute;left:24px;top:20px;color:#a79fcb;max-width:30ch}\nmain{display:grid;align-content:center;justify-items:start;gap:16px;padding:5vw;position:relative}\nh1{font-size:clamp(38px,5vw,76px);line-height:1.02;letter-spacing:-.03em;margin:0;font-weight:900;text-wrap:balance}\np{margin:0;color:#cfc6ea;font-size:22px;max-width:34ch}\nbutton{font:inherit;font-weight:700;border:0;border-radius:99px;background:#ffc94d;color:#1b1440;padding:16px 34px;cursor:pointer;font-size:20px}\n#stop{position:absolute;right:28px;bottom:24px;background:none;color:#a79fcb;font-size:16px;padding:10px}\n#left{font-size:30px;color:#ffc94d;font-variant-numeric:tabular-nums}\n#ring{width:190px;height:190px;border-radius:50%;border:8px solid #ffc94d;margin:10px 0}\n#hint{color:#ff9a80;min-height:1.4em}\npre{white-space:pre-wrap;font:15px/1.5 ui-monospace,Consolas,monospace;margin:0;max-height:52vh;overflow:auto;color:#fff1d6}\n</style></head><body>\n<div id="you"><canvas id="face"></canvas><canvas id="line"></canvas><div id="tag">You\'ll appear here as a drawing, made from your real readings.</div></div>\n<main>\n  <h1 id="big">Ready when you are</h1>\n  <p id="small">This takes up to 9 minutes and uses up to about 18 credits. I\'ll tell you what to do, out loud too, so turn your sound up. I keep the notes.</p>\n  <div id="ring" hidden></div><div id="left"></div><p id="hint"></p>\n  <pre id="notes" hidden></pre>\n  <button id="go">Start</button><button id="stop" hidden>Stop the test</button>\n</main>\n<script type="module">var ot={outline:[10,297,284,389,454,361,397,379,400,152,176,150,172,132,234,162,54,67],lipsOut:[61,40,37,0,267,270,291,321,314,17,84,91],lipsIn:[78,80,82,13,312,310,308,318,317,14,87,88],eyeA:[33,161,159,157,133,154,145,163],eyeB:[263,388,386,384,362,381,374,390],browA:[70,63,105,66,107],browB:[300,293,334,296,336],nose:[6,195,4,2,129,358],iris:[468,473]},S={},N=[];for(let[d,t]of Object.entries(ot))S[d]=[N.length,N.length+t.length],N.push(...t);var q=N.length;var C={night:"#1b1440",body:"#271d5c",cream:"#fff1d6",gold:"#ffc94d",coral:"#ff6b4a",dim:"#8e86b8"};var H=Math.PI*2,b=(d,t,o)=>d+(t-d)*o,K=d=>[1,3,5].map(t=>parseInt(d.slice(t,t+2),16)),B=(d,t,o)=>{let i=K(d),a=K(t);return`rgb(${i.map((n,e)=>Math.round(b(n,a[e],o))).join()})`},it=(d,t,o)=>{let i=e=>e.match(/\\d+/g).map(Number),a=i(d),n=i(t);return`rgb(${a.map((e,h)=>Math.round(b(e,n[h],o))).join()})`};function c(d,t,o=!1,i=!0){let a=t.length,n=e=>o?t[(e+a)%a]:t[Math.max(0,Math.min(a-1,e))];i&&d.moveTo(t[0][0],t[0][1]);for(let e=0;e<(o?a:a-1);e++){let h=n(e-1),r=n(e),s=n(e+1),u=n(e+2);d.bezierCurveTo(r[0]+(s[0]-h[0])/6,r[1]+(s[1]-h[1])/6,s[0]-(u[0]-r[0])/6,s[1]-(u[1]-r[1])/6,s[0],s[1])}o&&d.closePath()}var j=class{points=null;home=null;chest=0;fade={features:0,body:0,heart:0,big:0,dim:0};constructor(t={}){this.look={hair:"curls",glasses:!1,beard:!1,...t}}update(t,o){if(t.face){this.points=t.face;let e=V(t.face),h=this.home?1-Math.exp(-o/4e3):1;this.home??={x:e.x,y:e.y,h:e.h},this.home.x=b(this.home.x,e.x,h),this.home.y=b(this.home.y,e.y,h),this.home.h=b(this.home.h,e.h,h)}t.breath!==null&&(this.chest+=(t.breath-this.chest)*(1-Math.exp(-o/140)));let i=t.level==="away"||t.level==="silent"||t.level==="waiting";i||(this.kept=t.level);let a=i?this.kept:t.level,n={features:a==="face"?1:0,body:a==="face"||a==="breath"?1:0,heart:t.heartKnown||i&&this.fade.heart>.5?1:0,big:a==="pulse"?1:0,dim:i?1:0};for(let e in n){let h=n[e]-this.fade[e],r=o/550;this.fade[e]=Math.abs(h)<=r?n[e]:this.fade[e]+Math.sign(h)*r}this.beat=t.beat}draw(t,o,i){t.clearRect(0,0,o,i);let{features:a,body:n,dim:e}=this.fade,h=Math.min(i*.37,o*.56);this.ink=B(C.cream,C.dim,e),this.lw=Math.max(2.5,h*.021),t.lineCap=t.lineJoin="round",!this.points&&n>0&&(this.points=at());let r=this.points&&this.place(o,i,h);if(r&&n>0){t.save(),t.globalAlpha=A(n);let s=this.ink,u=B(C.cream,C.night,.72),f=this.near>0?it(s,u,this.near):s;this.ink=f,this.backHair(t,r),this.ink=s,this.torso(t,r,o,i),this.ink=f,this.headShape(t,r),a>0&&(t.globalAlpha=A(n)*A(a),this.ink=s,this.features(t,r),this.ink=f,t.globalAlpha=A(n)),this.frontHair(t,r),this.look.glasses&&a>0&&(t.globalAlpha=A(n)*A(a),this.glasses(t,r)),t.restore()}this.heart(t,o,i,h,r)}place(t,o,i){i*=b(1,1.08,A(1-this.fade.features));let a=this.home??V(this.points),n=i/a.h,e=A(this.chest),h=this.near=A(1-this.fade.features),r=t*.5,s=o*b(.42,.03,h),u=[];for(let E=0;E<q;E++)u.push([r+(this.points[E*2]-a.x)*n,s+(this.points[E*2+1]-a.y)*n]);let f=E=>u.slice(...S[E]),g=f("outline"),p=g[0],l=g[9],y=g[4],k=g[14],T=[(p[0]+l[0])/2,(p[1]+l[1])/2],x=Math.hypot(p[0]-l[0],p[1]-l[1])/2,w=Math.atan2(p[0]-l[0],l[1]-p[1]),$=i*.405,P=f("nose")[2],M=((P[0]-k[0])/Math.max(1,y[0]-k[0])-.5)*2,I=Math.cos(w),R=Math.sin(w),O=i*.5;return{S:i,p:u,part:f,o:g,mid:T,high:x,lean:w,turn:M,at:(E,nt,st=0)=>{let U=E*$*(1-Math.abs(M)*.1)-st*M*$*.55,G=-nt*O;return[T[0]+U*I-G*R,T[1]+U*R+G*I]},chin:l,breath:e,ox:r,oy:s,wide:$}}stroke(t,o=1,i=this.ink){t.lineWidth=this.lw*o,t.strokeStyle=i,t.stroke()}fill(t,o=C.body){t.fillStyle=o,t.fill()}torso(t,o,i,a){let{S:n,breath:e,ox:h,oy:r}=o,s=b(h,o.mid[0],.8),u=r+n*.34,f=e*n*.075,g=1+e*.065,p=r+n*.68-f*.55,l=r+n*.89-f,y=n*.84*g,k=n*.2,T=o.mid[0]*.5+s*.5,x=[[T-k*1.02,u],[s-k,p-n*.1],[s-k*1.35,p],[s-n*.52*g,l-n*.055],[s-y,l+n*.15],[s-y*1.09,l+n*.55],[s-y*1.13,a+60]],w=x.map(([$,P],M)=>[(M?2*s:2*T)-$,P]).reverse();t.beginPath(),c(t,x),t.lineTo(w[0][0],w[0][1]),c(t,w,!1,!1),t.closePath(),this.fill(t),t.beginPath(),c(t,x),c(t,w),this.stroke(t),t.beginPath(),c(t,[[s-k*1.5,p+n*.012],[s-k*.95,p+n*.13],[s,p+n*.185],[s+k*.95,p+n*.13],[s+k*1.5,p+n*.012]]),this.stroke(t);for(let $ of[-1,1])t.beginPath(),c(t,[[s+$*y*.78,l+n*.47],[s+$*y*.8,l+n*.66],[s+$*y*.8,a+60]]),this.stroke(t);this.spot=[s+n*.3*g*(1-this.near*.9),l+n*.34]}headShape(t,o){let{at:i,o:a}=o;for(let h of[-1,1]){let r=[[.97,.2,.5],[1.13,.27,.6],[1.17,.08,.62],[1.08,-.13,.58],[.95,-.16,.5]].map(([s,u,f])=>i(h*s,u,f));t.beginPath(),c(t,r),this.fill(t),this.stroke(t)}let n=[...a.slice(3,16)],e=[[-.84,.86,.25],[-.5,1.17,.4],[0,1.27,.45],[.5,1.17,.4],[.84,.86,.25]].map(h=>i(...h));t.beginPath(),c(t,[...n,...e],!0),this.fill(t),t.beginPath(),this.look.hair==="none"?c(t,[...n,...e],!0):c(t,n),this.stroke(t),this.look.beard&&this.beard(t,o)}features(t,o){let{part:i,S:a,turn:n}=o,e=i("nose");for(let l of["browA","browB"])t.beginPath(),c(t,i(l).map(([y,k])=>[y,k-a*.022])),this.stroke(t,1.45);let h=n>0?5:4,r=h===5?4:5,[s,,u,f]=e,g=e[h],p=e[r];t.beginPath(),c(t,[[b(p[0],f[0],.12),b(p[1],f[1],.1)],[b(p[0],f[0],.5),f[1]+a*.012],[f[0],f[1]+a*.02],[b(g[0],f[0],.5),f[1]+a*.012],[b(g[0],f[0],.12),b(g[1],f[1],.1)]]),this.stroke(t);for(let[l,y]of[["eyeA",0],["eyeB",1]])this.eye(t,i(l),i("iris")[y],a);this.mouth(t,i("lipsOut"),i("lipsIn"),a)}eye(t,o,i,a){let n=(o[0][0]+o[4][0])/2,e=(o[0][1]+o[4][1])/2;o=o.map(([x,w])=>[n+(x-n)*1.16,e+(w-e)*1.16]);let[h,r,s,u,f,g,p,l]=o,y=Math.hypot(f[0]-h[0],f[1]-h[1]),k=(Math.hypot(r[0]-l[0],r[1]-l[1])+Math.hypot(s[0]-p[0],s[1]-p[1])+Math.hypot(u[0]-g[0],u[1]-g[1]))/3,T=Math.max(0,Math.min(1,(k/y-.08)/.18));if(T>.06){let x=(P,M)=>[P[0],P[1]-a*.02*M*T],w=[h,x(r,1),x(s,1.35),x(u,1),f],$=[g,p,l].map(P=>x(P,-.55));t.save(),t.beginPath(),c(t,w),c(t,[f,...$,h],!1,!1),t.closePath(),this.fill(t,this.ink),t.clip(),t.beginPath(),t.arc(i[0],i[1]-a*.004,a*.034,0,H),this.fill(t,C.night),t.restore(),t.beginPath(),c(t,w),this.stroke(t,1.2)}else{let x=(w,$)=>[(w[0]+$[0])/2,(w[1]+$[1])/2+a*.01];t.beginPath(),c(t,[h,x(r,l),x(s,p),x(u,g),f]),this.stroke(t,1.35)}}mouth(t,o,i,a){let[n,e,h,r,s,u,f,g,p,l,y,k]=i,T=Math.hypot(r[0]-l[0],r[1]-l[1])/a,x=(P,M)=>[b(P[0],M[0],.6),b(P[1],M[1],.6)],w=x(n,o[0]),$=x(f,o[6]);if(T>.02){let P=[w,e,h,r,s,u,$],M=[g,p,l,y,k];t.beginPath(),c(t,[...P,...M],!0),this.fill(t,C.night),t.save(),t.clip(),Math.hypot($[0]-w[0],$[1]-w[1])/a>.3&&T>.05&&(t.beginPath(),c(t,P),t.lineTo($[0],$[1]+a*.03),c(t,[u,s,r,h,e].map(([R,O])=>[R,O+a*.034]),!1,!1),t.closePath(),this.fill(t,this.ink)),t.restore(),t.beginPath(),c(t,[...P,...M],!0),this.stroke(t)}else t.beginPath(),c(t,[w,...[e,h,r,s,u].map((P,M)=>{let I=[k,y,l,p,g][M];return[(P[0]+I[0])/2,(P[1]+I[1])/2]}),$]),this.stroke(t,1.1);t.globalAlpha*=.6,t.beginPath(),c(t,[o[8],o[9],o[10]].map(([P,M])=>[P,M+a*.008])),this.stroke(t,.7),t.globalAlpha/=.6}glasses(t,o){let{part:i,S:a,at:n}=o,e=a*.135,h=["eyeA","eyeB"].map(p=>{let l=i(p);return[(l[0][0]+l[4][0])/2,(l[0][1]+l[4][1])/2+a*.012]});t.beginPath();for(let[p,l]of h)t.moveTo(p+e,l),t.arc(p,l,e,0,H);let[r,s]=h,u=Math.hypot(s[0]-r[0],s[1]-r[1]),f=(s[0]-r[0])/u,g=(s[1]-r[1])/u;c(t,[[r[0]+f*e,r[1]+g*e],[(r[0]+s[0])/2,(r[1]+s[1])/2-a*.02],[s[0]-f*e,s[1]-g*e]]),c(t,[[r[0]-f*e,r[1]-g*e],n(-1,.2,.45)]),c(t,[[s[0]+f*e,s[1]+g*e],n(1,.2,.45)]),this.stroke(t,.85)}beard(t,o){let{o:i,part:a}=o,n=a("lipsOut")[9];t.beginPath();for(let e=5;e<13;e++)for(let[h,r,s]of[[.15,.1,.2],[.5,.24,.34],[.8,.1,.2]]){let u=b(i[e][0],i[e+1][0],h),f=b(i[e][1],i[e+1][1],h);e===5&&h<.5||e===12&&h>.5||(t.moveTo(b(u,n[0],r),b(f,n[1],r)),t.lineTo(b(u,n[0],s),b(f,n[1],s)))}this.stroke(t,.75)}backHair(t,o){let{at:i}=o,a=this.look.hair,n=e=>e.map(h=>i(...h));if(a==="long"&&(t.beginPath(),c(t,n([[-.6,1.1,.4],[-1.12,.7,.7],[-1.3,0,.9],[-1.36,-.7,1],[-1.5,-1.45,1],[-1.05,-1.75,1],[0,-1.5,1],[1.05,-1.75,1],[1.5,-1.45,1],[1.36,-.7,1],[1.3,0,.9],[1.12,.7,.7],[.6,1.1,.4]]),!0),this.fill(t),this.stroke(t)),a==="bun"&&(t.beginPath(),c(t,n([[-.36,1.38,.8],[-.4,1.68,.9],[0,1.9,.95],[.4,1.68,.9],[.36,1.38,.8],[0,1.25,.7]]),!0),this.fill(t),this.stroke(t),t.beginPath(),c(t,n([[.24,1.5,.85],[.18,1.7,.9],[-.06,1.75,.9],[-.2,1.6,.9],[-.06,1.48,.9],[.05,1.56,.9]])),this.stroke(t,.8)),a==="locs")for(let e of[-1,1])for(let[h,r,s,u]of[[.62,1.15,-1.2,1.46],[.84,.95,-1.42,1.28],[.96,.7,-1.3,1.08]])t.beginPath(),c(t,n([[e*h,r,.6],[e*(u+.02),.35,.8],[e*(u+.06),-.5,.9],[e*u,s,.9]])),this.stroke(t,5.4),this.stroke(t,3.4,C.body);a==="curls"&&this.curls(t,o)}curls(t,o){let{at:i}=o,a=[],n=11;for(let e=0;e<=n;e++){let h=b(-.3,Math.PI+.3,e/n);a.push([Math.cos(h)*1.2,.42+Math.sin(h)*1.06])}t.beginPath(),a.forEach(([e,h],r)=>{if(!r)return t.moveTo(...i(e,h,.55));let[s,u]=a[r-1],f=([p,l],y)=>{let k=Math.hypot(p,l-.42);return i(p+p/k*y,l+(l-.42)/k*y,.55)},g=(p,l)=>[p[0]+(p[0]-l[0])*.22,p[1]+(p[1]-l[1])*.22];t.bezierCurveTo(...f(g([s,u],[e,h]),.36),...f(g([e,h],[s,u]),.36),...i(e,h,.55))}),this.fill(t),this.stroke(t)}frontHair(t,o){let{at:i,o:a}=o,n=this.look.hair,e=s=>s.map(u=>i(...u)),h=a[15],r=a[3];if(n==="curls"){t.beginPath();let s=[[-.98,.42],[-.8,.8],[-.42,.9],[0,.95],[.42,.9],[.8,.8],[.98,.42]];s.forEach(([u,f],g)=>{let p=g===0?h:g===s.length-1?r:i(u,f,.02);if(!g)return t.moveTo(...p);let[l,y]=s[g-1],k=i((u+l)/2,(f+y)/2-.13,.02);t.quadraticCurveTo(k[0],k[1],p[0],p[1])}),this.stroke(t)}if(n==="short"){t.beginPath(),c(t,[h,...e([[-1.03,.75,.3],[-.8,1.16,.4],[-.3,1.38,.45],[.3,1.38,.45],[.8,1.16,.4],[1.03,.75,.3]]),r,...e([[.8,.72,.05],[.3,.84,0],[-.3,.84,0],[-.8,.72,.05]])],!0),this.fill(t),this.stroke(t);for(let[s,u]of[[-.55,1.02],[-.2,1.1],[.2,1.1],[.55,1.02],[-.38,1.22],[0,1.27],[.38,1.22],[-.78,.86],[.78,.86]]){t.beginPath();let f=s<0?1:-1;c(t,e([[s-.05,u-.035*f,.3],[s+.05,u+.035*f,.3]])),this.stroke(t,.8)}}if(n==="long"||n==="bun"||n==="locs"){let s=e([[-1.05,.72,.4],[-.72,1.2,.5],[0,1.4,.55],[.72,1.2,.5],[1.05,.72,.4]]),u=e(n==="long"?[[.86,.62,.1],[.55,.84,.02],[.12,1.02,0],[-.4,.9,0],[-.8,.66,.05]]:[[.82,.7,.05],[.4,.93,0],[0,.98,0],[-.4,.93,0],[-.82,.7,.05]]);t.beginPath(),c(t,[h,...s,r,...u],!0),this.fill(t),this.stroke(t);let f=n==="locs"?[[-.5,.88,1.28],[0,.98,1.4],[.5,.88,1.28]]:n==="bun"?[[-.4,.93,1.3],[.4,.93,1.3]]:[];for(let[g,p,l]of f)t.beginPath(),c(t,e([[g,p,0],[g*.86,(p+l)/2,.3],[g*.55,l,.5]])),this.stroke(t,.75);n==="long"&&(t.beginPath(),c(t,e([[.15,.98,0],[.2,1.2,.3],[.12,1.4,.5]])),this.stroke(t,.75))}if(n==="wrap"){t.beginPath(),c(t,[h,...e([[-1.16,.8,.4],[-1.02,1.42,.55],[-.3,1.78,.6],[.5,1.72,.6],[1.1,1.3,.55],[1.16,.78,.4]]),r,...e([[.72,.72,.02],[0,.84,0],[-.72,.72,.02]])],!0),this.fill(t),this.stroke(t);for(let s of[[[-.95,.62,.1],[-.2,1.05,.1],[.9,1.5,.5]],[[.95,.62,.1],[.35,1.05,.1],[-.75,1.58,.55]]])t.beginPath(),c(t,e(s)),this.stroke(t,.8);t.beginPath(),c(t,e([[.05,1.12,0],[-.18,1.36,0],[.1,1.46,0],[.34,1.3,0],[.25,1.1,0]]),!0),this.fill(t),this.stroke(t)}}heart(t,o,i,a){let{heart:n,big:e,dim:h}=this.fade,r=Math.max(n,e);if(!r)return;let s=A(e),u=this.spot??[o/2,i*.42],f=b(u[0],o/2,s),g=b(u[1],i*.42,s),p=b(a*b(.058,.1,this.near??0),a*.44,s),l=this.beat,y=l==null?0:l<90?l/90:Math.max(0,1-(l-90)/330)**2,k=p*(1+y*b(.3,.15,s)),T=n>0?A(n):0;t.save(),t.translate(f,g),t.scale(k,k),t.globalAlpha=A(r),t.beginPath(),t.moveTo(0,.88),t.bezierCurveTo(-.22,.74,-1.04,.28,-1.02,-.32),t.bezierCurveTo(-1,-.92,-.22,-.98,0,-.42),t.bezierCurveTo(.22,-.98,1,-.92,1.02,-.32),t.bezierCurveTo(1.04,.28,.22,.74,0,.88),t.closePath(),t.restore(),t.globalAlpha=A(r)*T*b(1,.16+y*.4,s),this.fill(t,B(C.coral,C.dim,h)),t.globalAlpha=A(r),this.stroke(t,b(.5,1.5,s),B(C.coral,C.dim,Math.max(h,1-T))),t.globalAlpha=1}},A=d=>d*d*(3-2*d);function V(d){let t=e=>[d[e*2],d[e*2+1]],o=t(0),i=t(9),a=t(14),n=t(4);return{x:(a[0]+n[0])/2,y:(o[1]+i[1])/2,h:Math.hypot(o[0]-i[0],o[1]-i[1])}}function at(){let d=new Float32Array(q*2);for(let o=0;o<18;o++){let i=o/18*H;d[o*2]=.667+Math.sin(i)*.145,d[o*2+1]=.42-Math.cos(i)*.18}let[t]=S.nose;return d[(t+2)*2]=.667,d[(t+2)*2+1]=.44,d}var m=d=>document.getElementById(d),W=new j({hair:"none"}),v=null,Q=-2,F,X=performance.now(),z=!1,L=!1,Y=d=>{let t=devicePixelRatio||1,o=d.clientWidth,i=d.clientHeight;d.width!==Math.round(o*t)&&(d.width=Math.round(o*t)),d.height!==Math.round(i*t)&&(d.height=Math.round(i*t));let a=d.getContext("2d");return a.setTransform(t,0,0,t,0,0),[a,o,i]};function Z(d){for(let t=0;t<(d?4:1);t++){let o=F.createOscillator(),i=F.createGain(),a=F.currentTime+t*.28;o.frequency.value=d?880:620,i.gain.setValueAtTime(d?.35:.15,a),i.gain.exponentialRampToValueAtTime(.001,a+.22),o.connect(i).connect(F.destination),o.start(a),o.stop(a+.24)}}function _(d){try{speechSynthesis.cancel();let t=new SpeechSynthesisUtterance(d),o=speechSynthesis.getVoices().find(i=>i.localService&&i.lang.startsWith("en"));o&&(t.voice=o),speechSynthesis.speak(t)}catch{}}var tt=d=>fetch(d,{method:"POST",headers:{"x-still-here":"1"}});m("go").onclick=()=>{F=new AudioContext,z=!0,m("go").hidden=!0,m("stop").hidden=!1,m("big").textContent="Starting the camera",m("small").textContent="Sit with your face and upper chest in view.",tt("/start")};m("stop").onclick=()=>tt("/stop");var D=new EventSource("/live");D.onmessage=d=>{let t=JSON.parse(d.data);if(t.done){L=!0,D.close(),Z(!0),_(t.ran?t.wifi?"Done. Turn your Wi-Fi back on.":"Done.":"It did not start."),m("big").textContent=t.ran?t.wifi?"Done. Turn Wi\\u2011Fi back on":"Done":"It didn\'t start",m("small").textContent=`${t.ran?"Now":"The reason should be in the files."} ${t.ran?"drag":"Drag"} camera-test-notes, camera-test-log and camera-test-readings from this folder into our chat.`,m("notes").hidden=!1,m("notes").textContent=`${t.folder}\n\n${t.summary}`,m("ring").hidden=m("stop").hidden=!0,m("left").textContent=m("hint").textContent="";return}v=t,z&&t.waiting!==null&&t.waiting!==void 0&&(m("big").textContent="Presage is getting ready",m("small").textContent=t.second?"Second try, breathing only this time, so no drawing. Stay in view.":"The first time can take a few minutes. Stay with your face and upper chest in view.",m("left").textContent=`${t.waiting}s`,m("hint").textContent=t.hint),z&&t.step>=0&&(t.step!==Q&&(Q=t.step,Z(t.loud),setTimeout(()=>_(t.say),t.loud?1100:250)),m("big").textContent=t.big,m("small").textContent=t.small,m("left").textContent=t.id==="wifi"?`up to ${t.left}s`:`${t.left}s`,m("ring").hidden=!t.ring,m("hint").textContent=t.id==="leave"?"":t.hint)};D.onerror=()=>{L||(m("hint").textContent="The black window has closed. If the test didn\'t finish, send me a screenshot of it.")};function et(d){let t=Math.min(100,d-X);X=d;let o=.5-.5*Math.cos(Date.now()%6e3/6e3*2*Math.PI);if(m("ring").style.transform=`scale(${.45+.55*o})`,v){v.face&&(m("tag").textContent="This is really you: face points and breath, live.");let[i,a,n]=Y(m("face"));(W.points||v.face)&&(W.update({level:v.face?"face":"away",face:v.face?Float32Array.from(v.face):null,breath:v.face?v.breath:null,beat:null,heartKnown:!!v.pulse&&!!v.face},t),W.draw(i,a,n));let[e,h,r]=Y(m("line"));if(e.clearRect(0,0,h,r),v.trace?.length>2){let s=v.trace.map(g=>g[1]),u=Math.min(...s),f=Math.max(...s);e.beginPath(),v.trace.forEach(([g,p],l)=>e[l?"lineTo":"moveTo"](h-g/12e3*h,r-12-(p-u)/(f-u||1)*(r-24))),e.strokeStyle=v.breathing?"#ffc94d":"#8e86b8",e.lineWidth=3,e.lineJoin="round",e.stroke()}}requestAnimationFrame(et)}requestAnimationFrame(et);\n</script></body></html>\n';

// tools/camera-test/main.js
var here = process.cwd();
var PORT = Number(process.env.STILL_HERE_TEST_PORT) || 4310;
var HEIGHT = 480;
var FAST = Number(process.env.STILL_HERE_TEST_SPEED) || 1;
var source = "";
try {
  source = import_node_fs.default.readFileSync(import_node_path.default.join(here, "renderer.js"), "utf8");
} catch {
}
var apiKey = (source.match(/^\s*const API_KEY\s*=\s*['"`]([^'"`]*)['"`]/m) || [])[1]?.trim();
if (!apiKey || apiKey === "YOUR_API_KEY_HERE") {
  console.log("\nI can't find your key. Put this file in the electron-quickstart folder, next to renderer.js,\nand check that your key is in the const API_KEY line there.\n");
  process.exit(1);
}
if (!process.env.STILL_HERE_INNER) {
  const file = import_node_path.default.join(here, "camera-test-log.txt");
  import_node_fs.default.writeFileSync(file, "");
  const clean = (l) => l.replaceAll(apiKey, "[key]").replace(/Bearer\s+\S+/gi, "Bearer [hidden]").replace(/[A-Za-z0-9_\-+/=.]{60,}/g, "[long text hidden]");
  const inner = (0, import_node_child_process.spawn)(process.execPath, [...process.execArgv, __filename], { stdio: ["inherit", "inherit", "pipe"], env: { ...process.env, STILL_HERE_INNER: "1" } });
  let rest = "", size = 0;
  const keep = (text) => {
    if (size < 4e6) {
      size += text.length;
      import_node_fs.default.appendFileSync(file, text);
    }
  };
  inner.stderr.setEncoding("utf8");
  inner.stderr.on("data", (d) => {
    const lines = (rest + d).split("\n");
    rest = lines.pop();
    if (lines.length) keep(lines.map(clean).join("\n") + "\n");
  });
  inner.on("close", (code) => {
    if (rest) keep(clean(rest) + "\n");
    if (code) console.log(`
The test stopped unexpectedly (code ${code}). Send me camera-test-log.txt.
`);
    process.exit(code ?? 1);
  });
  process.on("SIGINT", () => {
  });
} else run();
function run() {
  const STEPS = [
    { id: "settle", secs: 10, big: "Get comfortable", small: "Face and upper chest in view. Light in front of you.", say: "Get comfortable. Face and upper chest in view." },
    { id: "quiet1", secs: 60, big: "Breathe with the ring", small: "In as it grows, out as it shrinks. Stay still and quiet.", say: "Breathe with the ring. Stay still and quiet.", ring: true },
    { id: "talk", secs: 20, big: "Talk out loud", small: "Say anything. Tell me about your day.", say: "Now talk out loud. Say anything." },
    { id: "quiet2", secs: 35, big: "Quiet. Breathe with the ring", small: "In as it grows, out as it shrinks.", say: "Quiet now. Breathe with the ring.", ring: true },
    { id: "smile", secs: 5, big: "Big smile", small: "Hold it.", say: "Big smile." },
    { id: "eyes", secs: 5, big: "Close your eyes", small: "Keep them closed until I speak.", say: "Close your eyes." },
    { id: "open", secs: 5, big: "Open eyes, mouth wide open", small: "", say: "Open your eyes, and open your mouth wide." },
    { id: "nod", secs: 6, big: "Nod, then shake your head", small: "", say: "Nod, then shake your head." },
    { id: "leave", secs: 13, big: "Leave the picture", small: "Get right out of view. I'll call you back.", say: "Now get up and leave the picture. I will call you back." },
    { id: "back", secs: 40, big: "Come back and sit down", small: "Then breathe with the ring.", say: "Come back! Sit down, and breathe with the ring.", ring: true, loud: true },
    { id: "wifi", secs: 210, big: "Turn Wi\u2011Fi off", small: "Then sit still. This page keeps working. Wait until I say done.", say: "Now turn your Wi-Fi off, then sit still and wait." }
  ];
  const log = { tries: [], breath: [], rate: [], pulse: [], wave: [], face: [], blink: [], talk: [], feel: [], hints: [], states: [], errors: [], steps: [], network: [], batches: 0 };
  let t0 = null, step = -1, stepAt = 0, sdk = null, over = false, page = null, pageGone = null, lastFace = -Infinity, hint = "", summary = null;
  const now = () => t0 === null ? 0 : Date.now() - t0;
  const nameOf = (table, v) => (Object.entries(table).find(([, x]) => x === v) || [`code ${v}`])[0].replace(/^k/, "");
  const micros = (v) => Number(v?.toNumber ? v.toNumber() : v ?? 0);
  const when = (m) => Math.round(micros(m.timestamp) / 1e3 - t0);
  const round = (v, n = 4) => +Number(v).toFixed(n);
  function online() {
    return Object.values(import_node_os.default.networkInterfaces()).flat().filter((n) => n && !n.internal && n.family === "IPv4" && !n.address.startsWith("169.254")).length;
  }
  const TRIES = [
    { name: "everything", metrics: [...import_node_sdk.breathingMetrics, ...import_node_sdk.cardioMetrics, ...import_node_sdk.faceMetrics], secs: 150 },
    { name: "breathing only", metrics: [...import_node_sdk.breathingMetrics], secs: 60 }
  ];
  let attempt = -1, triedAt = 0, switching = false;
  const hide = (text) => String(text).replaceAll(apiKey, "[key]");
  function begin() {
    if (t0 !== null) return;
    t0 = Date.now();
    try {
      log.cameras = import_node_sdk.SmartSpectraSDK.availableCameras().map((c) => c.name);
    } catch (err) {
      log.cameras = [`couldn't list: ${hide(err.message)}`];
    }
    const asked = Date.now(), done = (text) => {
      log.reach ??= `${text} (${Date.now() - asked} ms)`;
    };
    import_node_https.default.request("https://cont-api.physiology.presagetech.com/", { method: "HEAD", timeout: 15e3 }, (r) => {
      done("yes");
      r.resume();
    }).on("timeout", function() {
      done("no answer in 15 seconds");
      this.destroy();
    }).on("error", (e) => done(`no, ${e.code ?? e.message}`)).end();
    tryNext();
  }
  async function tryNext() {
    switching = true;
    const old = sdk;
    sdk = null;
    if (old) try {
      await old.stopAsync();
      await old.destroy();
    } catch {
    }
    if (over) return;
    const me = ++attempt, t = TRIES[me];
    triedAt = Date.now();
    hint = "";
    switching = false;
    log.tries.push([now(), t.name]);
    console.log(`  ${(now() / 1e3).toFixed(1)}s  Trying ${t.name}`);
    sdk = new import_node_sdk.SmartSpectraSDK({ apiKey, requestedMetrics: t.metrics, logLevel: import_node_sdk.SmartSpectraLogLevel?.kInfo });
    const on = (event, fn) => sdk.on(event, (...a) => {
      if (me === attempt && !over && !switching) fn(...a);
    });
    on("processingStatus", (s) => {
      const name = nameOf(import_node_sdk.ProcessingStatus, s);
      log.states.push([now(), name]);
      console.log(`  ${(now() / 1e3).toFixed(1)}s  Presage: ${name}`);
      if (s === import_node_sdk.ProcessingStatus.kRunning) started("Presage said so");
      if (s === import_node_sdk.ProcessingStatus.kError) setTimeout(() => finish("Presage stopped"), 1500);
    });
    on("validationStatus", (code, ts, text) => {
      const n = nameOf(import_node_sdk.ValidationCode, code);
      hint = code === import_node_sdk.ValidationCode.kOk ? "" : text || n;
      if (log.hints.at(-1)?.[1] !== n) {
        log.hints.push([now(), n]);
        if (step < 0) console.log(`  ${(now() / 1e3).toFixed(1)}s  Camera check: ${n}${text ? ` (${text})` : ""}`);
      }
    });
    on("error", (code, message) => {
      log.errors.push([now(), code, hide(message)]);
      console.log(`  ${(now() / 1e3).toFixed(1)}s  Error ${code}: ${hide(message)}`);
    });
    on("metrics", read);
    try {
      sdk.useCamera(import_node_sdk.CameraSelection.default, { width: 640, height: 480, fps: 30 });
      sdk.start();
    } catch (err) {
      log.errors.push([now(), err.code ?? "JS", hide(err.message)]);
      finish("it could not start");
    }
  }
  function started(why) {
    if (step >= 0) return;
    log.ranAt = now();
    log.ranWhy = why;
    next();
  }
  function read(buf) {
    if (over) return;
    let m;
    try {
      m = (0, import_messages.decodeMetrics)(buf);
    } catch (err) {
      log.errors.push([now(), "decode", err.message]);
      return;
    }
    const r = now();
    log.batches++;
    if (m.breathing?.upperTrace?.length || m.face?.landmarks?.length) started("readings arrived");
    for (const x of m.breathing?.upperTrace ?? []) log.breath.push([r, when(x), round(x.value, 5), x.stable ? 1 : 0]);
    for (const x of m.breathing?.rate ?? []) log.rate.push([r, when(x), round(x.value, 1), round(x.confidence, 0), x.stable ? 1 : 0]);
    for (const x of m.cardio?.pulseRate ?? []) log.pulse.push([r, when(x), round(x.value, 1), round(x.confidence, 0), x.stable ? 1 : 0]);
    for (const x of m.cardio?.arterialPressureTrace ?? []) log.wave.push([r, when(x), round(x.value, 5), round(x.confidence, 0)]);
    for (const x of m.face?.blinking ?? []) if (log.blink.at(-1)?.[1] !== +x.detected) log.blink.push([r, +x.detected]);
    for (const x of m.face?.talking ?? []) if (log.talk.at(-1)?.[1] !== +x.detected) log.talk.push([r, +x.detected]);
    const f = m.face?.expression?.at(-1);
    if (f?.scores?.length) {
      const top = [...f.scores].sort((a, b) => b.confidence - a.confidence)[0];
      if (log.feel.at(-1)?.[1] !== top.type) log.feel.push([r, top.type, round(top.confidence, 0)]);
    }
    for (const x of m.face?.landmarks ?? []) {
      if ((x.value?.length ?? 0) < 474) {
        if (x.value?.length) log.oddFace = x.value.length;
        continue;
      }
      lastFace = r;
      log.face.push([r, when(x), x.stable ? 1 : 0, Array.from(pick(x.value, HEIGHT), (v) => round(v))]);
    }
  }
  function next() {
    do
      step++;
    while (attempt > 0 && ["smile", "eyes", "open", "nod"].includes(STEPS[step]?.id));
    stepAt = Date.now();
    if (step >= STEPS.length) return finish("all steps done");
    log.steps.push([now(), STEPS[step].id]);
    console.log(`  ${(now() / 1e3).toFixed(1)}s  ${STEPS[step].big}`);
  }
  let nets = online(), netTimer = 0;
  function tick() {
    if (pageGone && Date.now() - pageGone > 15e3 && t0 !== null) return finish("the page was closed");
    if (t0 !== null && step < 0 && !switching && (Date.now() - triedAt) * FAST > TRIES[attempt].secs * 1e3) {
      log.gaveUp = now();
      if (attempt + 1 < TRIES.length) tryNext();
      else return finish("Presage never got going");
    }
    if (step >= 0 && now() - log.ranAt > 8 * 6e4) return finish("time limit");
    if (step >= 0 && !over && (Date.now() - stepAt) * FAST > STEPS[step].secs * 1e3) next();
    if (++netTimer % 4 === 0 && t0 !== null) {
      const n = online();
      if (n !== nets) {
        log.network.push([now(), n < nets ? "off" : "on"]);
        nets = n;
      }
    }
    if (!page) return;
    const s = STEPS[step], chest = log.breath.filter((b) => now() - b[0] < 12e3), values = chest.map((b) => b[2]);
    const lo = Math.min(...values), hi = Math.max(...values), last = chest.at(-1);
    const pulse = log.pulse.at(-1), rate = log.rate.at(-1);
    send({
      waiting: t0 !== null && step < 0 ? Math.floor(now() / 1e3) : null,
      second: attempt > 0,
      step,
      id: s?.id,
      big: s?.big,
      small: s?.small,
      say: s?.say,
      loud: s?.loud,
      ring: s?.ring,
      left: s ? Math.max(0, Math.ceil(s.secs - (Date.now() - stepAt) * FAST / 1e3)) : 0,
      face: now() - lastFace < 700 ? log.face.at(-1)[3] : null,
      breath: last && last[3] && now() - last[0] < 1500 && hi > lo ? (last[2] - lo) / (hi - lo) : null,
      trace: chest.slice(-240).map((b) => [now() - b[0], b[2]]),
      pulse: pulse && now() - pulse[0] < 3e3 && pulse[4] ? 1 : 0,
      breathing: rate && now() - rate[0] < 3e3 && rate[4] ? 1 : 0,
      hint
    });
  }
  const send = (o) => {
    try {
      page?.write(`data: ${JSON.stringify(o)}

`);
    } catch {
      page = null;
    }
  };
  async function finish(why) {
    if (over) return;
    over = true;
    clearInterval(timer);
    const end = now();
    try {
      summary = report({ ...log, zero: t0 % BREATH, end, why });
    } catch (err) {
      summary = `Couldn't work out the summary (${err.message}), but the readings are saved.`;
    }
    const notes = import_node_path.default.join(here, "camera-test-notes.txt"), readings = import_node_path.default.join(here, "camera-test-readings.json"), wifi = log.steps.some((x) => x[1] === "wifi");
    import_node_fs.default.writeFileSync(notes, summary);
    import_node_fs.default.writeFileSync(readings, JSON.stringify({ version: 1, sdk: import_node_sdk.SmartSpectraSDK.version, os: `${import_node_os.default.platform()} ${import_node_os.default.release()}`, breathGuide: { ms: BREATH, zero: t0 % BREATH }, end, why, ...log }));
    console.log(`
${summary}
Saved in this folder:
  camera-test-notes.txt
  camera-test-readings.json (${(import_node_fs.default.statSync(readings).size / 1e6).toFixed(1)} MB)
  camera-test-log.txt

${wifi ? "Turn Wi-Fi back on. " : ""}You can close this window.
`);
    send({ done: true, summary, folder: here, wifi, ran: log.ranAt !== void 0 });
    const force = setTimeout(() => process.exit(0), 1e4);
    try {
      if (sdk) {
        await sdk.stopAsync();
        await sdk.destroy();
      }
    } catch {
    }
    clearTimeout(force);
    setTimeout(() => process.exit(0), 1500);
  }
  const timer = setInterval(tick, 66);
  process.on("SIGINT", () => finish("stopped early"));
  process.on("uncaughtException", (err) => {
    log.errors.push([now(), "JS", hide(err.message)]);
    console.log("Something went wrong:", hide(err.message));
    finish("an error");
  });
  const server = import_node_http.default.createServer((req, res) => {
    if (![`localhost:${PORT}`, `127.0.0.1:${PORT}`].includes(req.headers.host)) {
      res.writeHead(403);
      return res.end();
    }
    if (req.method === "POST" && req.headers["x-still-here"] === "1") {
      if (req.url === "/start") begin();
      else if (req.url === "/stop") finish("stopped early");
      res.writeHead(204);
      return res.end();
    }
    if (req.url === "/live") {
      res.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-store" });
      page = res;
      pageGone = null;
      res.on("close", () => {
        if (page === res) {
          page = null;
          pageGone = Date.now();
        }
      });
      return;
    }
    if (req.url !== "/") {
      res.writeHead(404);
      return res.end();
    }
    res.writeHead(200, { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" });
    res.end(page_default);
  });
  server.on("error", () => {
    console.log("\nThe test is already open in another black window. Close that one first.\n");
    process.exit(1);
  });
  server.listen(PORT, "127.0.0.1", () => {
    const url = `http://localhost:${PORT}`;
    console.log(`
Opening ${url} in your browser. If nothing opens, type that address in yourself.
Nothing is measured until you click Start.
`);
    if (process.platform === "win32" && !process.env.STILL_HERE_NO_BROWSER) (0, import_node_child_process.spawn)("cmd", ["/c", "start", "", url], { stdio: "ignore", detached: true }).unref();
  });
}
