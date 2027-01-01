import{a as ft}from"./chunk-OOBBICSO.js";import{B as lt,C as ct,D as Zt,E as Vt,F as _t}from"./chunk-BNL5IJDM.js";import{a as jt}from"./chunk-CS4POA3I.js";import{$n as At,Co as qt,Jo as it,Nn as Rt,Rn as m,Sn as Wt,Tn as Lt,To as Ft,Uo as _,Vn as Bt,Vo as J,Wn as Ot,Wo as It,Xo as Kt,Yn as Et,Yo as Ht,Zo as Xt,bo as Tt,fo as Pt,jo as Nt,k as Gt,ko as Ut,lo as Dt}from"./chunk-YJVZSJJU.js";import{i as St}from"./chunk-W3JZHGA2.js";import{U as Ct}from"./chunk-EBIKU2VZ.js";var dt=()=>{let e=Math.max(m.east-m.west,m.south-m.north),s=Math.max(2,Math.floor(4096/e));return Math.min(ft()?3:7,s)};function ue(){return typeof Worker=="function"&&typeof Blob=="function"&&typeof URL<"u"&&typeof URL.createObjectURL=="function"}function he(){if(!ue())return 0;let e=typeof navigator<"u"&&navigator.hardwareConcurrency||4,s=ft()?3:8;return Math.max(2,Math.min(s,e-1||2))}var pe=`
'use strict';
let G = null;

const clamp = t => t < 0 ? 0 : t > 1 ? 1 : t;
const smooth = (lo, hi, v) => { const t = clamp((v - lo) / (hi - lo)); return t * t * (3 - 2 * t); };
const wobble = (x, z) => .45 * Math.sin(x * .37 + z * .21) + .28 * Math.sin(z * .53 - x * .17) + .16 * Math.cos(x * .91 + z * .67);
const face = t => { t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (1.6 - .6 * t); };
const hash2 = (i, j) => {
  let h = Math.imul(i, 374761393) + Math.imul(j, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
};
function valueNoise(x, z) {
  const i = Math.floor(x), j = Math.floor(z);
  let a = x - i, b = z - j;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
  return (hash2(i, j) * (1 - a) + hash2(i + 1, j) * a) * (1 - b) + (hash2(i, j + 1) * (1 - a) + hash2(i + 1, j + 1) * a) * b;
}
const ridged = (x, z) => 1.17 - Math.sqrt((2 * valueNoise(x, z) - 1) ** 2 + .03);
const spurAt = (x, z) => 9 * (.68 * ridged(x * .16 + 31, z * .16 + 17) + .32 * ridged(x * .41 + 5, z * .41 + 9) - .756);

function initGeo(d) {
  const { extent, ridges, woods, flats, lakes, marshes, islets, isles, sands, wilderness, pads, allRiverSegs } = d;
  const CELL = 16, GX0 = extent.west - 32, GZ0 = extent.north - 32;
  const GCOLS = Math.ceil((extent.east - extent.west + 64) / CELL);
  const GROWS = Math.ceil((extent.south - extent.north + 64) / CELL);

  const ridgeGrid = new Array(GCOLS * GROWS), ridgeAll = new Array(ridges.length);
  for (let idx = 0; idx < ridges.length; idx++) {
    const [cx, cz, angle, rx, rz, strength] = ridges[idx];
    const c = Math.cos(angle), s = Math.sin(angle);
    const ex = Math.abs(rx * c) + Math.abs(rz * s), ez = Math.abs(rx * s) + Math.abs(rz * c);
    const entry = { cx, cz, c, s, invRx: 1 / rx, invRz: 1 / rz, strength, minX: cx - ex, maxX: cx + ex, minZ: cz - ez, maxZ: cz + ez };
    ridgeAll[idx] = entry;
    const i0 = Math.max(0, Math.floor((entry.minX - GX0) / CELL)), i1 = Math.min(GCOLS - 1, Math.floor((entry.maxX - GX0) / CELL));
    const j0 = Math.max(0, Math.floor((entry.minZ - GZ0) / CELL)), j1 = Math.min(GROWS - 1, Math.floor((entry.maxZ - GZ0) / CELL));
    for (let j = j0; j <= j1; j++) {
      const row = j * GCOLS;
      for (let i = i0; i <= i1; i++) {
        let cell = ridgeGrid[row + i]; if (!cell) ridgeGrid[row + i] = cell = [];
        cell.push(entry);
      }
    }
  }

  const woodGrid = new Array(GCOLS * GROWS);
  for (let idx = 0; idx < woods.length; idx++) {
    const [cx, cz, rx, rz] = woods[idx];
    const entry = { cx, cz, invRx: 1 / rx, invRz: 1 / rz };
    const i0 = Math.max(0, Math.floor((cx - rx - GX0) / CELL)), i1 = Math.min(GCOLS - 1, Math.floor((cx + rx - GX0) / CELL));
    const j0 = Math.max(0, Math.floor((cz - rz - GZ0) / CELL)), j1 = Math.min(GROWS - 1, Math.floor((cz + rz - GZ0) / CELL));
    for (let j = j0; j <= j1; j++) {
      const row = j * GCOLS;
      for (let i = i0; i <= i1; i++) {
        let cell = woodGrid[row + i]; if (!cell) woodGrid[row + i] = cell = [];
        cell.push(entry);
      }
    }
  }

  // Bucket all river segments dynamically across the full map extent for paintFens and desert bankAt7().
  const RBUCK = 8;
  const RBX0 = Math.floor((extent.west - 32) / RBUCK) * RBUCK;
  const RBZ0 = Math.floor((extent.north - 32) / RBUCK) * RBUCK;
  const RBCOLS = Math.ceil((extent.east - extent.west + 64) / RBUCK) + 2;
  const RBROWS = Math.ceil((extent.south - extent.north + 64) / RBUCK) + 2;
  const rGrid = new Array(RBCOLS * RBROWS), allRGrid = new Array(RBCOLS * RBROWS);
  const bxOff = RBX0 / RBUCK, bzOff = RBZ0 / RBUCK;
  for (let k = 0; k < allRiverSegs.length; k += 8) {
    const ax = allRiverSegs[k], az = allRiverSegs[k + 1], ah = allRiverSegs[k + 2];
    const dx = allRiverSegs[k + 3], dz = allRiverSegs[k + 4], len2 = allRiverSegs[k + 5], bh = allRiverSegs[k + 6], isGreat = allRiverSegs[k + 7] > 0.5;
    const maxH = ah > bh ? ah : bh;
    const bx = ax + dx, bz = az + dz;
    const seg = { ax, az, ah, dx, dz, invL2: 1 / len2, bh, maxH, isGreat,
      minX: ax < bx ? ax : bx, maxX: ax > bx ? ax : bx, minZ: az < bz ? az : bz, maxZ: az > bz ? az : bz };
    const pad = maxH + 7.5;
    const i0 = Math.floor((seg.minX - pad) / RBUCK), i1 = Math.floor((seg.maxX + pad) / RBUCK);
    const j0 = Math.floor((seg.minZ - pad) / RBUCK), j1 = Math.floor((seg.maxZ + pad) / RBUCK);
    for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) {
      const gi = i - bxOff, gj = j - bzOff;
      if (gi >= 0 && gi < RBCOLS && gj >= 0 && gj < RBROWS) {
        const idx = gj * RBCOLS + gi;
        let al = allRGrid[idx]; if (!al) allRGrid[idx] = al = [];
        al.push(seg);
        if (isGreat) {
          let list = rGrid[idx]; if (!list) rGrid[idx] = list = [];
          list.push(seg);
        }
      }
    }
  }

  // Town pads map for exact snowAt level matching
  const PAD_CELL = 8, padMap = new Map();
  if (pads && pads.length) {
    for (let p = 0; p < pads.length; p++) {
      const pad = pads[p];
      for (let i = Math.floor((pad.x - 6) / PAD_CELL); i <= Math.floor((pad.x + 6) / PAD_CELL); i++)
        for (let j = Math.floor((pad.z - 6) / PAD_CELL); j <= Math.floor((pad.z + 6) / PAD_CELL); j++) {
          const id = i * 100003 + j; let list = padMap.get(id); if (!list) padMap.set(id, list = []);
          list.push(pad);
        }
    }
  }

  const wildGrid = new Array(GCOLS * GROWS);
  for (let idx = 0; idx < wilderness.length; idx++) {
    const w = wilderness[idx];
    const ex = Math.min(w.reach, (Math.abs(w.rx * w.cos) + Math.abs(w.rz * w.sin)) * 1.24);
    const ez = Math.min(w.reach, (Math.abs(w.rx * w.sin) + Math.abs(w.rz * w.cos)) * 1.24);
    w.ex = ex; w.ez = ez;
    const i0 = Math.max(0, Math.floor((w.x - ex - GX0) / CELL)), i1 = Math.min(GCOLS - 1, Math.floor((w.x + ex - GX0) / CELL));
    const j0 = Math.max(0, Math.floor((w.z - ez - GZ0) / CELL)), j1 = Math.min(GROWS - 1, Math.floor((w.z + ez - GZ0) / CELL));
    for (let j = j0; j <= j1; j++) {
      const row = j * GCOLS;
      for (let i = i0; i <= i1; i++) {
        let list = wildGrid[row + i]; if (!list) wildGrid[row + i] = list = [];
        list.push(w);
      }
    }
  }
  const sandWilds = wilderness.filter(w => w.kind === 'sands');
  const marshTracts = wilderness.filter(w => w.kind === 'marsh');
  const frostTracts = wilderness.filter(w => w.kind === 'frost');
  let sandMaxX = -Infinity, sandMaxZ = -Infinity;
  for (let i = 0; i < sands.length; i++) {
    if (sands[i].x + sands[i].rx * 1.15 > sandMaxX) sandMaxX = sands[i].x + sands[i].rx * 1.15;
    if (sands[i].z + sands[i].rz * 1.15 > sandMaxZ) sandMaxZ = sands[i].z + sands[i].rz * 1.15;
  }
  for (let i = 0; i < sandWilds.length; i++) {
    if (sandWilds[i].x + sandWilds[i].reach > sandMaxX) sandMaxX = sandWilds[i].x + sandWilds[i].reach;
    if (sandWilds[i].z + sandWilds[i].reach > sandMaxZ) sandMaxZ = sandWilds[i].z + sandWilds[i].reach;
  }
  G = {
    ...d, CELL, GX0, GZ0, GCOLS, GROWS, ridgeGrid, ridgeAll, woodGrid, wildGrid,
    rGrid, allRGrid, RBUCK, RBCOLS, RBROWS, bxOff, bzOff, padMap, sandWilds, marshTracts, frostTracts, sandMaxX, sandMaxZ
  };
}

function coastDepth(x, z) {
  const { extent, coast, islets, isles } = G;
  const W = coast.W, H = coast.H, field = coast.field;
  const u = Math.max(0, Math.min(W - 1.001, x - extent.west)), v = Math.max(0, Math.min(H - 1.001, z - extent.north));
  const i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, k = j * W + i;
  let shore = (field[k] * (1 - fu) + field[k + 1] * fu) * (1 - fv) + (field[k + W] * (1 - fu) + field[k + W + 1] * fu) * fv;
  if (shore > -30 && shore < 30) shore += wobble(x, z) * smooth(0, 6, 6 - Math.abs(shore)) * .8;
  for (let m = 0; m < islets.length; m++) {
    const r = islets[m];
    if (Math.abs(x - r.x) < r.rx + 22 && Math.abs(z - r.z) < r.rz + 22) {
      const uu = (x - r.x) / r.rx, vv = (z - r.z) / r.rz;
      const d = (1 - Math.sqrt(uu * uu + vv * vv) * (1 + .09 * Math.sin(uu * 5 + vv * 3))) * Math.min(r.rx, r.rz);
      if (d > shore) shore = d;
    }
  }
  for (let m = 0; m < isles.length; m++) {
    const isle = isles[m], b = isle.box;
    if (x < b.west - 24 || x > b.east + 24 || z < b.north - 24 || z > b.south + 24) continue;
    const lobes = isle.lobes, seed = isle.seed;
    for (let q = 0; q < lobes.length; q++) {
      const l = lobes[q], dx = x - l.x, dz = z - l.z;
      const uu = (dx * l.cos + dz * l.sin) / l.rx, vv = (dz * l.cos - dx * l.sin) / l.rz;
      const rr = Math.sqrt(uu * uu + vv * vv) * (1 + .075 * Math.sin(uu * 4.3 + vv * 2.9 + seed) + .05 * Math.sin(vv * 6.7 - uu * 2.2 + seed * 2) + .025 * Math.sin(uu * 11 + vv * 9 + seed * 3));
      const d = (1 - rr) * Math.min(l.rx, l.rz);
      if (d > shore) shore = d;
    }
  }
  return shore;
}

function lakeDepth(x, z) {
  const lakes = G.lakes;
  let depth = 99;
  for (let i = 0; i < lakes.length; i++) {
    const l = lakes[i], dx = x - l.x, dz = z - l.z, lim = Math.max(l.rx, l.rz) * 3.0;
    if (dx > lim || dx < -lim || dz > lim || dz < -lim) continue;
    const a = (dx * l.cos + dz * l.sin) / l.rx, b = (-dx * l.sin + dz * l.cos) / l.rz;
    const d = (Math.sqrt(a * a + b * b) - 1) * 3 + .50 * Math.sin(x * .85 + z * .57) + .23 * Math.cos(z * 1.55);
    if (d < depth) depth = d;
  }
  return depth;
}

function ridgeAt(x, z) {
  const ci = Math.floor((x - G.GX0) / G.CELL), cj = Math.floor((z - G.GZ0) / G.CELL);
  const list = (ci >= 0 && ci < G.GCOLS && cj >= 0 && cj < G.GROWS) ? G.ridgeGrid[cj * G.GCOLS + ci] : G.ridgeAll;
  if (!list) return 0;
  let strongest = 0;
  for (let i = 0; i < list.length; i++) {
    const r = list[i];
    if (x < r.minX || x > r.maxX || z < r.minZ || z > r.maxZ) continue;
    const dx = x - r.cx, dz = z - r.cz;
    const u = (dx * r.c + dz * r.s) * r.invRx, v = (-dx * r.s + dz * r.c) * r.invRz;
    const q = 1 - u * u - v * v;
    if (q > 0) { const val = q * r.strength; if (val > strongest) strongest = val; }
  }
  return strongest;
}

function forestAt(x, z) {
  const ci = Math.floor((x - G.GX0) / G.CELL), cj = Math.floor((z - G.GZ0) / G.CELL);
  let cover = 0;
  if (ci >= 0 && ci < G.GCOLS && cj >= 0 && cj < G.GROWS) {
    const list = G.woodGrid[cj * G.GCOLS + ci];
    if (list) {
      for (let i = 0; i < list.length; i++) {
        const w = list[i], ux = (x - w.cx) * w.invRx, uz = (z - w.cz) * w.invRz;
        const v = 1 - ux * ux - uz * uz;
        if (v > cover) cover = v;
      }
    }
  }
  const res = cover + .12 * Math.sin(x * .84) * Math.sin(z * .53);
  return res > 0 ? res : 0;
}

function flatAt(x, z) {
  const flats = G.flats;
  for (let i = 0; i < flats.length; i++) {
    const e = flats[i], dx = x - e[0], dz = z - e[1], rx = e[2], rz = e[3];
    if (dx > rx || dx < -rx || dz > rz || dz < -rz) continue;
    if ((dx / rx) ** 2 + (dz / rz) ** 2 < 1) return true;
  }
  return false;
}

function wildDepth(w, x, z) {
  const dx = x - w.x, dz = z - w.z, u = (dx * w.cos + dz * w.sin) / w.rx, v = (-dx * w.sin + dz * w.cos) / w.rz;
  return 1 - Math.sqrt(u * u + v * v) * (1 + .11 * Math.sin(x * .31 + z * .19) + .07 * Math.sin(z * .47 - x * .23));
}

function wildernessAt(x, z) {
  const ci = Math.floor((x - G.GX0) / G.CELL), cj = Math.floor((z - G.GZ0) / G.CELL);
  const list = (ci >= 0 && ci < G.GCOLS && cj >= 0 && cj < G.GROWS) ? G.wildGrid[cj * G.GCOLS + ci] : G.wilderness;
  if (!list) return null;
  for (let i = 0; i < list.length; i++) {
    const w = list[i];
    if (Math.abs(x - w.x) < w.ex && Math.abs(z - w.z) < w.ez && wildDepth(w, x, z) > 0) return w;
  }
  return null;
}

function desertAt(x, z) {
  if (x > G.sandMaxX || z > G.sandMaxZ) return 0;
  let s = 0;
  const sands = G.sands, sw = G.sandWilds;
  for (let i = 0; i < sands.length; i++) {
    const d = sands[i], dx = x - d.x, dz = z - d.z;
    if (Math.abs(dx) > d.rx * 1.15 || Math.abs(dz) > d.rz * 1.15) continue;
    const r = Math.sqrt((dx / d.rx) ** 2 + (dz / d.rz) ** 2) * (1 + .07 * Math.sin(x * .19 + z * .11) + .05 * Math.sin(z * .31 - x * .07));
    if (r < 1) { const q = Math.min(1, (1 - r) / .28); if (q > s) s = q; }
  }
  for (let i = 0; i < sw.length; i++) {
    const w = sw[i];
    if (Math.abs(x - w.x) < w.reach && Math.abs(z - w.z) < w.reach) {
      const q = clamp(.5 + wildDepth(w, x, z) * 3);
      if (q > s) s = q;
    }
  }
  return s;
}

function bankAt7(x, z) {
  const gi = Math.floor(x / G.RBUCK) - G.bxOff, gj = Math.floor(z / G.RBUCK) - G.bzOff;
  if (gi < 0 || gi >= G.RBCOLS || gj < 0 || gj >= G.RBROWS) return 0;
  const list = G.rGrid[gj * G.RBCOLS + gi];
  if (!list) return 0;
  let bestEdge = Infinity;
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    let t = ((x - s.ax) * s.dx + (z - s.az) * s.dz) * s.invL2;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    const px = s.ax + s.dx * t, pz = s.az + s.dz * t, w = s.ah + (s.bh - s.ah) * t;
    const dx = x - px, dz = z - pz, d2 = dx * dx + dz * dz;
    const maxD = bestEdge + w + .08;
    if (bestEdge < Infinity && (maxD <= 0 || d2 >= maxD * maxD)) continue;
    const edge = Math.sqrt(d2) - w - .08 * Math.sin(px * .9 + pz * .7);
    if (edge < bestEdge) bestEdge = edge;
  }
  return bestEdge < 7 ? clamp(1 - bestEdge / 7) : 0;
}

function waterEdgeAndWidth(x, z) {
  const gi = Math.floor(x / G.RBUCK) - G.bxOff, gj = Math.floor(z / G.RBUCK) - G.bzOff;
  if (gi < 0 || gi >= G.RBCOLS || gj < 0 || gj >= G.RBROWS) return null;
  const list = G.allRGrid[gj * G.RBCOLS + gi];
  if (!list) return null;
  let bestEdge = Infinity, bestW = 0;
  for (let i = 0; i < list.length; i++) {
    const s = list[i];
    if (bestEdge < Infinity) {
      const reach = bestEdge + s.maxH + .08;
      if (reach <= 0 || x < s.minX - reach || x > s.maxX + reach || z < s.minZ - reach || z > s.maxZ + reach) continue;
    }
    let t = ((x - s.ax) * s.dx + (z - s.az) * s.dz) * s.invL2;
    if (t < 0) t = 0; else if (t > 1) t = 1;
    const px = s.ax + s.dx * t, pz = s.az + s.dz * t, w = s.ah + (s.bh - s.ah) * t;
    const dx = x - px, dz = z - pz, d2 = dx * dx + dz * dz;
    const maxD = bestEdge + w + .08;
    if (bestEdge < Infinity && (maxD <= 0 || d2 >= maxD * maxD)) continue;
    const edge = Math.sqrt(d2) - w - .08 * Math.sin(px * .9 + pz * .7);
    if (edge < bestEdge) { bestEdge = edge; bestW = w * 2; }
  }
  return bestEdge < Infinity ? { edge: bestEdge, width: bestW } : null;
}

function padAdjust(x, z, level) {
  const near = G.padMap.get(Math.floor(x / 8) * 100003 + Math.floor(z / 8));
  if (!near) return level;
  if (near.length === 1) {
    const pad = near[0], d = Math.hypot(x - pad.x, z - pad.z);
    if (d < 6) level += (pad.level - level) * (1 - smooth(2.6, 6, d));
    return level;
  }
  const reach = [];
  for (let i = 0; i < near.length; i++) {
    const pad = near[i], d = Math.hypot(x - pad.x, z - pad.z);
    if (d < 6) reach.push([d, pad]);
  }
  reach.sort((a, b) => b[0] - a[0]);
  for (let i = 0; i < reach.length; i++) level += (reach[i][1].level - level) * (1 - smooth(2.6, 6, reach[i][0]));
  return level;
}

function runWash(msg) {
  const { step, rw, y0, y1, noise } = msg;
  const { extent, steps } = G;
  const sW = steps.W, sH = steps.H, fSec = steps.second, fFir = steps.first, fBas = steps.basin, fVal = steps.vale;
  const STEPS = steps.STEPS;
  const bandH = y1 - y0;
  const out = new Uint8ClampedArray(rw * bandH * 4);

  const sampleNoise = (x, z) => {
    const ix = Math.floor(x), iz = Math.floor(z);
    let a = x - ix, b = z - iz;
    a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
    const first = ((iz & 127) << 7), second = (((iz + 1) & 127) << 7);
    const left = ix & 127, right = (ix + 1) & 127;
    return (1 - b) * ((1 - a) * noise[first + left] + a * noise[first + right]) + b * ((1 - a) * noise[second + left] + a * noise[second + right]);
  };

  for (let jj = 0; jj < bandH; jj++) {
    const j = y0 + jj, z = extent.north + j / step;
    const rowOut = jj * rw * 4;
    const frostSea = clamp((-108 - z) / 26);
    const northStep = clamp((-104 - z) / 16);
    const coldZ = (-74 - z) / 40;
    const sv = Math.max(0, Math.min(sH - 1.001, z - extent.north));
    const sj = Math.floor(sv), sfv = sv - sj, isfv = 1 - sfv, sRow = sj * sW;

    for (let i = 0; i < rw; i++) {
      const x = extent.west + i / step;
      const shore = coastDepth(x, z), lake = lakeDepth(x, z);
      const coast = shore < lake ? shore : lake;
      const n1 = sampleNoise(x * .089, z * .089);
      const n2 = sampleNoise(x * .33 + 13, z * .33);
      const n3 = sampleNoise(x * 1.5, z * 1.5);
      const n = n1 * .52 + n2 * .32 + n3 * .16;
      const pigment = (n - .52) * 38 + (hash2(i, j) - .5) * 5;
      let r, g, b;
      if (coast < 0) {
        const deep = clamp(-coast / 13), shallow = Math.exp(coast / .91);
        r = 144 - 37 * deep + 52 * shallow + pigment * .8 + frostSea * 22;
        g = 178 - 13 * deep + 24 * shallow + pigment * .63 + frostSea * 10;
        b = 168 - 10 * deep + 13 * shallow + pigment * .48 + frostSea * 17;
        const d = -coast;
        if (d < 3.0) {
          let v;
          v = clamp(1 - Math.abs(d - .26) / .15); r -= v * 38; g -= v * 26.6; b -= v * 23.56;
          v = clamp(1 - Math.abs(d - .84) / .14); r -= v * 24; g -= v * 16.8; b -= v * 14.88;
          v = clamp(1 - Math.abs(d - 1.65) / .137); r -= v * 17; g -= v * 11.9; b -= v * 10.54;
          v = clamp(1 - Math.abs(d - 2.8) / .129); r -= v * 10; g -= v * 7.0; b -= v * 6.2;
        }
      } else {
        const woods = forestAt(x, z), ridge = ridgeAt(x, z);
        const moisture = clamp((n1 - .27) * 1.52 + woods * .82), edge = Math.exp(-coast / 1.3);
        r = 226 - moisture * 64 - ridge * 25 + edge * 8 + pigment;
        g = 213 - moisture * 31 - ridge * 23 + edge * 3 + pigment * .83;
        b = 161 - moisture * 37 - ridge * 17 + edge * 14 + pigment * .66;

        // Steps (inlined zero-alloc)
        const su = Math.max(0, Math.min(sW - 1.001, x - extent.west));
        const si = Math.floor(su), sfu = su - si, isfu = 1 - sfu, sk = sRow + si;
        const dSec = (fSec[sk] * isfu + fSec[sk + 1] * sfu) * isfv + (fSec[sk + sW] * isfu + fSec[sk + sW + 1] * sfu) * sfv;
        const dFir = (fFir[sk] * isfu + fFir[sk + 1] * sfu) * isfv + (fFir[sk + sW] * isfu + fFir[sk + sW + 1] * sfu) * sfv;
        let second = 0, first = 0, basin = 0, vale = 0, level = 0;
        if (dFir > 14 && dSec > 11) {
          second = 1; first = 1; level = STEPS.first;
        } else if (dSec > -9 || dFir > -11) {
          let fastSecond = false;
          if (dSec > 11 && dFir < -11) {
            const dBas0 = (fBas[sk] * isfu + fBas[sk + 1] * sfu) * isfv + (fBas[sk + sW] * isfu + fBas[sk + sW + 1] * sfu) * sfv;
            const dVal0 = (fVal[sk] * isfu + fVal[sk + 1] * sfu) * isfv + (fVal[sk + sW] * isfu + fVal[sk + sW + 1] * sfu) * sfv;
            if (dBas0 < -7 && dVal0 > 8) { second = 1; level = STEPS.second; fastSecond = true; }
          }
          if (!fastSecond) {
            const warp = 1.3 * wobble(x * .8, z * .8) + .7 * wobble(z * .37 + 11, x * .41 - 5), spur = spurAt(x, z);
            second = face((dSec + warp + spur * .75) / 9 + .5);
            first = face((dFir + warp + spur) / 12 + .5);
            if (second > 0 && first < 1) {
              const dBas = (fBas[sk] * isfu + fBas[sk + 1] * sfu) * isfv + (fBas[sk + sW] * isfu + fBas[sk + sW + 1] * sfu) * sfv;
              const dVal = (fVal[sk] * isfu + fVal[sk + 1] * sfu) * isfv + (fVal[sk + sW] * isfu + fVal[sk + sW + 1] * sfu) * sfv;
              basin = (1 - face(.5 - (dBas + warp) / 9)) * second * (1 - first);
              vale = (1 - face((dVal + warp * .5) / 6)) * second * (1 - first);
            }
            level = STEPS.second * second + (STEPS.first - STEPS.second) * first - (STEPS.second - STEPS.basin) * basin;
            level += (Math.min(level, STEPS.valley) - level) * vale;
          }
        }

        let snow = 0;
        if (ridge > .3) {
          const lv = padAdjust(x, z, level);
          const westSnow = z > -95 ? (-228 - x + 3 * Math.sin(z * .13)) / 7 : 0;
          snow = clamp(Math.max(westSnow, (lv - STEPS.first * .72) / 1.2)) * (.72 + .28 * n2);
        }
        const cold = clamp(coldZ) * (1 - snow);
        r += (236 - r) * snow - cold * 13;
        g += (237 - g) * snow - cold * 3;
        b += (226 - b) * snow + cold * 9;

        const table = second * (1 - first) * (1 - basin) * (1 - vale);
        const loess = table * (1 - northStep) * (.78 + .22 * n2), steppe = table * northStep;
        const red = basin * (1 - vale) * (.8 + .2 * n2), high = first * (.82 + .18 * n2);
        const low = (1 - second) * (1 - moisture * .5);
        r += (214 - r) * low * .16; g += (214 - g) * low * .16; b += (160 - b) * low * .16;
        if (loess > 0) { r += (228 - r) * loess * .62; g += (184 - g) * loess * .62; b += (104 - b) * loess * .62; }
        if (steppe > 0) { r += (216 - r) * steppe * .48; g += (200 - g) * steppe * .48; b += (136 - b) * steppe * .48; }
        if (red > 0) { r += (218 - r) * red * .42; g += (168 - g) * red * .42; b += (138 - b) * red * .42; }
        if (high > 0) { r += (168 - r) * high * .6; g += (176 - g) * high * .6; b += (158 - b) * high * .6; }
        if (lake < 5) { const reed = clamp(1 - lake / 5); r -= reed * 26; g -= reed * 6; b -= reed * 14; }
        if (flatAt(x, z)) { r += (232 - r) * .55; g += (229 - g) * .55; b += (212 - b) * .55; }
        const sand = desertAt(x, z);
        if (sand > 0) {
          const wet = Math.max(bankAt7(x, z), lake < 7 ? clamp(1 - (lake - 1) / 6) : 0);
          const dune = .5 + .5 * Math.sin(x * .55 + Math.sin(z * .23) * 3 + n2 * 2);
          const k = sand * (1 - wet * .85);
          r += (228 - r) * k * .92 - dune * k * 16 - wet * sand * 38;
          g += (178 - g) * k * .92 - dune * k * 20 - wet * sand * 8;
          b += (108 - b) * k * .92 - dune * k * 22 - wet * sand * 30;
        }
        const wild = wildernessAt(x, z);
        if (wild) {
          const k = clamp(wildDepth(wild, x, z) * 3.2) * (.78 + .22 * n2);
          if (wild.kind === 'forest') { r += (70 - r) * k * .6; g += (86 - g) * k * .6; b += (60 - b) * k * .6; }
          else if (wild.kind === 'sands') {
            const crest = (.5 + .5 * Math.sin(x * .9 + Math.sin(z * .37) * 2.4 + n2 * 2.5)) ** 3 * k;
            r += (214 - r) * k * .45 - crest * 16; g += (162 - g) * k * .45 - crest * 22; b += (92 - b) * k * .45 - crest * 20;
          }
        }
        if (vale > 0) {
          const stp = (.5 + .5 * Math.cos((Math.hypot((x - 188) / 27, (z + 22) / 21)) * 48)) ** 4;
          r -= vale * (18 + stp * 14); g -= vale * (4 + stp * 8); b -= vale * (22 + stp * 10);
        }
        if (coast < .4) { const ink = clamp(1 - coast / .4); r -= ink * 51; g -= ink * 46; b -= ink * 37; }
      }
      const o = rowOut + i * 4;
      out[o] = r; out[o + 1] = g; out[o + 2] = b; out[o + 3] = 255;
    }
  }
  self.postMessage({ id: msg.id, y0, y1, buffer: out.buffer }, [out.buffer]);
}

function runGrade(msg) {
  const { id, start, keep, lift, buffer } = msg;
  const px = new Uint8ClampedArray(buffer);
  const inv255sq = 1 / (255 * 255);
  for (let p = 0; p < px.length; p += 4) {
    const r = px[p], g = px[p + 1], b = px[p + 2];
    const L = .299 * r + .587 * g + .114 * b;
    const up = lift * L * L * inv255sq * (255 - L);
    px[p] = L + (r - L) * keep + up + 3;
    px[p + 1] = L + (g - L) * keep + up + 1;
    px[p + 2] = L + (b - L) * keep + up - 4;
  }
  self.postMessage({ id, start, buffer: px.buffer }, [px.buffer]);
}

let T = null;
function initTerritory(msg) {
  const { W, H, COLS, ROWS, STEP, PIXEL, cells, land, lead, parents, townCells, townParents, seatByCounty, parcelCount, townCount } = msg;
  const factor = STEP / PIXEL;
  const phase = Array.from({ length: factor }, (_, i) => {
    const u = (i + .5) / factor - .5, f = u - Math.floor(u);
    return [(1 - f) ** 3 / 6, (4 - 6 * f * f + 3 * f ** 3) / 6, (1 + 3 * f + 3 * f * f - 3 * f ** 3) / 6, f ** 3 / 6];
  });
  T = { W, H, COLS, ROWS, STEP, PIXEL, factor, phase, cells, land, lead, parents, townCells, townParents, seatByCounty,
    votes: new Float64Array(parcelCount), townVotes: new Float64Array(townCount), touched: new Uint16Array(24) };
}

function runTerritoryBand(msg) {
  const { id, j0, j1 } = msg;
  const { W, H, COLS, PIXEL, factor, phase, cells, land, lead, parents, townCells, townParents, seatByCounty, votes, townVotes, touched } = T;
  const { extent } = G;
  const bandH = j1 - j0, len = COLS * bandH;
  const outCells = new Uint16Array(len), outTowns = new Uint16Array(len), outWater = new Uint8Array(len);

  for (let jj = 0; jj < bandH; jj++) {
    const j = j0 + jj, z = extent.north + (j + .5) * PIXEL, rowOut = jj * COLS;
    const top = Math.floor((j + .5) / factor - .5);
    const z0 = (top < 0 ? 0 : top) * W, z1 = (top + 1 >= H ? H - 1 : top + 1) * W;
    const wz = phase[j % factor];
    for (let i = 0; i < COLS; i++) {
      const k = rowOut + i, x = extent.west + (i + .5) * PIXEL;
      const sea = coastDepth(x, z);
      if (sea <= .4) {
        outWater[k] = 1 + Math.round(254 * Math.min(1, (.4 - sea) / 14));
        continue;
      }
      const lake = lakeDepth(x, z);
      if (lake <= .3) {
        outWater[k] = 1 + Math.round(130 * Math.min(1, (.3 - lake) / 2.5));
        continue;
      }
      // parcelPixel
      const left = Math.floor((i + .5) / factor - .5);
      const x0 = left < 0 ? 0 : left, x1 = left + 1 >= W ? W - 1 : left + 1;
      let c = cells[z0 + x0];
      if (!(c === cells[z0 + x1] && c === cells[z1 + x0] && c === cells[z1 + x1] && lead[z0 + x0] > .7 && lead[z1 + x1] > .7)) {
        const wx = phase[i % factor];
        let count = 0;
        for (let v = 0; v < 4; v++) {
          let rj = top - 1 + v; if (rj < 0) rj = 0; else if (rj >= H) rj = H - 1;
          const row = rj * W, wv = wz[v];
          for (let u = 0; u < 4; u++) {
            let ci = left - 1 + u; if (ci < 0) ci = 0; else if (ci >= W) ci = W - 1;
            const idx = row + ci;
            if (!land[idx]) continue;
            const pid = cells[idx];
            if (!votes[pid]) touched[count++] = pid;
            votes[pid] += wx[u] * wv * lead[idx];
          }
        }
        let best = 0, owner = 0;
        for (let n = 0; n < count; n++) {
          const pid = touched[n], vt = votes[pid];
          if (vt > best) { best = vt; owner = pid; }
          votes[pid] = 0;
        }
        c = owner;
      }
      outCells[k] = c;
      if (!c) continue;
      // townPixel
      const countyId = parents[c];
      if (!countyId) continue;
      let tw = townCells[z0 + x0];
      if (!(tw && townParents[tw] === countyId && tw === townCells[z0 + x1] && tw === townCells[z1 + x0] && tw === townCells[z1 + x1])) {
        const wx = phase[i % factor];
        let count = 0;
        for (let v = 0; v < 4; v++) {
          let rj = top - 1 + v; if (rj < 0) rj = 0; else if (rj >= H) rj = H - 1;
          const row = rj * W, wv = wz[v];
          for (let u = 0; u < 4; u++) {
            let ci = left - 1 + u; if (ci < 0) ci = 0; else if (ci >= W) ci = W - 1;
            const idx = row + ci;
            if (!land[idx]) continue;
            const tid = townCells[idx];
            if (!tid || townParents[tid] !== countyId) continue;
            if (!townVotes[tid]) touched[count++] = tid;
            townVotes[tid] += wx[u] * wv;
          }
        }
        let best = 0, owner = 0;
        for (let n = 0; n < count; n++) {
          const tid = touched[n], vt = townVotes[tid];
          if (vt > best) { best = vt; owner = tid; }
          townVotes[tid] = 0;
        }
        tw = owner || seatByCounty[countyId] || 0;
      }
      outTowns[k] = tw;
    }
  }
  self.postMessage({ id, j0, j1, cells: outCells.buffer, towns: outTowns.buffer, water: outWater.buffer }, [outCells.buffer, outTowns.buffer, outWater.buffer]);
}

function sampleNoise128(values, x, z) {
  const ix = Math.floor(x), iz = Math.floor(z);
  let a = x - ix, b = z - iz;
  a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
  const first = ((iz & 127) << 7), second = (((iz + 1) & 127) << 7);
  const left = ix & 127, right = (ix + 1) & 127;
  return (1 - b) * ((1 - a) * values[first + left] + a * values[first + right]) + b * ((1 - a) * values[second + left] + a * values[second + right]);
}

let FEN = null;
function initFen(payload) { FEN = payload; }
function fenWetAt(x, z) {
  const n = FEN.n, m = FEN.m, tracts = G.marshTracts, marshes = G.marshes;
  let wet = 0, near = 0;
  const bend = 1.05 * (sampleNoise128(n, x * .06 + 41, z * .06 + 13) - .5) + .6 * (sampleNoise128(n, x * .19 + 7, z * .19 + 3) - .5) + .24 * (sampleNoise128(n, x * .62 - 5, z * .62 + 9) - .5);
  const sx = x + 13 * (sampleNoise128(m, x * .045 + 3, z * .045 + 7) - .5), sz = z + 9 * (sampleNoise128(m, x * .045 + 11, z * .045 + 1) - .5);
  for (let i = 0; i < tracts.length; i++) {
    const w = tracts[i];
    if (Math.abs(x - w.x) > w.reach * 2.4 || Math.abs(z - w.z) > w.reach * 2.4) continue;
    const deep = wildDepth(w, x, z);
    const a = clamp((deep + bend + .5) / .62), b = clamp((wildDepth(w, sx, sz) + .7 * bend + .42) / .6), c = clamp((deep + .02) / .35);
    if (a > wet) wet = a; if (b > wet) wet = b; if (c > wet) wet = c;
    const nr = clamp((deep + 1.4) / .9);
    if (nr > near) near = nr;
  }
  if (near > 0) {
    const q = .8 * near * clamp((sampleNoise128(n, x * .1 + 50, z * .1 + 20) + .3 * bend - .56) / .1);
    if (q > wet) wet = q;
  }
  for (let i = 0; i < marshes.length; i++) {
    const ms = marshes[i], cx = ms[0], cz = ms[1], rx = ms[2], rz = ms[3];
    if (Math.abs(x - cx) < rx * 1.7 && Math.abs(z - cz) < rz * 1.7) {
      const d = 1 - Math.hypot((x - cx) / rx, (z - cz) / rz);
      const q = .62 * clamp((d + bend + .3) / .55);
      if (q > wet) wet = q;
    }
  }
  if (near > 0 && wet < .8) {
    const water = waterEdgeAndWidth(x, z);
    if (water) {
      const bank = clamp(1 - Math.max(0, water.edge) / (1.8 + .4 * water.width));
      const broken = clamp((sampleNoise128(n, x * .17 + 5, z * .17 - 3) + .3 * bend - .3) / .25);
      const q = .95 * Math.sqrt(near) * bank * broken;
      if (q > wet) wet = q;
    }
  }
  return wet * wet * (3 - 2 * wet);
}
function fenMereAt(x, z) {
  const m = FEN.m, tracts = G.marshTracts;
  let heart = 0;
  for (let i = 0; i < tracts.length; i++) {
    const w = tracts[i];
    if (Math.abs(x - w.x) < w.reach && Math.abs(z - w.z) < w.reach) {
      const q = clamp((wildDepth(w, x, z) - .28) / .5);
      if (q > heart) heart = q;
    }
  }
  const u = x + 2.6 * (sampleNoise128(m, x * .12, z * .12) - .5), v = z + 2.6 * (sampleNoise128(m, x * .12 + 17, z * .12 + 5) - .5);
  return sampleNoise128(m, u * .36, v * .56) * .56 + sampleNoise128(m, u * .86 + 11, v * 1.3 + 2) * .3 + sampleNoise128(m, u * 2.1 + 4, v * 3.2 + 9) * .14 + .22 * heart;
}
function fenLeadAt(x, z) {
  const n = FEN.n, m = FEN.m;
  return Math.abs(sampleNoise128(n, x * .26 + 23 + 1.4 * (sampleNoise128(m, x * .1 + 3, z * .1) - .5), z * .36 + 11 + 1.4 * (sampleNoise128(m, x * .1, z * .1 + 8) - .5)) - .5);
}
function runFensStrip(msg) {
  const { id, px0, pz0, pw, j0, j1, curScale } = msg;
  const { extent } = G, n = FEN.n, bandH = j1 - j0;
  const data = new Uint8ClampedArray(pw * bandH * 4);
  for (let jj = 0; jj < bandH; jj++) {
    const j = j0 + jj, z = extent.north + (pz0 + j + .5) / curScale, rowOff = jj * pw * 4;
    for (let i = 0; i < pw; i++) {
      const x = extent.west + (px0 + i + .5) / curScale, wet = fenWetAt(x, z);
      if (wet < .015 || coastDepth(x, z) < .2 || lakeDepth(x, z) < .1) continue;
      const mere = fenMereAt(x, z), shore = (.84 - .26 * wet) - mere, k = rowOff + i * 4;
      let r, g, b, a;
      if (shore < 0) {
        const deep = clamp(-shore / .1);
        r = 158 - 32 * deep; g = 188 - 24 * deep; b = 182 - 18 * deep;
        a = clamp(wet / .1) * clamp(-shore / .006);
      } else if (wet > .45 && fenLeadAt(x, z) < .007 + .01 * wet) {
        r = 156; g = 186; b = 180; a = clamp((wet - .45) / .15) * .85;
      } else {
        const bed = clamp((sampleNoise128(n, x * .13 + 3, z * .46 + 1) * .7 + sampleNoise128(n, x * .42 + 9, z * 1.35 + 4) * .3 - .44) / .16) * .9;
        const spot = sampleNoise128(n, x * 1.3 + 40, z * 1.3) - .5;
        r = 124 + 52 * bed + spot * 24; g = 148 + 18 * bed + spot * 19; b = 100 - 2 * bed + spot * 14;
        const body = clamp((wet - .3 + .42 * (sampleNoise128(n, x * .31 + 31, z * .31 - 7) - .5)) / .3);
        const speck = clamp((wet + .12 - .9 * sampleNoise128(n, x * 1.7 + 9, z * 1.7 + 2)) / .1) * clamp(wet / .3);
        a = Math.max(body * (.46 + .32 * wet), speck * .32) * (.86 + .28 * (sampleNoise128(n, x * .4, z * .4 + 20) - .5));
        if (shore < .045) {
          const mud = (1 - shore / .045) * .7;
          r += (140 - r) * mud; g += (142 - g) * mud; b += (112 - b) * mud;
          const ma = clamp(wet / .2) * .55 * (1 - shore / .045);
          if (ma > a) a = ma;
        }
        if (shore < .012 && sampleNoise128(n, x * 1.9 + 3, z * 1.9) > .42) {
          const ink = 1 - shore / .012;
          r += (84 - r) * ink; g += (98 - g) * ink; b += (88 - b) * ink;
          const ia = clamp(wet / .25) * .7 * ink;
          if (ia > a) a = ia;
        }
      }
      data[k] = r; data[k + 1] = g; data[k + 2] = b; data[k + 3] = clamp(a) * 255;
    }
  }
  self.postMessage({ id, px0, pz0, pw, j0, j1, buffer: data.buffer }, [data.buffer]);
}

let FROST = null;
function initFrost(payload) { FROST = payload; }
function runFrostStrip(msg) {
  const { id, px0, pz0, pw, j0, j1, curScale } = msg;
  const { extent, frostTracts } = G, n = FROST.n, m = FROST.m, jitter = FROST.jitter, bandH = j1 - j0;
  const wc = Math.cos(-.3), ws = Math.sin(-.3);
  const data = new Uint8ClampedArray(pw * bandH * 4);
  for (let jj = 0; jj < bandH; jj++) {
    const j = j0 + jj, z = extent.north + (pz0 + j + .5) / curScale, rowOff = jj * pw * 4;
    for (let i = 0; i < pw; i++) {
      const x = extent.west + (px0 + i + .5) / curScale;
      let cold = 0;
      const bend = sampleNoise128(n, x * .05 + 5, z * .05 + 9) - .5 + .55 * (sampleNoise128(n, x * .17 + 2, z * .17 + 8) - .5) + .25 * (sampleNoise128(n, x * .55 - 3, z * .55 + 4) - .5);
      const sx = x + 14 * (sampleNoise128(m, x * .04 + 3, z * .04 + 7) - .5), sz = z + 14 * (sampleNoise128(m, x * .04 + 11, z * .04 + 1) - .5);
      for (let ti = 0; ti < frostTracts.length; ti++) {
        const w = frostTracts[ti];
        if (Math.abs(x - w.x) > w.reach * 1.6 || Math.abs(z - w.z) > w.reach * 1.6) continue;
        const deep = wildDepth(w, x, z);
        const a = clamp((deep + bend + .42) / .6), b = clamp((wildDepth(w, sx, sz) + .7 * bend + .34) / .6), c = clamp((deep + .02) / .35);
        if (a > cold) cold = a; if (b > cold) cold = b; if (c > cold) cold = c;
      }
      cold = cold * cold * (3 - 2 * cold);
      if (cold < .01 || coastDepth(x, z) < .2 || lakeDepth(x, z) < .1) continue;
      const k = rowOff + i * 4, spot = sampleNoise128(n, x * 1.2 + 7, z * 1.2 + 3) - .5;
      const u = x * wc + z * ws, v = -x * ws + z * wc;
      const drift = sampleNoise128(m, u * .09 + 7, v * .42 + 3) * .6 + sampleNoise128(m, u * .3 + 1, v * 1.3 + 5) * .28 + sampleNoise128(m, u * 1.1 + 9, v * 3.6 + 2) * .12;
      const over = drift - (.8 - .44 * cold);
      const cover = clamp(over / .13) * clamp(cold / .12), thin = clamp(1 - over / .2);
      let r = 168 + spot * 30, g = 162 + spot * 26, b = 140 + spot * 22;
      let a = cold * (.36 + .2 * sampleNoise128(n, x * .3 + 9, z * .3 + 4));
      if (cold > .4) {
        const gx = x / 1.6, gz = z / 1.6, ix = Math.floor(gx), iz = Math.floor(gz);
        let f1 = 81, f2 = 81;
        for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) {
          const cx = ix + dx, cz = iz + dz, ck = ((cz & 127) * 128 + (cx & 127)) * 2;
          const ox = gx - cx - jitter[ck], oz = gz - cz - jitter[ck + 1], d2 = ox * ox + oz * oz;
          if (d2 < f1) { f2 = f1; f1 = d2; } else if (d2 < f2) f2 = d2;
        }
        const crack = (Math.sqrt(f2) - Math.sqrt(f1)) * .8;
        if (crack < .07) {
          const t = (1 - crack / .07) * clamp((cold - .4) / .3) * clamp((sampleNoise128(n, x * .7 + 2, z * .7 + 5) - .35) / .2) * .45;
          r += (112 - r) * t; g += (114 - g) * t; b += (104 - b) * t;
          if (t * .7 > a) a = t * .7;
        }
      }
      if (cover > 0) {
        const st = clamp(thin * .85 + spot * .35);
        const sr = 244 - 54 * st, sg = 242 - 46 * st, sb = 228 - 38 * st;
        r += (sr - r) * cover; g += (sg - g) * cover; b += (sb - b) * cover;
        if (cover * .84 > a) a = cover * .84;
      }
      if (cold > .35) {
        const tarn = (sampleNoise128(m, x * .24 + 40, z * .34 + 10) * .7 + sampleNoise128(m, x * .8 + 3, z * 1.1 + 6) * .3) - (.84 - .12 * cold);
        if (tarn > 0) {
          const rim = clamp(1 - tarn / .015);
          r = 190 - 60 * rim; g = 206 - 62 * rim; b = 206 - 66 * rim;
          const ta = clamp((cold - .35) / .15) * (.9 - .2 * rim);
          if (ta > a) a = ta;
        }
      }
      data[k] = r; data[k + 1] = g; data[k + 2] = b; data[k + 3] = clamp(a) * 255;
    }
  }
  self.postMessage({ id, px0, pz0, pw, j0, j1, buffer: data.buffer }, [data.buffer]);
}

let RMETA = null;
function initRivers(payload) { RMETA = payload; }
function runWaterwaysAndMask(msg) {
  const { id, curScale, W, H, cols, rows, cell, cj0, ty0, ty1, mj0, mj1, maskW, maskScale, edge, silty, clear, deep, which, nearest } = msg;
  const { extent } = G;
  const { ptsArr, bends, gorgeWeight, confluences, jiangBanks, siltBarsByCourse, riverSilt, isSilt, isSemi, estuary } = RMETA;
  const bandRows = edge.length / cols;
  const shore = new Float32Array(edge.length).fill(NaN), lake = new Float32Array(edge.length).fill(NaN);
  const T = 256, BAR = 2.45, PLUME = 13;
  const WC0 = [136, 188, 184], WC1 = [50, 112, 124], WS0 = [212, 178, 108], WS1 = [152, 114, 56];
  const SC0 = [220, 214, 170], SS0 = [228, 206, 150];
  const tiles = [], transfers = [];

  for (let ty = ty0; ty < ty1; ty += T) {
    for (let tx = 0; tx < W; tx += T) {
      let any = false;
      const gJ0 = Math.floor(ty / 2), gJ1 = Math.min(rows - 1, Math.ceil((ty + T) / 2));
      const gI0 = Math.floor(tx / 2), gI1 = Math.min(cols - 1, Math.ceil((tx + T) / 2));
      for (let cj = gJ0; cj <= gJ1 && !any; cj++) {
        const rowOff = (cj - cj0) * cols;
        for (let ci = gI0; ci <= gI1; ci++) { if (edge[rowOff + ci] < 99) { any = true; break; } }
      }
      if (!any) continue;
      const tw = Math.min(T, W - tx), th = Math.min(T, H - ty);
      const data = new Uint8ClampedArray(tw * th * 4);
      for (let j = 0; j < th; j++) {
        const v = (ty + j + .5) / 2, cj = Math.floor(v), fv = v - cj, ifv = 1 - fv;
        if (cj + 1 >= rows) continue;
        const z = extent.north + (ty + j + .5) / curScale, rowC = (cj - cj0) * cols, rowOut = j * tw * 4;
        for (let i = 0; i < tw; i++) {
          const u = (tx + i + .5) / 2, ci = Math.floor(u), fu = u - ci, ifu = 1 - fu;
          if (ci + 1 >= cols) continue;
          const c00 = rowC + ci, c10 = c00 + 1, c01 = c00 + cols, c11 = c01 + 1;
          const e00 = edge[c00], e10 = edge[c10], e01 = edge[c01], e11 = edge[c11];
          if (e00 >= 99 && e10 >= 99 && e01 >= 99 && e11 >= 99) continue;
          let low = e00, near = c00;
          if (e10 < low) { low = e10; near = c10; }
          if (e01 < low) { low = e01; near = c01; }
          if (e11 < low) { low = e11; near = c11; }
          const rid = which[near], k = nearest[near], pts = ptsArr[rid], po = k * 6;
          const px = pts[po], pz = pts[po + 1], pw = pts[po + 2], ps = pts[po + 3], ptx = pts[po + 4], ptz = pts[po + 5];
          const h = pw * .5, rIsSilt = isSilt[rid];
          const fill = low + 4, w00 = ifu * ifv, w10 = fu * ifv, w01 = ifu * fv, w11 = fu * fv;
          const e = (e00 < 99 ? e00 : fill) * w00 + (e10 < 99 ? e10 : fill) * w10 + (e01 < 99 ? e01 : fill) * w01 + (e11 < 99 ? e11 : fill) * w11;
          const sandBase = .17 + .062 * h, sand = (sandBase < .54 ? sandBase : .54) * (rIsSilt ? 1.55 : 1), bank = .13 + .018 * h, floodBase = .52 + .32 * h, flood = floodBase < 1.9 ? floodBase : 1.9, plume = rIsSilt ? PLUME : 0;
          if (e > sand * BAR + bank + flood + plume) continue;
          if (shore[c00] !== shore[c00]) { const cx = extent.west + ci * cell, cz = extent.north + cj * cell; shore[c00] = coastDepth(cx, cz); lake[c00] = lakeDepth(cx, cz); }
          if (shore[c10] !== shore[c10]) { const cx = extent.west + (ci + 1) * cell, cz = extent.north + cj * cell; shore[c10] = coastDepth(cx, cz); lake[c10] = lakeDepth(cx, cz); }
          if (shore[c01] !== shore[c01]) { const cx = extent.west + ci * cell, cz = extent.north + (cj + 1) * cell; shore[c01] = coastDepth(cx, cz); lake[c01] = lakeDepth(cx, cz); }
          if (shore[c11] !== shore[c11]) { const cx = extent.west + (ci + 1) * cell, cz = extent.north + (cj + 1) * cell; shore[c11] = coastDepth(cx, cz); lake[c11] = lakeDepth(cx, cz); }
          const coast = shore[c00] * w00 + shore[c10] * w10 + shore[c01] * w01 + shore[c11] * w11;
          const pond = lake[c00] * w00 + lake[c10] * w10 + lake[c01] * w01 + lake[c11] * w11;
          const land = clamp(coast / 1.1) * clamp(pond);
          const x = extent.west + (tx + i + .5) / curScale;
          const across = (x - px) * -ptz + (z - pz) * ptx;
          const gorge = gorgeWeight[rid] ? gorgeWeight[rid][k] : 0;
          let r = 0, g = 0, b = 0, a = 0, al;
          if (plume && coast < 0 && e < plume) {
            const offshore = -coast, fanSpan = 2.1 + Math.min(plume, offshore * 1.12);
            const fan = clamp(1 - offshore / (PLUME + 1.5)) * clamp(1 - (e > 0 ? e : 0) / fanSpan);
            const alongSea = (x - px) * ptx + (z - pz) * ptz;
            const fil1 = .5 + .5 * Math.sin(across * 1.12 + Math.sin(alongSea * .52) * 1.65);
            const fil2 = .5 + .5 * Math.sin(across * 2.28 - alongSea * .38 + Math.sin(x * .46 + z * .37) * 1.75);
            const wisp = .56 + .28 * fil1 + .16 * fil2;
            const core = clamp(1 - offshore / 6.5) * clamp(1 - (e > 0 ? e : 0) / 5.5);
            al = .68 * (fan ** .84) * wisp;
            if (al > 0) {
              const pr = 162 + 32 * core, pg = 176 - 6 * core, pb = 138 - 28 * core;
              r = pr * al; g = pg * al; b = pb * al; a = al;
            }
          }
          if (land > 0) {
            const side = across >= 0 ? 1 : -1;
            let turn = bends[rid][k] * side * 4.2; if (turn < -1) turn = -1; else if (turn > 1) turn = 1;
            const bar = (turn > 0 ? turn : 0) * (1 - gorge * .85), cut = Math.max(turn < 0 ? -turn : 0, gorge * .88);
            const bn = .5 + .25 * Math.sin(x * 1.37 + z * .61) + .25 * Math.sin(z * 1.13 - x * .77 + Math.sin(x * .5) * 1.3);
            const reach = sand * (.46 + .54 * bn) * (1 + (BAR - 1) * bar) * (1 - .62 * cut) * (1 - gorge * .75), out = e - reach;
            al = land * (1 - gorge * .8) * .25 * (.7 + .3 * bn) * (out <= 0 ? 1 : out >= flood ? 0 : (1 - out / flood) ** 1.4);
            if (al > 0) { const ia = 1 - al; r = 132 * al + r * ia; g = 148 * al + g * ia; b = 96 * al + b * ia; a = al + a * ia; }
            al = land * (.16 + .44 * cut + gorge * .28) * clamp(1 - Math.abs(out - bank * .45) / (bank * (1 + gorge * .45)));
            if (al > 0) {
              let br, bg, bb;
              if (gorge > .4) { br = 44; bg = 46; bb = 40; }
              else if (cut > .32) { if (rIsSilt) { br = 90; bg = 68; bb = 42; } else { br = 64; bg = 66; bb = 52; } }
              else { br = 116; bg = 126; bb = 102; }
              const ia = 1 - al; r = br * al + r * ia; g = bg * al + g * ia; b = bb * al + b * ia; a = al + a * ia;
            }
            al = land * (1 - gorge * .82) * (.78 + .14 * bar) * clamp((reach - e) / .16 + .5);
            if (al > 0) { const sd = rIsSilt ? SS0 : SC0, ia = 1 - al; r = sd[0] * al + r * ia; g = sd[1] * al + g * ia; b = sd[2] * al + b * ia; a = al + a * ia; }
          }
          if (e < .2) {
            const open = coast < 0 ? clamp(1 + coast / 2.6) : 1, still = pond < 0 ? clamp(1 + pond / 1.6) : 1;
            al = clamp(-e * curScale * .82 + .5) * open * still;
            if (al > 0) {
              const dp = clamp(deep[c00] * w00 + deep[c10] * w10 + deep[c01] * w01 + deep[c11] * w11), q = dp ** .78;
              const smC = (clear[c00] < 99 ? clear[c00] : fill) * w00 + (clear[c10] < 99 ? clear[c10] : fill) * w10 + (clear[c01] < 99 ? clear[c01] : fill) * w01 + (clear[c11] < 99 ? clear[c11] : fill) * w11;
              const smS = (silty[c00] < 99 ? silty[c00] : fill) * w00 + (silty[c10] < 99 ? silty[c10] : fill) * w10 + (silty[c01] < 99 ? silty[c01] : fill) * w01 + (silty[c11] < 99 ? silty[c11] : fill) * w11;
              const ownSilt = riverSilt[rid];
              let mix = ownSilt;
              if (smC < 90 && smS < 90) {
                const jMix = clamp(.5 + (smC - smS) * .68);
                mix = rIsSilt ? Math.max(jMix, ownSilt * .08) : Math.max(ownSilt, jMix);
              }
              let lakePlume = 0;
              const confList = confluences[rid];
              if (confList && confList.length) {
                for (let ci2 = 0; ci2 < confList.length; ci2++) {
                  const cf = confList[ci2], ds = ps - cf.s0;
                  if (ds < -.6 || ds > cf.len) continue;
                  const prog = clamp(ds / cf.len), acrossN = (across * cf.side) / Math.max(.4, h);
                  const wave = .15 * Math.sin(ds * .92 + across * 1.35);
                  const rib = (1 - prog) * (1 - prog * .3) * clamp((acrossN - (-.04 + .62 * prog + wave) + .26) / .3);
                  if (cf.kind === 'clear') mix = mix + (cf.targetSilt - mix) * rib * .9;
                  else if (rib > lakePlume) lakePlume = rib;
                }
              }
              const c0 = WC0[0] + (WC1[0] - WC0[0]) * q, s0 = WS0[0] + (WS1[0] - WS0[0]) * q;
              const c1 = WC0[1] + (WC1[1] - WC0[1]) * q, s1 = WS0[1] + (WS1[1] - WS0[1]) * q;
              const c2 = WC0[2] + (WC1[2] - WC0[2]) * q, s2 = WS0[2] + (WS1[2] - WS0[2]) * q;
              let tr = c0 + (s0 - c0) * mix, tg = c1 + (s1 - c1) * mix, tb = c2 + (s2 - c2) * mix;
              const swirl = Math.sin(ps * .48 + across * 2.1 + Math.sin(x * .62 - z * .51) * 1.7) * .6 + Math.sin(ps * 1.12 - across * 3.4 + z * .68) * .4;
              if (mix > .35) { const sw = swirl * mix * (.65 + .35 * q); tr += sw * 15; tg += sw * 10.5; tb += sw * 3.5; }
              else { const sh = swirl * (1 - mix) * (.4 + .6 * q); tr += sh * 4; tg += sh * 7.5; tb += sh * 7; }
              if (lakePlume > .02) { const lp = lakePlume * .78; tr += (116 - tr) * lp; tg += (192 - tg) * lp; tb += (178 - tb) * lp; }
              if (gorge > .02) {
                const gk = gorge * (.42 + .48 * q);
                if (mix > .5) { tr += (124 - tr) * gk; tg += (88 - tg) * gk; tb += (42 - tb) * gk; }
                else { tr += (42 - tr) * gk; tg += (92 - tg) * gk; tb += (108 - tb) * gk; }
                const foamWave = Math.sin(ps * 2.35 + across * 4.2 + Math.sin(x * 1.5 - z * 1.3) * 2.2) * Math.sin(ps * 4.1 - across * 5.8);
                const foam = gorge * clamp((foamWave - .48) / .42) * (.4 + .6 * q);
                if (foam > .01) {
                  const fk = foam * .68;
                  if (mix > .5) { tr += (248 - tr) * fk; tg += (236 - tg) * fk; tb += (204 - tb) * fk; }
                  else { tr += (238 - tr) * fk; tg += (248 - tg) * fk; tb += (246 - tb) * fk; }
                }
              }
              if (rid === estuary && jiangBanks.length) {
                let svBest = 0, bestVerdant = false;
                for (let bi = 0; bi < jiangBanks.length; bi++) {
                  const sb = jiangBanks[bi], ds = (ps - sb.s) / sb.long;
                  if (ds > 2.3 || ds < -2.3) continue;
                  const sv = Math.exp(-(ds * ds) - ((across - sb.across) / sb.wide) ** 2);
                  if (sv > svBest) { svBest = sv; bestVerdant = sb.verdant; }
                }
                if (svBest > .14) {
                  const sh = svBest * (.86 + .14 * Math.sin(x * .41 + z * .33));
                  const apron = clamp((sh - .14) / .34) * .82;
                  tr += (154 - tr) * apron; tg += (198 - tg) * apron; tb += (192 - tb) * apron;
                  const rim = clamp(1 - Math.abs(sh - .49) / .065) * .42;
                  if (rim > 0) { tr += (84 - tr) * rim; tg += (112 - tg) * rim; tb += (106 - tb) * rim; }
                  const sandK = clamp((sh - .47) / .22);
                  if (sandK > 0) { tr += (222 - tr) * sandK; tg += (215 - tg) * sandK; tb += (172 - tb) * sandK; }
                  if (bestVerdant && sh > .66) {
                    const reedK = clamp((sh - .66) / .22) * (.82 + .18 * Math.sin(x * 1.9 + z * 1.4));
                    tr += (128 - tr) * reedK; tg += (154 - tg) * reedK; tb += (108 - tb) * reedK;
                  }
                }
              }
              const sBars = siltBarsByCourse[rid];
              if (sBars && sBars.length) {
                let bvBest = 0;
                for (let bi = 0; bi < sBars.length; bi++) {
                  const sb = sBars[bi], ds = (ps - sb.s) / sb.long;
                  if (ds > 2.2 || ds < -2.2) continue;
                  const bv = Math.exp(-(ds * ds) - ((across - sb.across) / sb.wide) ** 2);
                  if (bv > bvBest) bvBest = bv;
                }
                if (bvBest > .18) {
                  const sh = bvBest * (.86 + .14 * Math.sin(x * .58 + z * .47));
                  const wetK = clamp((sh - .18) / .32) * .82;
                  tr += (192 - tr) * wetK; tg += (156 - tg) * wetK; tb += (94 - tb) * wetK;
                  const rim = clamp(1 - Math.abs(sh - .50) / .065) * .38;
                  if (rim > 0) { tr += (134 - tr) * rim; tg += (100 - tg) * rim; tb += (52 - tb) * rim; }
                  const crestK = clamp((sh - .51) / .24);
                  if (crestK > 0) { tr += (232 - tr) * crestK; tg += (212 - tg) * crestK; tb += (158 - tb) * crestK; }
                }
              }
              const grain = (.5 * Math.sin(x * 2.3 + Math.sin(z * 1.7) * 1.4)) * 4.5;
              const ia = 1 - al; r = (tr + grain) * al + r * ia; g = (tg + grain * .9) * al + g * ia; b = (tb + grain * .7) * al + b * ia; a = al + a * ia;
            }
          }
          if (a < .004) continue;
          const o = rowOut + i * 4, invA = 1 / a;
          data[o] = r * invA; data[o + 1] = g * invA; data[o + 2] = b * invA; data[o + 3] = a * 255;
        }
      }
      tiles.push({ tx, ty, tw, th, buffer: data.buffer });
      transfers.push(data.buffer);
    }
  }

  // Water & directional flow-field mask band for rows [mj0, mj1)
  const bandMaskH = mj1 - mj0;
  const maskBuf = new Uint8Array(bandMaskH * maskW * 4);
  const fenBoxes = FEN ? FEN.boxes : [];
  for (let jj = 0; jj < bandMaskH; jj++) {
    const j = mj0 + jj, z = extent.north + (j + .5) / maskScale;
    const vg = (z - extent.north) / cell, cj = Math.max(cj0, Math.min(cj0 + bandRows - 2, Math.floor(vg))), fv = vg - cj, ifv = 1 - fv;
    const rowC = (cj - cj0) * cols, outRow = jj * maskW * 4;
    let fenRow = false;
    for (let b = 0; b < fenBoxes.length; b++) { if (z >= fenBoxes[b][1] && z <= fenBoxes[b][3]) { fenRow = true; break; } }
    for (let i = 0; i < maskW; i++) {
      const x = extent.west + (i + .5) / maskScale;
      const ug = (x - extent.west) / cell, ci = Math.max(0, Math.min(cols - 2, Math.floor(ug))), fu = ug - ci, ifu = 1 - fu;
      const c00 = rowC + ci, c10 = c00 + 1, c01 = c00 + cols, c11 = c01 + 1;
      const e00 = edge[c00], e10 = edge[c10], e01 = edge[c01], e11 = edge[c11];
      let e = 99, rid = -1, k = 0;
      if (e00 < 99 || e10 < 99 || e01 < 99 || e11 < 99) {
        let low = e00, near = c00;
        if (e10 < low) { low = e10; near = c10; }
        if (e01 < low) { low = e01; near = c01; }
        if (e11 < low) { low = e11; near = c11; }
        const fill = low + 4;
        e = (e00 < 99 ? e00 : fill) * ifu * ifv + (e10 < 99 ? e10 : fill) * fu * ifv + (e01 < 99 ? e01 : fill) * ifu * fv + (e11 < 99 ? e11 : fill) * fu * fv;
        rid = which[near]; k = nearest[near];
      }
      const coast = coastDepth(x, z), pond = lakeDepth(x, z);
      const seaCov = coast < .05 ? clamp((.05 - coast) / .32) : 0;
      const lakeCov = pond < .05 ? clamp((.05 - pond) / .28) : 0;
      let fenCov = 0;
      if (fenRow && coast >= .1 && pond >= .05) {
        let inBox = false;
        for (let b = 0; b < fenBoxes.length; b++) { const bx = fenBoxes[b]; if (x >= bx[0] && x <= bx[2] && z >= bx[1] && z <= bx[3]) { inBox = true; break; } }
        if (inBox) {
          const wet = fenWetAt(x, z);
          if (wet > .08) {
            const sh = (.84 - .26 * wet) - fenMereAt(x, z);
            if (sh < 0) fenCov = clamp(wet / .15) * clamp(-sh / .02);
            else if (wet > .45 && fenLeadAt(x, z) < .007 + .01 * wet) fenCov = clamp((wet - .45) / .15) * .75;
          }
        }
      }
      let rivCov = 0, fx = 0, fz = 0, kind = 20;
      if (rid >= 0 && e < 1.5) {
        const pts = ptsArr[rid], po = k * 6, px = pts[po], pz = pts[po + 1], ps = pts[po + 3], ptx = pts[po + 4], ptz = pts[po + 5];
        if (e < .15) {
          rivCov = clamp((.15 - e) / .34);
          const bars = rid === estuary ? jiangBanks : siltBarsByCourse[rid];
          if (bars && bars.length) {
            const across = (x - px) * -ptz + (z - pz) * ptx;
            let peak = 0;
            for (let bi = 0; bi < bars.length; bi++) {
              const sb = bars[bi], ds = (ps - sb.s) / sb.long;
              if (ds > 2.2 || ds < -2.2) continue;
              const sv = Math.exp(-(ds * ds) - ((across - sb.across) / sb.wide) ** 2);
              if (sv > peak) peak = sv;
            }
            if (peak >= .4) {
              const crown = clamp((peak * (.86 + .14 * Math.sin(x * .43 + z * .37)) - .58) / .24);
              if (crown > 0) rivCov *= (1 - crown * .88);
            }
          }
        }
        const mouthFade = (coast < 0 ? clamp(1 + coast / 3.2) : 1) * (pond < 0 ? clamp(1 + pond / 2.2) : 1);
        fx = ptx * mouthFade; fz = ptz * mouthFade;
        const inGorge = gorgeWeight[rid] && gorgeWeight[rid][k] > .45;
        let rKind = 130;
        if (inGorge) rKind = isSilt[rid] ? 250 : 232;
        else if (isSilt[rid]) rKind = 195;
        else if (isSemi[rid]) rKind = 172;
        if (mouthFade < 1) {
          const baseKind = coast < pond ? 20 : 70;
          kind = Math.round(baseKind + (rKind - baseKind) * mouthFade);
        } else kind = rKind;
      } else if (lakeCov > 0 || fenCov > 0 || (pond < 1.5 && pond < coast)) {
        kind = 70;
      }
      const cov = Math.max(seaCov, lakeCov, fenCov, rivCov);
      const o = outRow + i * 4;
      maskBuf[o] = Math.round(cov * 255);
      maskBuf[o + 1] = Math.round((.5 + .48 * fx) * 255);
      maskBuf[o + 2] = Math.round((.5 + .48 * fz) * 255);
      maskBuf[o + 3] = kind;
    }
  }
  transfers.push(maskBuf.buffer);
  self.postMessage({ id, mj0, mj1, tiles, maskBuf: maskBuf.buffer }, transfers);
}

self.onmessage = e => {
  const msg = e.data;
  if (msg.task === 'initGeo') { initGeo(msg.payload); self.postMessage({ id: msg.id, ok: true }); }
  else if (msg.task === 'wash') runWash(msg);
  else if (msg.task === 'grade') runGrade(msg);
  else if (msg.task === 'initFen') { initFen(msg.payload); self.postMessage({ id: msg.id, ok: true }); }
  else if (msg.task === 'fen') runFensStrip(msg);
  else if (msg.task === 'initFrost') { initFrost(msg.payload); self.postMessage({ id: msg.id, ok: true }); }
  else if (msg.task === 'frost') runFrostStrip(msg);
  else if (msg.task === 'initRivers') { initRivers(msg.payload); self.postMessage({ id: msg.id, ok: true }); }
  else if (msg.task === 'waterways') runWaterwaysAndMask(msg);
  else if (msg.task === 'initTerritory') { initTerritory(msg.payload); self.postMessage({ id: msg.id, ok: true }); }
  else if (msg.task === 'territory') runTerritoryBand(msg);
};
`;function xe(){let e=Ut(),s=Dt(),t=Et.filter(o=>o.kind==="island").map(o=>({x:o.x,z:o.z,rx:o.rx,rz:o.rz})),n=Gt.map(o=>({seed:o.seed,box:o.box,lobes:o.lobes.map(c=>({x:c.x,z:c.z,rx:c.rx,rz:c.rz,cos:c.cos,sin:c.sin}))})),a=[];for(let{river:o,pts:c}of Rt){let z=o.kind==="great"?1:0;for(let M=2;M<c.length+1;M+=2){let y=c[M-2],B=c[Math.min(M,c.length-1)],O=B.x-y.x,U=B.z-y.z,k=O*O+U*U||1e-9;a.push(y.x,y.z,y.w/2,O,U,k,B.w/2,z)}}return{extent:m,coast:{field:e.field,W:e.W,H:e.H,GRID:e.GRID},steps:{second:s.second,first:s.first,basin:s.basin,vale:s.vale,W:s.W,H:s.H,GRID:s.GRID,STEPS:Pt},ridges:Wt.map(o=>o.slice()),woods:Lt.map(o=>o.slice()),flats:Bt.map(o=>o.slice()),lakes:Ot.map(o=>({x:o.x,z:o.z,rx:o.rx,rz:o.rz,cos:o.cos,sin:o.sin})),marshes:At.map(o=>o.slice()),islets:t,isles:n,sands:Nt.map(o=>({x:o.x,z:o.z,rx:o.rx,rz:o.rz})),wilderness:Tt.map(o=>({kind:o.kind,x:o.x,z:o.z,rx:o.rx,rz:o.rz,cos:o.cos,sin:o.sin,reach:o.reach})),pads:qt(),allRiverSegs:Float32Array.from(a)}}var K=null;function Re(){if(K&&!K.disposed)return K;let e=he();if(!e)return null;let s=null,t=[],n=new Map,a=1,o=null,c=null,z=null,M=null,y=null,B=null,O=!1,U=!1;try{s=URL.createObjectURL(new Blob([pe],{type:"text/javascript"}));for(let r=0;r<e;r++){let f=new Worker(s);f.onmessage=l=>{let p=n.get(l.data.id);p&&(n.delete(l.data.id),p.resolve(l.data))},f.onerror=l=>{U=!0;for(let p of n.values())p.reject(l);n.clear()},t.push(f)}}catch{if(s)try{URL.revokeObjectURL(s)}catch{}for(let r of t)try{r.terminate()}catch{}return null}function k(r,f,l=[]){return new Promise((p,d)=>{if(O||U)return d(new Error("Worker pool unavailable"));let u=a++;n.set(u,{resolve:p,reject:d}),r.postMessage({...f,id:u},l)})}function Z(){if(o)return o;let r=xe();return o=Promise.all(t.map(f=>k(f,{task:"initGeo",payload:r}))),o}async function ne(r,f,l,p){await Z();let d=[],u=Math.ceil(l/t.length);for(let i=0;i<t.length;i++){let h=i*u,w=Math.min(l,h+u);h>=w||d.push(k(t[i],{task:"wash",step:r,rw:f,y0:h,y1:w,noise:p}))}let v=await Promise.all(d),x=new Uint8ClampedArray(f*l*4);for(let i of v)x.set(new Uint8ClampedArray(i.buffer),i.y0*f*4);return x}async function oe(r,f=.48,l=.22){let p=r.length>>2,d=Math.ceil(p/t.length),u=[];for(let x=0;x<t.length;x++){let i=x*d,h=Math.min(p,i+d);if(i>=h)continue;let w=i*4,j=h*4,g=r.slice(w,j);u.push(k(t[x],{task:"grade",start:w,keep:f,lift:l,buffer:g.buffer},[g.buffer]))}let v=await Promise.all(u);for(let x of v)r.set(new Uint8ClampedArray(x.buffer),x.start)}function ae(){return J()?Promise.resolve(!0):B||(B=(async()=>{if(await Z(),J())return!0;let r=Ht();y||(y=Promise.all(t.map(i=>k(i,{task:"initTerritory",payload:r})))),await y;let f=Math.ceil(r.ROWS/t.length),l=[];for(let i=0;i<t.length;i++){let h=i*f,w=Math.min(r.ROWS,h+f);h>=w||l.push(k(t[i],{task:"territory",j0:h,j1:w}))}let p=await Promise.all(l),d=r.COLS*r.ROWS,u=new Uint16Array(d),v=new Uint16Array(d),x=new Uint8Array(d);for(let i of p){let h=i.j0*r.COLS;u.set(new Uint16Array(i.cells),h),v.set(new Uint16Array(i.towns),h),x.set(new Uint8Array(i.water),h)}return Xt(u,v,x),!0})().catch(()=>!1),B)}function re(){if(!O){O=!0;for(let r of t)try{r.terminate()}catch{}if(s)try{URL.revokeObjectURL(s)}catch{}n.clear(),K===at&&(K=null)}}function ht(r){return c||(c=Z().then(()=>Promise.all(t.map(f=>k(f,{task:"initFen",payload:r})))),c)}async function ie(r,f){await ht(f);let l=[];for(let[u,v,x,i]of f.boxes){let h=Math.floor((u-m.west)*r),w=Math.floor((v-m.north)*r),j=Math.ceil((x-u)*r),g=Math.ceil((i-v)*r);if(j<=0||g<=0)continue;let E=g>=96?Math.min(t.length,Math.ceil(g/48)):1,C=Math.ceil(g/E);for(let S=0;S<E;S++){let G=S*C,A=Math.min(g,G+C);G<A&&l.push({px0:h,pz0:w,pw:j,j0:G,j1:A})}}let p=0;return await Promise.all(l.map(u=>k(t[p++%t.length],{task:"fen",curScale:r,...u})))}async function le(r,f){z||(z=Z().then(()=>Promise.all(t.map(d=>k(d,{task:"initFrost",payload:f}))))),await z;let l=[];for(let[d,u,v,x]of f.boxes){let i=Math.floor((d-m.west)*r),h=Math.floor((u-m.north)*r),w=Math.ceil((v-d)*r),j=Math.ceil((x-u)*r);if(w<=0||j<=0)continue;let g=j>=96?Math.min(t.length,Math.ceil(j/48)):1,E=Math.ceil(j/g);for(let C=0;C<g;C++){let S=C*E,G=Math.min(j,S+E);S<G&&l.push({px0:i,pz0:h,pw:w,j0:S,j1:G})}}let p=0;return await Promise.all(l.map(d=>k(t[p++%t.length],{task:"frost",curScale:r,...d})))}async function ce(r,f,l,p,d,u){await ht(u),M||(M=Promise.all(t.map(b=>k(b,{task:"initRivers",payload:d})))),await M;let{edge:v,silty:x,clear:i,deep:h,which:w,nearest:j,cols:g,rows:E,cell:C}=p,S=256,G=Math.ceil(l/S),A=2,tt=Math.round((m.east-m.west)*A),D=Math.round((m.south-m.north)*A),et=Math.min(t.length,Math.max(1,G)),pt=[];for(let b=0;b<et;b++){let rt=Math.floor(b*G/et),V=Math.floor((b+1)*G/et),R=rt*S,q=Math.min(l,V*S),st=b===0?0:Math.round(R*D/l),wt=b===et-1?D:Math.round(q*D/l),gt=Math.max(0,Math.min(Math.floor(R/2),Math.floor((st+.5)/A/C))-1),de=Math.min(E-1,Math.max(Math.ceil(q/2)+1,Math.floor((wt-.5)/A/C)+2)),F=gt*g,I=(de+1)*g,bt=v.slice(F,I),zt=x.slice(F,I),Mt=i.slice(F,I),kt=h.slice(F,I),vt=w.slice(F,I),yt=j.slice(F,I);pt.push(k(t[b],{task:"waterways",curScale:r,W:f,H:l,cols:g,rows:E,cell:C,cj0:gt,ty0:R,ty1:q,mj0:st,mj1:wt,maskW:tt,maskScale:A,edge:bt,silty:zt,clear:Mt,deep:kt,which:vt,nearest:yt},[bt.buffer,zt.buffer,Mt.buffer,kt.buffer,vt.buffer,yt.buffer]))}let fe=await Promise.all(pt),xt=new Uint8Array(tt*D*4),mt=[];for(let b of fe){for(let R of b.tiles)mt.push(R);let rt=new Uint8Array(b.maskBuf),V=tt*4;for(let R=b.mj0;R<b.mj1;R++){let q=(R-b.mj0)*V,st=(D-1-R)*V;xt.set(rt.subarray(q,q+V),st)}}return{tiles:mt,maskData:xt,maskW:tt,maskH:D}}let at={count:t.length,get disposed(){return O},ensureGeo:Z,renderLandscapeWash:ne,renderFens:ie,renderFrost:le,renderWaterwaysAndMask:ce,gradePixels:oe,startTerritoryRows:ae,dispose:re};return K=at,at}var me="shanhe-map-cache-v1",T="maps",we=2,Jt=10,Yt=250,W=null,nt=null,P=null,ut=null,L=null,Q=!1,H=null,X=null;function N(){try{return typeof indexedDB<"u"&&!!indexedDB}catch{return!1}}function Y(e,s){for(let t=0;t<s.length;t++)e^=s.charCodeAt(t),e=Math.imul(e,16777619)>>>0;return e}function $(){let e=2166136261;e=Y(e,"ext:"+m.west+","+m.east+","+m.north+","+m.south+";");for(let n=0;n<lt.length;n++){let a=lt[n];e=Y(e,a.id+":"+a.x+","+a.z+":"+a.type+";")}for(let n=0;n<ct.length;n++){let a=ct[n];e=Y(e,a[0]+">"+a[1]+";")}let s=Object.keys(it).sort();for(let n=0;n<s.length;n++){let a=s[n],o=it[a];e=Y(e,a+":"+o.x+","+o.z+";")}let t=Ct().filter(n=>n.active).map(n=>n.id+"@"+n.version).sort();return t.length&&(e=Y(e,"mods:"+t.join(","))),we+"|"+jt+"|"+St+"|"+e.toString(36)}function Qt(e,s,t=null){let n=null,a=new Promise(o=>{n=setTimeout(()=>o(t),s)});return Promise.race([e,a]).finally(()=>{n!==null&&clearTimeout(n)})}function $t(){if(!N())return Promise.resolve(null);if(W)return W;let e=new Promise(s=>{try{let t=indexedDB.open(me,1);t.onupgradeneeded=()=>{let n=t.result;n.objectStoreNames.contains(T)||n.createObjectStore(T,{keyPath:"key"})},t.onsuccess=()=>{let n=t.result;n.onversionchange=()=>{n.close(),W=null},n.onclose=()=>{W=null},s(n)},t.onerror=()=>{W=null,s(null)},t.onblocked=()=>{W=null,s(null)}}catch{W=null,s(null)}});return W=Qt(e,Yt,null).then(s=>(s||(W=null),s)),W}async function te(e){let s=await $t();return s?Qt(new Promise(t=>{try{let a=s.transaction(T,"readonly").objectStore(T).get(e);a.onsuccess=()=>t(a.result||null),a.onerror=()=>t(null)}catch{t(null)}}),Yt,null):null}async function ge(e){return new Promise(s=>{try{let t=e.transaction(T,"readwrite"),n=t.objectStore(T),a=[],o=n.openCursor();o.onsuccess=()=>{let c=o.result;if(c)a.push({key:c.key,accessedAt:c.value?.accessedAt||0}),c.continue();else if(a.length>Jt){a.sort((z,M)=>z.accessedAt-M.accessedAt);for(let z=0;z<a.length-Jt;z++)n.delete(a[z].key)}},t.oncomplete=()=>s(),t.onerror=()=>s(),t.onabort=()=>s()}catch{s()}})}async function ee(e,s){let t=await $t();if(!t)return!1;let n=await new Promise(a=>{try{let o=t.transaction(T,"readwrite");o.objectStore(T).put({key:e,accessedAt:Date.now(),...s}),o.oncomplete=()=>a(!0),o.onerror=()=>a(!1),o.onabort=()=>a(!1)}catch{a(!1)}});return n&&await ge(t),n}async function be(e,s,t){if(!e||typeof Image>"u"||typeof URL>"u"||typeof URL.createObjectURL!="function")return null;let n=URL.createObjectURL(e);try{let a=new Image;return a.decoding="async",a.src=n,typeof a.decode=="function"?await a.decode():await new Promise((o,c)=>{a.onload=()=>o(),a.onerror=()=>c(new Error("decode failed"))}),!a.naturalWidth||!a.naturalHeight||s&&t&&(a.naturalWidth!==s||a.naturalHeight!==t)?null:a}catch{return null}finally{URL.revokeObjectURL(n)}}function ze(e){return!e||typeof e.toBlob!="function"?Promise.resolve(null):new Promise(s=>{try{e.toBlob(t=>s(t&&t.size>0?t:null),"image/webp",.96)}catch{s(null)}})}function Me(){if(!N())return Promise.resolve(!1);let e="geo:"+$();if(nt===e&&Zt()&&J())return Promise.resolve(!0);if(P&&P.key===e)return P.promise;let s=(async()=>{let t=await te(e);if(!t)return!1;let n=t.nav?_t(t.nav):!1,a=t.territory?Kt(t.territory):!1;return n&&a?(nt=e,!0):!1})().catch(()=>!1).finally(()=>{P&&P.key===e&&(P=null)});return P={key:e,promise:s},s}async function ke(){if(!N())return!1;let e="geo:"+$();if(nt===e)return!0;let s=Vt(),t=It();if(!s||!t||!t.pixelCells)return!1;let n=await ee(e,{nav:s,territory:t});return n&&(nt=e),n}function se(e=dt()){if(!N()||typeof document>"u")return Promise.resolve(null);let s="tex:"+e+":"+$();if(L&&L.key===s)return L.promise;let t=(async()=>{let n=await te(s);if(!n||!n.imageBlob||!(n.maskData instanceof Uint8Array)||!n.maskW||!n.maskH)return null;let a=await be(n.imageBlob,n.width,n.height);return a?{key:s,imageSource:a,waterMaskData:n.maskData,maskW:n.maskW,maskH:n.maskH}:null})().catch(()=>null);return L={key:s,promise:t},t}async function Ue(e=dt()){if(!N()||typeof document>"u")return null;let s="tex:"+e+":"+$(),n=await(L&&L.key===s?L.promise:se(e));return L&&L.key===s&&(L=null),!n||n.key!==s?null:(ut=s,n)}async function ve(e,s,t){if(!N()||!s||typeof s.toBlob!="function")return!1;let n="tex:"+e+":"+$();if(ut===n)return!0;let a=t?.image,o=a?.data instanceof Uint8Array?a.data:null,c=a?.width||0,z=a?.height||0;if(!o||!c||!z)return!1;let M=await ze(s);if(!M)return!1;let y=await ee(n,{imageBlob:M,width:s.width,height:s.height,maskData:o,maskW:c,maskH:z,scale:e});return y&&(ut=n),y}function De(e){if(!N())return;let s=async()=>{await ke(),e&&!e.fromCache&&e.illustration?.image&&await ve(e.curScale,e.illustration.image,e.waterMask)};typeof requestIdleCallback=="function"?requestIdleCallback(()=>{s().catch(()=>{})},{timeout:1800}):setTimeout(()=>{s().catch(()=>{})},700)}function ot(){if(H=null,X=null,Q||_()||typeof document<"u"&&document.hidden)return;let e=performance.now()+9;for(;!_()&&performance.now()<e;)Ft();!Q&&!_()&&(typeof requestIdleCallback=="function"?X=requestIdleCallback(ot,{timeout:250}):H=setTimeout(ot,40))}function qe(){Q=!0,H!==null&&(clearTimeout(H),H=null),X!==null&&typeof cancelIdleCallback=="function"&&(cancelIdleCallback(X),X=null)}function Fe(){typeof window>"u"||typeof document>"u"||(Q=!1,se().catch(()=>{}),Me().then(e=>{!e&&!Q&&!_()&&(typeof requestIdleCallback=="function"?X=requestIdleCallback(ot,{timeout:400}):H=setTimeout(ot,120))}).catch(()=>{}))}export{dt as a,Re as b,Me as c,ke as d,se as e,Ue as f,ve as g,De as h,qe as i,Fe as j};
