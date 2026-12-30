# Hardware Cheatsheet — CPU · RAM · NVMe · GPU · TPU · Platform (Detailed Edition)

**Author:** [Abdul Wahab Junaid](https://github.com/aw-junaid) (`aw-junaid`) · Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer

🌐 [awjunaid.com](https://awjunaid.com) · 💼 [LinkedIn](https://www.linkedin.com/in/aw-junaid) · 🐙 [GitHub](https://github.com/aw-junaid) · 📫 <awjunaid@proton.me>

© 2026 Abdul Wahab Junaid. All rights reserved.

> **How to read this file.** Every figure is a ` ```d3 ` block that draws into `container` (no imports, no external files). They render in viewers that support this convention; github.com shows them as plain code. Charts that show numbers (bandwidth, latency, Amdahl, roofline, memory sizing, power …) **compute their values inside the block** from the formulas given in the text. Math uses `$...$` / `$$...$$` LaTeX.
>
> ⚠️ **About the numbers.** Hardware changes fast. Architecture and formulas here are stable; specific products, clock speeds and "typical" figures are **approximate orders of magnitude** and vary by model — always check the vendor datasheet. Figures marked *illustrative* are teaching models, not measurements. The TPU generation table was cross-checked against public Google Cloud material at the time of writing.
>
> Legend used in headings: 🟢 concept · 🔵 formula/table · 🔴 key mechanism · 💡 tip · 🧮 worked example · ⚠️ pitfall

---

## Table of contents

1. [Computer Architecture Basics](#1-computer-architecture-basics) — block diagram, memory hierarchy, units, PCIe
2. [CPU](#2-cpu) — die, core, pipeline, Amdahl, caches, SIMD, power
3. [RAM](#3-ram) — DRAM organisation, timings, DDR/GDDR/HBM bandwidth, virtual memory, ECC
4. [Storage and NVMe](#4-storage-and-nvme) — NAND, garbage collection, NVMe queues, SSD performance, RAID
5. [GPU](#5-gpu) — SMs, threads, memory, number formats, roofline, LLM memory sizing
6. [TPU and AI Accelerators](#6-tpu-and-ai-accelerators) — systolic arrays, TPU generations, pods, NPUs
7. [Power, Cooling and Platform](#7-power-cooling-and-platform) — PSU sizing, thermals, form factors, security
8. [Tools, Troubleshooting and Reference](#8-tools-troubleshooting-and-reference)

---

# 1. Computer Architecture Basics

## 1.1 🟢 How the parts connect

A computer is a **CPU** (executes instructions) surrounded by **memory** (holds data and code), **storage** (keeps data when powered off) and **I/O devices** (GPU, network, USB …). Since the late 2000s the memory controller and the main PCIe lanes sit **inside the CPU package**; a **chipset** adds extra I/O.

```d3
var W = 1000, H = 560;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function R(x, y, w, h, fill, rx) { svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", rx || 8).attr("fill", fill).attr("stroke", "#444").attr("stroke-width", 1.5); }
function T(x, y, s, a, sz, f, b) { svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", a || "middle").attr("font-size", sz || 12).attr("fill", f || "#222").attr("font-weight", b ? "bold" : null).text(s); }
function L(x1, y1, x2, y2, c, w) { svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", c).attr("stroke-width", w || 3.5); }
T(W / 2, 24, "Where the parts live in a modern PC", "middle", 15, "#111", true);
R(20, 170, 170, 110, "#d7efd0");
T(105, 198, "RAM", "middle", 15, "#111", true); T(105, 218, "DDR5 DIMMs", "middle", 12); T(105, 236, "16 – 128 GB", "middle", 11, "#555"); T(105, 254, "latency ≈ 60 – 100 ns", "middle", 11, "#555");
R(300, 110, 280, 240, "#cfe3f7");
T(440, 134, "CPU package", "middle", 15, "#111", true);
R(315, 150, 120, 70, "#fff"); T(375, 176, "Cores", "middle", 13, "#111", true); T(375, 194, "L1 + L2 per core", "middle", 11, "#555");
R(445, 150, 120, 70, "#fff"); T(505, 176, "L3 cache", "middle", 13, "#111", true); T(505, 194, "shared 16–128 MiB", "middle", 10, "#555");
R(315, 235, 120, 55, "#fff"); T(375, 258, "Memory controller", "middle", 11, "#111", true); T(375, 275, "2 channels", "middle", 11, "#555");
R(445, 235, 120, 55, "#fff"); T(505, 258, "PCIe root complex", "middle", 11, "#111", true); T(505, 275, "lanes for GPU / SSD", "middle", 10, "#555");
T(440, 322, "ring / mesh fabric connects the blocks", "middle", 11, "#335");
L(190, 225, 300, 225, "#2e7d4f", 4);
T(245, 212, "DDR5 ×2", "middle", 11, "#2e7d4f", true); T(245, 246, "≈ 90 GB/s", "middle", 11, "#2e7d4f", true);
R(800, 30, 180, 120, "#f3d0e4");
T(890, 60, "GPU", "middle", 15, "#111", true); T(890, 80, "VRAM: GDDR / HBM", "middle", 12); T(890, 98, "0.5 – 3+ TB/s", "middle", 11, "#555"); T(890, 116, "own memory, own power", "middle", 11, "#555");
L(580, 160, 800, 90, "#7a3a99", 4);
T(662, 98, "PCIe 5.0 x16", "middle", 11, "#7a3a99", true); T(662, 111, "≈ 63 GB/s", "middle", 10, "#7a3a99", true);
R(800, 190, 180, 80, "#fde0c8");
T(890, 222, "NVMe SSD (M.2)", "middle", 14, "#111", true); T(890, 242, "NAND flash + controller", "middle", 11, "#555");
L(580, 235, 800, 235, "#c05621", 4);
T(690, 222, "PCIe 5.0 x4", "middle", 11, "#c05621", true); T(690, 256, "≈ 15.8 GB/s", "middle", 11, "#c05621", true);
R(350, 385, 180, 50, "#ffe08a");
T(440, 407, "Chipset (PCH)", "middle", 14, "#111", true); T(440, 424, "extra I/O lanes", "middle", 11, "#555");
L(440, 350, 440, 385, "#555", 3);
T(452, 372, "uplink ≈ PCIe x4 – x8", "start", 11, "#555");
[[40, "SATA SSD / HDD", "6 Gb/s"], [220, "USB · Thunderbolt", "5 – 80 Gb/s"], [500, "NIC · Wi-Fi · audio", "1 – 10 GbE"], [680, "extra M.2 / PCIe", "x1 – x4"]].forEach(function (d) {
  R(d[0], 470, 160, 50, "#f6f8fb");
  T(d[0] + 80, 492, d[1], "middle", 12, "#111", true); T(d[0] + 80, 509, d[2], "middle", 11, "#555");
  L(440, 435, d[0] + 80, 470, "#999", 2);
});
T(W / 2, 546, "Bandwidth figures are theoretical peaks per direction for a recent desktop platform.", "middle", 11, "#666");
```

| Component | Role | Key numbers to know |
|:--|:--|:--|
| **CPU** | General-purpose compute, runs the OS | cores, clock (GHz), IPC, cache, TDP |
| **RAM** | Working memory (volatile) | capacity, MT/s, CAS latency, channels |
| **Storage** | Persistent data | capacity, sequential MB/s, random IOPS, endurance |
| **GPU** | Massively parallel compute and graphics | cores/SMs, TFLOPS, VRAM size and bandwidth |
| **Chipset** | Extra USB / SATA / PCIe lanes | uplink bandwidth |
| **PSU** | Converts mains to 12 V / 5 V / 3.3 V | wattage, efficiency |

## 1.2 🔴 The memory hierarchy

Fast memory is small and expensive; big memory is slow and cheap. Computers hide this with a **hierarchy**: keep what you use most in the fastest level (**locality of reference**).

```d3
var W = 1000, H = 430;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var data = [
  ["Register", 0.25, "≈ 100s of bytes", "#2e9e5b"], ["L1 cache", 1, "32–64 KiB / core", "#4aa35a"], ["L2 cache", 4, "0.5–3 MiB / core", "#7aa04e"],
  ["L3 cache", 20, "16–128 MiB shared", "#a29a42"], ["DRAM (RAM)", 80, "16–256 GB", "#c78a3a"], ["NVMe SSD read", 80000, "0.5–8 TB", "#d9703a"],
  ["SATA SSD read", 150000, "0.5–4 TB", "#d9583a"], ["Datacenter network RTT", 500000, "—", "#c9483f"], ["HDD seek + read", 8000000, "1–24 TB", "#b03030"]
];
function fmt(ns) { return ns < 1000 ? (ns < 1 ? ns.toFixed(2) : ns.toFixed(0)) + " ns" : ns < 1e6 ? (ns / 1000).toFixed(0) + " µs" : (ns / 1e6).toFixed(0) + " ms"; }
function human(s) { return s < 60 ? s.toFixed(s < 1 ? 2 : 0) + " s" : s < 3600 ? (s / 60).toFixed(1) + " min" : s < 86400 ? (s / 3600).toFixed(1) + " h" : (s / 86400).toFixed(0) + " days"; }
var sx = d3.scaleLog().domain([0.1, 2e7]).range([0, 440]), x0 = 190, y0 = 70, rh = 36;
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Typical access latency (log scale) — each step is roughly 10× slower");
svg.append("text").attr("x", x0).attr("y", 54).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#555").text("latency");
svg.append("text").attr("x", 760).attr("y", 54).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#555").text("if 1 ns were 1 second");
svg.append("text").attr("x", 880).attr("y", 54).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#555").text("typical capacity");
[1, 100, 1e4, 1e6].forEach(function (v) {
  svg.append("line").attr("x1", x0 + sx(v)).attr("x2", x0 + sx(v)).attr("y1", y0 - 8).attr("y2", y0 + data.length * rh).attr("stroke", "#eee");
  svg.append("text").attr("x", x0 + sx(v)).attr("y", y0 + data.length * rh + 14).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#777").text(fmt(v));
});
data.forEach(function (d, i) {
  var y = y0 + i * rh;
  svg.append("text").attr("x", x0 - 10).attr("y", y + 20).attr("text-anchor", "end").attr("font-size", 13).text(d[0]);
  svg.append("rect").attr("x", x0).attr("y", y + 4).attr("width", sx(d[1])).attr("height", 24).attr("rx", 3).attr("fill", d[3]);
  svg.append("text").attr("x", x0 + sx(d[1]) + 6).attr("y", y + 21).attr("font-size", 12).attr("font-weight", "bold").text(fmt(d[1]));
  svg.append("text").attr("x", 760).attr("y", y + 21).attr("font-size", 12).attr("fill", "#444").text(human(d[1]));
  svg.append("text").attr("x", 880).attr("y", y + 21).attr("font-size", 11).attr("fill", "#444").text(d[2]);
});
svg.append("text").attr("x", 20).attr("y", H - 10).attr("font-size", 11).attr("fill", "#666").text("Orders of magnitude for current desktop / server hardware; exact values differ per product. A DRAM access ≈ 1 minute and a hard-disk read ≈ 3 months on the 1 ns = 1 s scale.");
```

**Why caches work.** *Temporal locality* — data used recently is likely used again; *spatial locality* — data near recently used data is likely needed next (so memory is fetched in **64-byte cache lines**). A loop over an array is fast; chasing pointers all over memory is slow.

## 1.3 🔵 Units and bandwidth arithmetic

| Prefix | Decimal (SI) | Binary (IEC) |
|:--|:--|:--|
| kilo / kibi | 1 kB = 1,000 B | 1 KiB = 1,024 B |
| mega / mebi | 1 MB = 10⁶ B | 1 MiB = 2²⁰ B |
| giga / gibi | 1 GB = 10⁹ B | 1 GiB = 2³⁰ B ≈ 1.074 GB |
| tera / tebi | 1 TB = 10¹² B | 1 TiB = 2⁴⁰ B ≈ 1.1 TB |

Storage vendors use **decimal** (a "1 TB" SSD is 10¹² bytes ≈ 931 GiB); RAM and caches use **binary**. **Bits vs bytes:** network and link speeds use bits — $1\ \text{GB/s} = 8\ \text{Gb/s}$.

$$
\text{Bandwidth} = \text{transfers per second} \times \text{bus width (bytes)} \times \text{channels}
$$

🧮 **DDR5-6000, dual channel:** $6000\ \text{MT/s}\times 8\ \text{B}\times 2 = 96\ \text{GB/s}$ peak. **DDR4-3200, dual channel:** $3200\times 8\times 2 = 51.2\ \text{GB/s}$.
**Latency vs. bandwidth:** bandwidth is *how much per second*, latency is *how long the first byte takes* — a truck vs. a sports car. Real programs are limited by one or the other.

## 1.4 🔵 PCIe — the backbone for GPUs and SSDs

PCI Express is a point-to-point serial link made of **lanes** (x1, x4, x8, x16). Each lane carries data in both directions; every generation doubles the per-lane rate. Effective bandwidth is the raw rate minus encoding overhead:

$$
\text{GB/s per lane} = \frac{\text{GT/s} \times \text{encoding efficiency}}{8}
\quad(\text{128b/130b for Gen3–5, FLIT mode } \approx 242/256 \text{ for Gen6+})
$$

```d3
var gens = [["3.0", 8, 128 / 130], ["4.0", 16, 128 / 130], ["5.0", 32, 128 / 130], ["6.0", 64, 242 / 256], ["7.0", 128, 242 / 256]];
var W = 900, H = 420, m = { l: 66, r: 20, t: 60, b: 70 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var gw = (W - m.l - m.r) / gens.length;
var sy = d3.scaleLog().domain([1, 400]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("PCIe bandwidth per direction (GB/s, log scale)");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("x4 = a typical NVMe SSD · x16 = a GPU slot");
[1, 2, 5, 10, 20, 50, 100, 200].forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#666").text(v);
});
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
gens.forEach(function (g, i) {
  var lane = g[1] * g[2] / 8, gx = m.l + i * gw + gw / 2;
  [[4, "#4e93cf"], [16, "#d9703a"]].forEach(function (w, k) {
    var v = lane * w[0], x = gx - 44 + k * 48;
    svg.append("rect").attr("x", x).attr("y", sy(v)).attr("width", 40).attr("height", H - m.b - sy(v)).attr("fill", w[1]);
    svg.append("text").attr("x", x + 20).attr("y", sy(v) - 5).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", "bold").text(v < 10 ? v.toFixed(1) : v.toFixed(0));
  });
  svg.append("text").attr("x", gx).attr("y", H - m.b + 20).attr("text-anchor", "middle").attr("font-size", 14).attr("font-weight", "bold").text("PCIe " + g[0]);
  svg.append("text").attr("x", gx).attr("y", H - m.b + 38).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(g[1] + " GT/s · x1 ≈ " + lane.toFixed(2) + " GB/s");
});
svg.append("rect").attr("x", W - 160).attr("y", 60).attr("width", 12).attr("height", 12).attr("fill", "#4e93cf");
svg.append("text").attr("x", W - 142).attr("y", 71).attr("font-size", 12).text("x4 link");
svg.append("rect").attr("x", W - 160).attr("y", 80).attr("width", 12).attr("height", 12).attr("fill", "#d9703a");
svg.append("text").attr("x", W - 142).attr("y", 91).attr("font-size", 12).text("x16 link");
svg.append("text").attr("x", W / 2).attr("y", H - 8).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#777").text("Real throughput is a few % lower (protocol overhead). Gen6 adds PAM4 signalling; the Gen7 specification (128 GT/s) was published in 2025.");
```

💡 Links are **backward and forward compatible** — a Gen4 SSD works in a Gen5 slot at Gen4 speed. A GPU in an x8 slot loses little performance for most games; an SSD in a slot that only gives it x2 is limited to half.

---

# 2. CPU

## 2.1 🟢 Inside a CPU: die, cores, caches, controllers

```d3
var W = 900, H = 410;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function R(x, y, w, h, fill, label, sub, fs) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 6).attr("fill", fill).attr("stroke", "#444").attr("stroke-width", 1.3);
  if (label) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (sub ? -2 : 4)).attr("text-anchor", "middle").attr("font-size", fs || 12).attr("font-weight", "bold").text(label);
  if (sub) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 13).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(sub);
}
svg.append("rect").attr("x", 15).attr("y", 36).attr("width", 870).attr("height", 360).attr("rx", 14).attr("fill", "#fafafa").attr("stroke", "#333").attr("stroke-width", 2.5);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Floorplan of a modern desktop CPU (schematic)");
svg.append("text").attr("x", 30).attr("y", 62).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#2b6cb0").text("Performance cores (P): wide, fast, big caches");
d3.range(4).forEach(function (i) { R(30 + i * 100, 70, 92, 82, "#cfe3f7", "P-core", "L1 + 2 MiB L2"); });
svg.append("text").attr("x", 30).attr("y", 176).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#2e7d4f").text("Efficiency cores (E): small, many, power-efficient");
d3.range(8).forEach(function (i) { R(30 + i * 50, 184, 44, 50, "#d7efd0", "E", null, 12); });
svg.append("text").attr("x", 30).attr("y", 252).attr("font-size", 11).attr("fill", "#555").text("2 clusters of 4 E-cores share an L2");
R(30, 264, 400, 46, "#ffe08a", "Shared last-level cache (L3)", "8–128 MiB · connected by ring / mesh · inclusive or victim");
svg.append("path").attr("d", "M24,160 H436 M24,160 V316 M436,160 V316 M24,316 H436").attr("fill", "none").attr("stroke", "#c05621").attr("stroke-width", 2).attr("stroke-dasharray", "6 4").attr("opacity", 0.0);
R(470, 62, 150, 70, "#fde0c8", "Memory controller", "DDR4 / DDR5 · 2 channels");
R(470, 142, 150, 60, "#e2c9ee", "PCIe root complex", "Gen4/5 · GPU x16 + SSD x4");
R(470, 212, 150, 50, "#eeeeee", "Display / media engines", "video encode · decode", 11);
R(640, 62, 130, 110, "#f3d0e4", "Integrated GPU", "execution units");
R(640, 182, 130, 80, "#cfe8cf", "NPU", "AI inference accelerator");
R(790, 62, 80, 200, "#eeeeee", "System agent", "power · clocks · security");
R(30, 328, 840, 46, "#e8eef6", "I/O ring", "PCIe lanes · DMI/chipset uplink · USB4 / Thunderbolt · display outputs · DDR pins", 13);
svg.append("text").attr("x", 470).attr("y", 292).attr("font-size", 11).attr("fill", "#555").text("Chiplet designs split these blocks across several dies in one package");
svg.append("text").attr("x", 470).attr("y", 308).attr("font-size", 11).attr("fill", "#555").text("(compute dies + an I/O die), improving yield and letting vendors mix process nodes.");
```

| Term | Meaning |
|:--|:--|
| **Core** | An independent processor: decodes and executes one instruction stream |
| **Thread (SMT / Hyper-Threading)** | Two hardware threads share one core's execution units, hiding stalls — typically +15–30 % throughput, not 2× |
| **Hybrid design** | P-cores (speed) + E-cores (efficiency); the OS scheduler decides where threads run (Intel hybrid, ARM big.LITTLE / Apple) |
| **Cache** | SRAM next to the cores: L1 (split instruction/data, ~32–64 KiB), L2 (~0.5–3 MiB per core), L3 (shared, tens of MiB) |
| **Memory controller** | Talks to DRAM; channel count and DIMM speed set memory bandwidth |
| **TDP / PL1 / PL2 / PPT** | Cooling target / sustained power limit / short-burst limit / total socket power — marketing "TDP" is not the max draw |
| **Chiplets** | Several small dies in one package instead of one large die |
| **ISA** | Instruction set architecture — x86-64, ARM (AArch64), RISC-V. The ISA is the software interface; the *microarchitecture* is how it is built |

## 2.2 🔴 One core: front end, out-of-order engine, execution

A modern core is not a simple "fetch–execute" loop. It **predicts** branches, fetches ahead, decodes into micro-ops, and runs them **out of order** in parallel units, then retires them **in order** so the program looks sequential.

```d3
var W = 980, H = 400;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) { svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c); mk[id] = 1; }
  return "url(#" + id + ")";
}
function col(x, title, c, items) {
  svg.append("rect").attr("x", x).attr("y", 40).attr("width", 210).attr("height", 330).attr("rx", 10).attr("fill", c).attr("opacity", 0.35).attr("stroke", "#888");
  svg.append("text").attr("x", x + 105).attr("y", 62).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(title);
  items.forEach(function (it, i) {
    var y = 78 + i * 70;
    svg.append("rect").attr("x", x + 12).attr("y", y).attr("width", 186).attr("height", 58).attr("rx", 8).attr("fill", "#fff").attr("stroke", "#444").attr("stroke-width", 1.4);
    svg.append("text").attr("x", x + 105).attr("y", y + 24).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text(it[0]);
    svg.append("text").attr("x", x + 105).attr("y", y + 42).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(it[1]);
  });
}
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Block diagram of one out-of-order CPU core (schematic)");
col(14, "1 · Front end", "#cfe3f7", [["Branch predictor", "guesses the next address"], ["L1 instruction cache", "32 – 64 KiB"], ["Fetch + decode", "4 – 8 instructions / cycle"], ["µop cache", "pre-decoded micro-ops"]]);
col(262, "2 · Out-of-order engine", "#ffe08a", [["Rename / allocate", "removes false dependencies"], ["Reorder buffer (ROB)", "hundreds of in-flight µops"], ["Schedulers", "issue when operands are ready"], ["Retire in order", "commit results architecturally"]]);
col(510, "3 · Execution units", "#d7efd0", [["Integer ALUs ×4+", "add, logic, shifts, branches"], ["FP / SIMD ×2–3", "AVX2 / AVX-512 / NEON FMA"], ["Load / store units", "address generation ×3"], ["Special units", "divide, crypto (AES), …"]]);
col(758, "4 · Memory side", "#f3d0e4", [["L1 data cache", "32 – 48 KiB · ~4 cycles"], ["L2 cache (per core)", "0.5 – 3 MiB · ~14 cycles"], ["Store buffer / TLB", "address translation"], ["To L3 / DRAM", "~40 cycles / ~250+ cycles"]]);
[[226, 262], [474, 510], [722, 758]].forEach(function (a) {
  svg.append("line").attr("x1", a[0]).attr("y1", 205).attr("x2", a[1]).attr("y2", 205).attr("stroke", "#444").attr("stroke-width", 3).attr("marker-end", marker("#444"));
});
svg.append("text").attr("x", W / 2).attr("y", 392).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text("Cycle counts are typical orders of magnitude at ≈ 4–5 GHz and differ by microarchitecture.");
```

## 2.3 🔴 The instruction pipeline

Executing an instruction takes several steps. A **pipeline** overlaps them like an assembly line, so after the pipe fills, one instruction can finish **every cycle** even though each takes 5+ cycles. Classic 5 stages: **IF** fetch → **ID** decode/read registers → **EX** execute → **MEM** memory access → **WB** write back.

```d3
var stg = { IF: "#cfe3f7", ID: "#d7efd0", EX: "#ffe08a", MEM: "#fde0c8", WB: "#f3d0e4", stall: "#f6c1c1" };
var ins = [
  ["I1  ADD r1, r2, r3", [["IF", 1], ["ID", 2], ["EX", 3], ["MEM", 4], ["WB", 5]]],
  ["I2  LW  r4, 0(r1)   (load)", [["IF", 2], ["ID", 3], ["EX", 4], ["MEM", 5], ["WB", 6]]],
  ["I3  ADD r5, r4, r6  (uses r4)", [["IF", 3], ["ID", 4], ["ID·", 5], ["EX", 6], ["MEM", 7], ["WB", 8]]],
  ["I4  SUB r7, r5, r8", [["IF", 4], ["IF·", 5], ["ID", 6], ["EX", 7], ["MEM", 8], ["WB", 9]]],
  ["I5  OR  r9, r7, r1", [["IF", 6], ["ID", 7], ["EX", 8], ["MEM", 9], ["WB", 10]]]
];
var W = 900, H = 330, x0 = 250, cw = 62, rh = 40, y0 = 70;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var total = d3.max(ins, function (r) { return d3.max(r[1], function (s) { return s[1]; }); });
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("5-stage pipeline with a load-use stall");
d3.range(1, total + 1).forEach(function (c) { svg.append("text").attr("x", x0 + (c - 1) * cw + cw / 2).attr("y", y0 - 12).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text("cycle " + c); });
ins.forEach(function (r, i) {
  var y = y0 + i * rh;
  svg.append("text").attr("x", x0 - 10).attr("y", y + 24).attr("text-anchor", "end").attr("font-family", "monospace").attr("font-size", 12).text(r[0]);
  r[1].forEach(function (s) {
    var stall = s[0].indexOf("·") >= 0, name = s[0].replace("·", "");
    svg.append("rect").attr("x", x0 + (s[1] - 1) * cw).attr("y", y + 4).attr("width", cw - 3).attr("height", rh - 8).attr("rx", 4).attr("fill", stall ? stg.stall : stg[name]).attr("stroke", stall ? "#c0392b" : "#555").attr("stroke-dasharray", stall ? "4 3" : null);
    svg.append("text").attr("x", x0 + (s[1] - 1) * cw + (cw - 3) / 2).attr("y", y + 25).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").attr("fill", stall ? "#c0392b" : "#111").text(stall ? "stall" : name);
  });
});
svg.append("text").attr("x", 20).attr("y", y0 + 5 * rh + 28).attr("font-size", 12).attr("fill", "#444").text("5 instructions finish in " + total + " cycles (9 without the stall). The load result is only available after MEM, so I3 must wait one cycle (a \"bubble\").");
svg.append("text").attr("x", 20).attr("y", y0 + 5 * rh + 48).attr("font-size", 12).attr("fill", "#444").text("Steady state: 1 instruction / cycle per pipeline (CPI = 1); superscalar cores issue several per cycle (IPC > 1).");
```

| Hazard | Cause | Remedy |
|:--|:--|:--|
| **Data** | An instruction needs a result that is not ready | **Forwarding** (bypass), out-of-order execution, stalls |
| **Control (branches)** | Next instruction depends on a branch outcome | **Branch prediction** (95–99 % accurate); a miss flushes the pipeline (~15–20 cycles lost) |
| **Structural** | Two instructions need the same unit | More units, scheduling |

Modern CPUs also use **speculative execution** (run ahead before knowing if the path is right). It boosts speed but was the root of the Spectre/Meltdown class of side-channel vulnerabilities — mitigations (microcode, kernel changes) cost some performance (see §7.5).

## 2.4 🔵 The CPU performance equation

$$
\text{CPU time} = \text{Instruction count} \times \text{CPI} \times \text{Clock period}
= \frac{\text{IC}\times\text{CPI}}{f}
$$

🧮 A program of 2×10⁹ instructions with CPI = 1.2 at 4 GHz: $\dfrac{2\times10^9\times1.2}{4\times10^9} = 0.6$ s. Higher clock helps only if CPI and instruction count don't get worse — performance ≈ **IPC × frequency**, which is why a newer 4 GHz core can beat an older 5 GHz one.

**Peak floating-point throughput** (what "TFLOPS" means):

$$
\text{FLOPS} = \text{cores}\times f \times \frac{\text{FLOPs}}{\text{cycle per core}},
\qquad
\frac{\text{FLOPs}}{\text{cycle}} = \text{FMA units}\times\text{SIMD lanes}\times 2
$$

🧮 8 cores × 4.5 GHz × (2 FMA units × 8 FP32 lanes (256-bit AVX2) × 2) = $8\times4.5\times10^9\times32 = 1.15$ TFLOPS FP32. (An FMA — fused multiply-add — counts as 2 FLOPs.)

## 2.5 🔴 Amdahl's law — why more cores stop helping

If a fraction $p$ of the work can be parallelised across $N$ processors, the speedup is limited by the serial part:

$$
S(N) = \frac{1}{(1-p) + \dfrac{p}{N}}, \qquad S(\infty)=\frac{1}{1-p}
$$

```d3
var ps = [0.5, 0.75, 0.9, 0.95, 0.99], cols = ["#8e44ad", "#2b6cb0", "#2e7d4f", "#c05621", "#c0392b"];
var W = 860, H = 440, m = { l: 62, r: 150, t: 56, b: 52 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLog().base(2).domain([1, 1024]).range([m.l, W - m.r]);
var sy = d3.scaleLog().domain([1, 1000]).range([H - m.b, m.t]).clamp(true);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Amdahl's law: speedup vs. number of processors");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("p = fraction of the program that can run in parallel");
[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#666").text(v);
});
[1, 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024].forEach(function (n) { svg.append("text").attr("x", sx(n)).attr("y", H - m.b + 16).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text(n); });
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
svg.append("line").attr("x1", m.l).attr("x2", m.l).attr("y1", m.t).attr("y2", H - m.b).attr("stroke", "#333");
svg.append("text").attr("x", (m.l + W - m.r) / 2).attr("y", H - 12).attr("text-anchor", "middle").attr("font-size", 12).text("processors / cores N (log scale)");
svg.append("text").attr("transform", "translate(16," + (H / 2) + ") rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("speedup S(N) (log scale)");
var Ns = d3.range(0, 10.01, 0.125).map(function (k) { return Math.pow(2, k); });
svg.append("path").datum(Ns).attr("d", d3.line().x(function (n) { return sx(n); }).y(function (n) { return sy(n); })).attr("fill", "none").attr("stroke", "#999").attr("stroke-dasharray", "6 4").attr("stroke-width", 2);
svg.append("text").attr("x", sx(40)).attr("y", sy(40) - 8).attr("font-size", 11).attr("fill", "#777").text("ideal (S = N)");
ps.forEach(function (p, i) {
  function S(n) { return 1 / ((1 - p) + p / n); }
  svg.append("path").datum(Ns).attr("d", d3.line().x(function (n) { return sx(n); }).y(function (n) { return sy(S(n)); })).attr("fill", "none").attr("stroke", cols[i]).attr("stroke-width", 3);
  svg.append("text").attr("x", W - m.r + 8).attr("y", sy(S(1024)) + 4).attr("font-size", 12).attr("font-weight", "bold").attr("fill", cols[i]).text("p = " + p + "  → " + S(1024).toFixed(1) + "×  (limit " + (1 / (1 - p)).toFixed(0) + "×)");
});
```

🧮 With 95 % parallel code, 1,024 cores give only ≈ 20× speedup — the 5 % serial part dominates. **Gustafson's law** is the optimistic counterpart: if you *grow the problem* with the machine, the parallel part scales and larger systems stay useful. Practical consequences: optimise the serial bottleneck first; communication and synchronisation add extra "serial" cost.

## 2.6 🔴 CPU caches in detail

A cache stores copies of memory in **lines** (64 B). The address is split into three fields to find a line:

```d3
var size = 32 * 1024, ways = 8, line = 64, addrBits = 48;
var sets = size / (ways * line), offB = Math.log2(line), idxB = Math.log2(sets), tagB = addrBits - idxB - offB;
var W = 860, H = 360, x0 = 60, bw = 14;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Cache lookup: " + (size / 1024) + " KiB, " + ways + "-way set-associative, " + line + " B lines");
var segs = [["Tag", tagB, "#cfe3f7", "compared with all " + ways + " ways"], ["Index", idxB, "#ffe08a", "selects 1 of " + sets + " sets"], ["Offset", offB, "#d7efd0", "byte within the " + line + " B line"]];
var x = x0;
svg.append("text").attr("x", x0).attr("y", 52).attr("font-size", 11).attr("fill", "#666").text("bit " + (addrBits - 1));
svg.append("text").attr("x", x0 + addrBits * bw).attr("y", 52).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#666").text("bit 0");
segs.forEach(function (s) {
  var w = s[1] * bw;
  svg.append("rect").attr("x", x).attr("y", 60).attr("width", w).attr("height", 46).attr("fill", s[2]).attr("stroke", "#444").attr("stroke-width", 1.5);
  svg.append("text").attr("x", x + w / 2).attr("y", 80).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").text(s[0] + " (" + s[1] + " bits)");
  svg.append("text").attr("x", x + w / 2).attr("y", 97).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#444").text(s[3]);
  x += w;
});
var ay = 150, cwid = 90;
svg.append("text").attr("x", x0).attr("y", ay - 12).attr("font-size", 12).attr("font-weight", "bold").text("The index picks a set; the tag is compared in every way of that set:");
for (var w = 0; w < ways; w++) svg.append("text").attr("x", x0 + 70 + w * cwid + cwid / 2).attr("y", ay + 8).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text("way " + w);
var rows = [3, 17, 18, 63];
rows.forEach(function (r, ri) {
  var y = ay + 16 + ri * 34, hot = r === 17;
  svg.append("text").attr("x", x0 + 62).attr("y", y + 21).attr("text-anchor", "end").attr("font-size", 11).attr("fill", hot ? "#c05621" : "#555").attr("font-weight", hot ? "bold" : null).text("set " + r);
  for (var w2 = 0; w2 < ways; w2++) {
    var hit = hot && w2 === 5;
    svg.append("rect").attr("x", x0 + 70 + w2 * cwid).attr("y", y).attr("width", cwid - 4).attr("height", 28).attr("fill", hit ? "#9fd9a8" : hot ? "#ffe9b5" : "#f4f6f8").attr("stroke", hit ? "#2e7d4f" : "#999").attr("stroke-width", hit ? 2.5 : 1);
    svg.append("text").attr("x", x0 + 70 + w2 * cwid + (cwid - 4) / 2).attr("y", y + 18).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#444").text(hit ? "tag ✓ HIT" : "tag | 64 B");
  }
  if (ri === 2) svg.append("text").attr("x", W / 2).attr("y", y + 46).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#888").text("⋮  (" + sets + " sets in total)");
});
svg.append("text").attr("x", x0).attr("y", H - 36).attr("font-size", 12).attr("fill", "#444").text("sets = size / (ways × line) = " + size + " / (" + ways + " × " + line + ") = " + sets + "  →  index = log₂(" + sets + ") = " + idxB + " bits, offset = log₂(" + line + ") = " + offB + " bits, tag = " + addrBits + " − " + idxB + " − " + offB + " = " + tagB + " bits");
svg.append("text").attr("x", x0).attr("y", H - 14).attr("font-size", 12).attr("fill", "#444").text("Direct-mapped = 1 way (fast, conflict misses) · fully associative = 1 set (flexible, slow/expensive) · typical L1/L2 = 4–16 ways.");
```

**Average memory access time (AMAT):**

$$
\text{AMAT} = t_{\text{hit}} + \text{miss rate}\times t_{\text{miss penalty}}
$$

🧮 L1 hit 1 ns, miss rate 5 %, penalty 20 ns → AMAT = 1 + 0.05 × 20 = **2 ns**. Cutting the miss rate to 2 % gives 1.4 ns.

**Types of misses (the 3 Cs):** *compulsory* (first touch), *capacity* (working set > cache), *conflict* (too many lines map to one set). Multi-core CPUs also keep caches **coherent** (MESI-style protocols); two cores writing different variables on the **same cache line** cause *false sharing* and big slowdowns — pad hot data to 64 B.

The effect of the hierarchy is visible when you scan a growing array at random:

```d3
var levels = [[32 * 1024, 1, "L1 32 KiB"], [1024 * 1024, 4, "L2 1 MiB"], [32 * 1024 * 1024, 20, "L3 32 MiB"]], dram = 80;
function lat(ws) {
  var prev = 0, sum = 0;
  levels.forEach(function (l) { var cum = Math.min(1, l[0] / ws); sum += (cum - prev) * l[1]; prev = cum; });
  return sum + (1 - prev) * dram;
}
var ks = d3.range(12, 30.01, 0.25), pts = ks.map(function (k) { return [k, lat(Math.pow(2, k))]; });
var W = 860, H = 400, m = { l: 66, r: 24, t: 56, b: 62 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([12, 30]).range([m.l, W - m.r]), sy = d3.scaleLog().domain([0.8, 120]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Average access time vs. working-set size (random access, illustrative model)");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("hit times: L1 1 ns · L2 4 ns · L3 20 ns · DRAM 80 ns; the staircase appears when the data no longer fits a level");
[1, 2, 5, 10, 20, 50, 100].forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#666").text(v + " ns");
});
[[12, "4 KiB"], [15, "32 KiB"], [20, "1 MiB"], [25, "32 MiB"], [30, "1 GiB"]].forEach(function (t) { svg.append("text").attr("x", sx(t[0])).attr("y", H - m.b + 18).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(t[1]); });
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
svg.append("text").attr("x", (m.l + W - m.r) / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("font-size", 12).text("working-set size (log₂ scale)");
levels.forEach(function (l, i) {
  var k = Math.log2(l[0]);
  svg.append("line").attr("x1", sx(k)).attr("x2", sx(k)).attr("y1", m.t).attr("y2", H - m.b).attr("stroke", "#c05621").attr("stroke-dasharray", "5 4");
  svg.append("text").attr("x", sx(k) - 4).attr("y", m.t + 14 + i * 14).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#c05621").attr("font-weight", "bold").text(l[2] + " ends here");
});
svg.append("path").datum(pts).attr("d", d3.line().x(function (p) { return sx(p[0]); }).y(function (p) { return sy(p[1]); })).attr("fill", "none").attr("stroke", "#2b6cb0").attr("stroke-width", 3.5);
svg.append("text").attr("x", sx(29.8)).attr("y", sy(80) - 10).attr("text-anchor", "end").attr("font-size", 12).attr("fill", "#2b6cb0").attr("font-weight", "bold").text("→ approaches DRAM latency (80 ns)");
```

## 2.7 🔵 SIMD, power and frequency

**SIMD** (Single Instruction, Multiple Data) applies one operation to a whole vector: SSE 128-bit, **AVX2 256-bit**, **AVX-512 512-bit** (x86); **NEON 128-bit** and **SVE/SVE2** (ARM). A 256-bit register holds 8 × FP32 or 4 × FP64 numbers. Compilers auto-vectorise simple loops; libraries (BLAS, FFTW, OpenCV) use hand-tuned kernels.

**Dynamic power** of CMOS logic:

$$
P_{\text{dyn}} \approx \alpha\, C\, V^2 f
$$

($\alpha$ activity factor, $C$ switched capacitance, $V$ voltage, $f$ frequency.) Higher frequency needs higher voltage, so power grows roughly with $f^3$. 🧮 Lowering frequency **and** voltage by 20 % gives $0.8^3 = 0.51$ — about **half the power for 80 % of the speed**, the reason E-cores and laptop CPUs are efficient. This is also why clock speeds stalled around 5 GHz and designers added **cores** instead (the "power wall").

| Topic | Notes |
|:--|:--|
| **Boost / turbo** | Single-core clocks rise while thermal/power/current headroom lasts; all-core clocks are lower |
| **Undervolting / PBO / overclocking** | Trade stability and heat for speed; always stress-test |
| **NUMA** | Multi-socket / chiplet servers: memory attached to another node is slower — pin processes (`numactl`) and allocate locally |
| **Virtualization** | VT-x / AMD-V (CPU), VT-d / AMD-Vi (IOMMU for device passthrough), EPT / NPT (nested paging) |
| **Security features** | Microcode updates, NX bit, SMEP/SMAP, CET, memory encryption (SME/TME), SGX / SEV / TDX confidential computing |

## 2.8 💡 Choosing a CPU

| Workload | What matters most |
|:--|:--|
| Gaming, interactive, most apps | **Single-thread speed** (IPC × GHz), large L3 cache |
| Compiling, rendering, video encode, simulation | **Core count** and all-core clocks, memory bandwidth |
| Servers, databases, VMs | Cores, **memory channels / capacity**, PCIe lanes, ECC support, NUMA layout |
| Laptops | Efficiency (perf/W), E-cores, idle power |
| Edge / embedded | Power, ISA (ARM / RISC-V), I/O |

Compare with *your* benchmarks, not just "cores × GHz". Beware synthetic scores that ignore sustained thermals.

---

# 3. RAM

## 3.1 🟢 DRAM vs. SRAM, and how DRAM is organised

- **SRAM** (caches): 6 transistors per bit, holds data while powered, very fast, large and costly.
- **DRAM** (main memory): **1 transistor + 1 capacitor** per bit; the charge leaks, so every row must be **refreshed** (within ~64 ms; refresh command every ≈ 7.8 µs on DDR4, 3.9 µs on DDR5). Dense and cheap.

DRAM is a hierarchy of independent parts. Reading a bit means: **open a row** (copy it into the *row buffer*), **pick a column**, **close (precharge)**.

```d3
var W = 1000, H = 400;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) { svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c); mk[id] = 1; }
  return "url(#" + id + ")";
}
var chain = [["Channel", "64-bit (DDR4)", "2 × 32-bit (DDR5)", "#cfe3f7"], ["DIMM", "1 – 2 per", "channel", "#d7efd0"], ["Rank", "chips that together", "drive 64 bits", "#fde0c8"], ["Chip (die)", "x4 / x8 / x16", "data pins", "#f3d0e4"], ["Bank group", "DDR4: 4", "DDR5: up to 8", "#ffe08a"], ["Bank", "4 per group", "own row buffer", "#e2c9ee"], ["Row × column", "row ≈ 1–2 KiB", "per chip", "#eeeeee"]];
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("DRAM organisation: from the memory channel down to a bit");
chain.forEach(function (c, i) {
  var x = 18 + i * 140;
  svg.append("rect").attr("x", x).attr("y", 44).attr("width", 124).attr("height", 66).attr("rx", 8).attr("fill", c[3]).attr("stroke", "#444").attr("stroke-width", 1.5);
  svg.append("text").attr("x", x + 62).attr("y", 68).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(c[0]);
  svg.append("text").attr("x", x + 62).attr("y", 86).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#444").text(c[1]);
  svg.append("text").attr("x", x + 62).attr("y", 99).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#444").text(c[2]);
  if (i < 6) svg.append("line").attr("x1", x + 126).attr("y1", 77).attr("x2", x + 138).attr("y2", 77).attr("stroke", "#444").attr("stroke-width", 2).attr("marker-end", marker("#444"));
});
var gx = 80, gy = 150, cs = 22, rows = 9, cols = 14, hot = 4;
svg.append("text").attr("x", gx).attr("y", 142).attr("font-size", 13).attr("font-weight", "bold").text("One bank = a 2-D array of cells");
d3.range(rows).forEach(function (r) {
  d3.range(cols).forEach(function (c) {
    svg.append("rect").attr("x", gx + c * cs).attr("y", gy + r * cs).attr("width", cs - 2).attr("height", cs - 2).attr("fill", r === hot ? "#ffd98a" : "#f4f6f8").attr("stroke", r === hot ? "#c05621" : "#bbb");
  });
});
svg.append("text").attr("x", gx - 8).attr("y", gy + hot * cs + 15).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#c05621").attr("font-weight", "bold").text("ACTIVATE row");
var by = gy + rows * cs + 8;
svg.append("rect").attr("x", gx).attr("y", by).attr("width", cols * cs - 2).attr("height", 26).attr("fill", "#ffd98a").attr("stroke", "#c05621").attr("stroke-width", 2);
svg.append("text").attr("x", gx + (cols * cs) / 2).attr("y", by + 18).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text("row buffer (sense amplifiers) holds the open row");
svg.append("rect").attr("x", gx + 6 * cs).attr("y", by).attr("width", cs - 2).attr("height", 26).attr("fill", "#9fd9a8").attr("stroke", "#2e7d4f").attr("stroke-width", 2.5);
svg.append("line").attr("x1", gx + 6 * cs + 10).attr("y1", by + 26).attr("x2", gx + 6 * cs + 10).attr("y2", by + 52).attr("stroke", "#2e7d4f").attr("stroke-width", 3).attr("marker-end", marker("#2e7d4f"));
svg.append("text").attr("x", gx + 6 * cs + 20).attr("y", by + 48).attr("font-size", 11).attr("fill", "#2e7d4f").attr("font-weight", "bold").text("READ column → data bus");
var tx = 480;
svg.append("text").attr("x", tx).attr("y", 142).attr("font-size", 13).attr("font-weight", "bold").text("Three cases when you read from a bank");
[["Row hit", "the needed row is already open", "READ only → fastest (CL)", "#9fd9a8"], ["Row miss (bank idle)", "no row open", "ACTIVATE + READ → tRCD + CL", "#ffe08a"], ["Row conflict", "a different row is open", "PRECHARGE + ACTIVATE + READ → tRP + tRCD + CL", "#f6c1c1"]].forEach(function (c, i) {
  var y = 156 + i * 64;
  svg.append("rect").attr("x", tx).attr("y", y).attr("width", 500).attr("height", 54).attr("rx", 8).attr("fill", c[3]).attr("stroke", "#444");
  svg.append("text").attr("x", tx + 12).attr("y", y + 20).attr("font-size", 13).attr("font-weight", "bold").text(c[0]);
  svg.append("text").attr("x", tx + 12).attr("y", y + 38).attr("font-size", 11).attr("fill", "#333").text(c[1] + "  —  " + c[2]);
});
svg.append("text").attr("x", tx).attr("y", 362).attr("font-size", 12).attr("fill", "#555").text("Sequential access keeps rows open (hits); random access mostly causes misses/conflicts → memory controllers reorder");
svg.append("text").attr("x", tx).attr("y", 380).attr("font-size", 12).attr("fill", "#555").text("requests and spread them over many banks to keep the bus busy (bank-level parallelism).");
```

## 3.2 🔴 Timings: CAS latency and the real delay in nanoseconds

DDR transfers data on both clock edges, so **MT/s = 2 × clock (MHz)**. Timings are written as cycles, e.g. **CL30-36-36-76** = CAS latency, tRCD, tRP, tRAS. Because a cycle gets shorter as speed rises, compare **nanoseconds**:

$$
t_{\text{ns}} = \text{cycles}\times\frac{2000}{\text{MT/s}}
\qquad\Rightarrow\qquad
\text{DDR5-6000 CL30}: 30\times\tfrac{2000}{6000}=10\ \text{ns},\quad
\text{DDR4-3200 CL16}: 16\times\tfrac{2000}{3200}=10\ \text{ns}
$$

So a "slower-looking" CL30 DDR5 kit has the same first-word latency as a CL16 DDR4 kit but much more bandwidth. The figure shows what each access type costs for DDR5-6000 CL30-36-36 (BL16):

```d3
var mts = 6000, CL = 30, tRCD = 36, tRP = 36, BL = 16;
function ns(c) { return c * 2000 / mts; }
var rows = [["Row hit", [["CL", ns(CL)]]], ["Row miss (idle bank)", [["tRCD", ns(tRCD)], ["CL", ns(CL)]]], ["Row conflict", [["tRP", ns(tRP)], ["tRCD", ns(tRCD)], ["CL", ns(CL)]]]];
var colr = { tRP: "#f3b6b6", tRCD: "#9bc3e6", CL: "#9fd9a8", burst: "#d8c4ee" };
var names = { tRP: "PRECHARGE (tRP)", tRCD: "ACTIVATE→READ (tRCD)", CL: "READ→data (CL)", burst: "burst" };
var burst = BL / 2 * 2000 / mts;
var W = 900, H = 330, x0 = 190, y0 = 78, rh = 62;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, 42]).range([0, 660]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Cost of one DRAM read — DDR5-" + mts + " CL" + CL + "-" + tRCD + "-" + tRP);
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("1 cycle = " + (2000 / mts).toFixed(3) + " ns · burst of " + BL + " transfers takes " + burst.toFixed(2) + " ns");
d3.range(0, 41, 10).forEach(function (v) {
  svg.append("line").attr("x1", x0 + sx(v)).attr("x2", x0 + sx(v)).attr("y1", y0 - 12).attr("y2", y0 + 3 * rh).attr("stroke", "#eee");
  svg.append("text").attr("x", x0 + sx(v)).attr("y", y0 + 3 * rh + 14).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(v + " ns");
});
rows.forEach(function (r, i) {
  var y = y0 + i * rh, t = 0;
  svg.append("text").attr("x", x0 - 12).attr("y", y + 26).attr("text-anchor", "end").attr("font-size", 13).attr("font-weight", "bold").text(r[0]);
  r[1].concat([["burst", burst]]).forEach(function (s) {
    svg.append("rect").attr("x", x0 + sx(t)).attr("y", y + 6).attr("width", sx(s[1])).attr("height", 34).attr("fill", colr[s[0]]).attr("stroke", "#444");
    if (s[0] !== "burst") svg.append("text").attr("x", x0 + sx(t) + sx(s[1]) / 2).attr("y", y + 28).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", "bold").text(s[1].toFixed(0) + " ns");
    t += s[1];
  });
  var first = t - burst;
  svg.append("text").attr("x", x0 + sx(t) + 8).attr("y", y + 28).attr("font-size", 12).attr("fill", "#333").text("first data after " + first.toFixed(0) + " ns");
});
[["tRP", 0], ["tRCD", 1], ["CL", 2], ["burst", 3]].forEach(function (k) {
  svg.append("rect").attr("x", 20 + k[1] * 215).attr("y", H - 34).attr("width", 14).attr("height", 14).attr("fill", colr[k[0]]).attr("stroke", "#444");
  svg.append("text").attr("x", 40 + k[1] * 215).attr("y", H - 22).attr("font-size", 12).text(names[k[0]]);
});
```

## 3.3 🔵 Memory standards: DDR, LPDDR, GDDR, HBM

| Standard | Used in | Key points |
|:--|:--|:--|
| **DDR4** | PCs, servers (older) | 1.2 V, 1600–3200 MT/s (JEDEC), 64-bit channel, burst 8, 288-pin DIMM |
| **DDR5** | PCs, servers (current) | 1.1 V, JEDEC 4800 → 8800 MT/s (higher with XMP/EXPO profiles); **two independent 32-bit sub-channels per DIMM**, burst 16, **PMIC on the DIMM**, on-die ECC (not full ECC) |
| **LPDDR5 / 5X** | Phones, thin laptops, some SoCs | Soldered, low power, wide buses (128–512 bit) for high bandwidth, up to ~8.5 Gbps/pin |
| **GDDR6 / 6X / 7** | Graphics cards | Very high per-pin rates (≈ 14–32+ Gbps; PAM4 in 6X, PAM3 in 7) on 128–512-bit buses |
| **HBM2e / 3 / 3E / 4** | AI GPUs, TPUs, HPC | **3-D stacked** DRAM beside the processor on an interposer; **1024-bit interface per stack** (HBM4: 2048-bit); very high bandwidth per watt, expensive |

$$
\text{GB/s} = \frac{\text{bus width (bits)}\times\text{Gbps per pin}}{8}
$$

```d3
var items = [
  ["DDR4-3200 · 2 channels", 128, 3.2, "#4e93cf"], ["DDR5-5600 · 2 channels", 128, 5.6, "#4e93cf"], ["DDR5-6400 · 2 channels", 128, 6.4, "#4e93cf"],
  ["LPDDR5X-8533 · 128-bit", 128, 8.533, "#2e9e5b"], ["LPDDR5X-8533 · 512-bit (big SoC)", 512, 8.533, "#2e9e5b"],
  ["GDDR6 16 Gbps · 256-bit", 256, 16, "#d9703a"], ["GDDR6X 21 Gbps · 384-bit", 384, 21, "#d9703a"], ["GDDR7 28 Gbps · 256-bit", 256, 28, "#d9703a"], ["GDDR7 32 Gbps · 512-bit", 512, 32, "#d9703a"],
  ["HBM3 6.4 Gbps · 5 stacks", 5 * 1024, 6.4, "#8e44ad"], ["HBM3E 9.6 Gbps · 8 stacks", 8 * 1024, 9.6, "#8e44ad"]
];
var W = 960, H = 440, x0 = 280, y0 = 56, rh = 32;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLog().domain([10, 20000]).range([0, 580]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Peak memory bandwidth (GB/s, log scale) = bus width × per-pin rate ÷ 8");
[10, 100, 1000, 10000].forEach(function (v) {
  svg.append("line").attr("x1", x0 + sx(v)).attr("x2", x0 + sx(v)).attr("y1", y0 - 8).attr("y2", y0 + items.length * rh).attr("stroke", "#eee");
  svg.append("text").attr("x", x0 + sx(v)).attr("y", y0 + items.length * rh + 14).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text(v >= 1000 ? (v / 1000) + " TB/s" : v + " GB/s");
});
items.forEach(function (d, i) {
  var gb = d[1] * d[2] / 8, y = y0 + i * rh;
  svg.append("text").attr("x", x0 - 10).attr("y", y + 20).attr("text-anchor", "end").attr("font-size", 12).text(d[0]);
  svg.append("rect").attr("x", x0).attr("y", y + 4).attr("width", sx(gb)).attr("height", 22).attr("rx", 3).attr("fill", d[3]);
  svg.append("text").attr("x", x0 + sx(gb) + 6).attr("y", y + 20).attr("font-size", 12).attr("font-weight", "bold").text(gb >= 1000 ? (gb / 1000).toFixed(2) + " TB/s" : gb.toFixed(gb < 100 ? 1 : 0) + " GB/s");
});
svg.append("text").attr("x", 20).attr("y", H - 12).attr("font-size", 11).attr("fill", "#666").text("Example configurations, theoretical peaks. HBM stack = 1024 bits wide; 5 or 8 stacks sit beside an accelerator die. Blue = DDR, green = LPDDR, orange = GDDR, purple = HBM.");
```

## 3.4 🔴 Virtual memory: pages and the page table

Programs use **virtual addresses**; the CPU's **MMU** translates them to physical RAM addresses, one **page** (usually 4 KiB) at a time. This gives isolation between processes, memory protection, and the ability to swap. The translation uses a multi-level **page table**; on x86-64 with 48-bit addresses it has 4 levels, each indexed by 9 bits:

```d3
var parts = [["PML4", 9, "#cfe3f7"], ["PDPT", 9, "#d7efd0"], ["PD", 9, "#ffe08a"], ["PT", 9, "#fde0c8"], ["Page offset", 12, "#f3d0e4"]];
var W = 920, H = 360, x0 = 40, bw = 14;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) { svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c); mk[id] = 1; }
  return "url(#" + id + ")";
}
function fmtB(b) { return b >= Math.pow(2, 40) ? (b / Math.pow(2, 40)) + " TiB" : b >= Math.pow(2, 30) ? (b / Math.pow(2, 30)) + " GiB" : b >= Math.pow(2, 20) ? (b / Math.pow(2, 20)) + " MiB" : (b / 1024) + " KiB"; }
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("x86-64 virtual address (48 bits) → 4-level page walk");
var x = x0, centers = [];
parts.forEach(function (p) {
  var w = p[1] * bw;
  svg.append("rect").attr("x", x).attr("y", 46).attr("width", w).attr("height", 40).attr("fill", p[2]).attr("stroke", "#444").attr("stroke-width", 1.5);
  svg.append("text").attr("x", x + w / 2).attr("y", 64).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").text(p[0]);
  svg.append("text").attr("x", x + w / 2).attr("y", 79).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(p[1] + " bits");
  centers.push(x + w / 2); x += w;
});
var tabs = [["CR3", "root pointer", "#eeeeee"], ["PML4 table", "512 × 8 B = 4 KiB", "#cfe3f7"], ["PDPT", "512 entries", "#d7efd0"], ["Page directory", "512 entries", "#ffe08a"], ["Page table", "512 entries", "#fde0c8"]];
tabs.forEach(function (t, i) {
  var bx = 24 + i * 176;
  svg.append("rect").attr("x", bx).attr("y", 150).attr("width", 150).attr("height", 58).attr("rx", 8).attr("fill", t[2]).attr("stroke", "#444").attr("stroke-width", 1.5);
  svg.append("text").attr("x", bx + 75).attr("y", 174).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").text(t[0]);
  svg.append("text").attr("x", bx + 75).attr("y", 192).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(t[1]);
  if (i < 4) svg.append("line").attr("x1", bx + 152).attr("y1", 179).attr("x2", bx + 174).attr("y2", 179).attr("stroke", "#444").attr("stroke-width", 2).attr("marker-end", marker("#444"));
  if (i >= 1) svg.append("line").attr("x1", centers[i - 1]).attr("y1", 86).attr("x2", bx + 75).attr("y2", 150).attr("stroke", "#888").attr("stroke-dasharray", "4 3").attr("marker-end", marker("#888"));
});
svg.append("rect").attr("x", 24 + 5 * 176 - 8).attr("y", 150).attr("width", 60).attr("height", 58).attr("rx", 8).attr("fill", "#9fd9a8").attr("stroke", "#2e7d4f").attr("stroke-width", 2);
svg.append("text").attr("x", 24 + 5 * 176 + 22).attr("y", 176).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", "bold").text("frame");
svg.append("text").attr("x", 24 + 5 * 176 + 22).attr("y", 192).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", "bold").text("+ offset");
svg.append("text").attr("x", W / 2).attr("y", 238).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Each lookup reads one table; the last one holds the physical page-frame number. The 12-bit offset is copied unchanged.");
svg.append("text").attr("x", x0).attr("y", 270).attr("font-size", 13).attr("font-weight", "bold").text("Memory covered by one entry:");
tabs.slice(1).forEach(function (t, i) {
  var cover = Math.pow(2, 12 + 9 * (3 - i));
  svg.append("text").attr("x", x0 + i * 220).attr("y", 292).attr("font-size", 12).text(["PML4", "PDPT", "PD", "PT"][i] + " entry → " + fmtB(cover));
});
svg.append("text").attr("x", x0).attr("y", 322).attr("font-size", 12).attr("fill", "#444").text("48-bit address space = 2⁴⁸ B = " + fmtB(Math.pow(2, 48)) + ". Walks are cached by the TLB (translation lookaside buffer); a TLB miss costs several memory accesses.");
svg.append("text").attr("x", x0).attr("y", 342).attr("font-size", 12).attr("fill", "#444").text("Huge pages (2 MiB / 1 GiB) skip the last level(s): fewer TLB misses for big data. A 5-level scheme (57-bit) exists for very large address spaces.");
```

| Concept | Meaning |
|:--|:--|
| **Page fault** | Access to a page not currently mapped/in RAM → the OS loads it (from disk/swap) or kills the process |
| **Swap / page file** | Disk space used as overflow RAM — thousands of times slower; heavy swapping ("thrashing") freezes a system |
| **Overcommit / OOM killer** | Linux may promise more memory than exists; when RAM really runs out it kills a process |
| **IOMMU** | Same idea for devices: translates and restricts DMA addresses (protects against malicious or buggy devices) |

## 3.5 🔵 ECC, ranks, and choosing RAM

| Topic | Notes |
|:--|:--|
| **ECC** | Extra bits per word let hardware detect and correct memory errors. Standard **SECDED**: 72 bits stored per 64 data bits (8 check bits) — corrects any single-bit error, detects double-bit errors. Needs CPU + board + DIMM support; essential for servers and storage |
| **DDR5 on-die ECC** | Corrects errors *inside* the chip only; it is **not** the same as end-to-end ECC DIMMs |
| **UDIMM / RDIMM / LRDIMM / SODIMM** | Unbuffered (desktops) · Registered (servers, more capacity per channel) · Load-reduced · laptop form factor |
| **Ranks** | More ranks per channel → more bank parallelism but heavier electrical load (fewer MT/s with 4 DIMMs than 2) |
| **Channels** | Populate all channels **symmetrically** (e.g. 2 DIMMs in the right slots) — dual-channel doubles bandwidth vs single |
| **XMP / EXPO** | Vendor overclock profiles in the DIMM's SPD; enable them in BIOS to reach the advertised speed (and test stability) |
| **Rowhammer** | Repeatedly activating DRAM rows can flip bits in adjacent rows; mitigations: target-row refresh, ECC, higher refresh rate, patched firmware |

| Workload | Rule-of-thumb RAM |
|:--|:--|
| Browsing, office | 8 – 16 GB |
| Gaming, general development | 16 – 32 GB |
| Containers, VMs, large IDEs | 32 – 64 GB |
| Video editing, 3-D, data science | 64 – 128 GB |
| Databases, in-memory analytics, big ML datasets | 128 GB – TBs (use ECC, many channels) |

💡 **More RAM never makes a CPU faster** — it just avoids paging. Faster RAM helps memory-bound work (integrated graphics, compression, some games, scientific code). Always check the board's **QVL** list and BIOS version for high-speed kits.

---

# 4. Storage and NVMe

## 4.1 🟢 Storage technologies compared

| Technology | Medium | Interface | Sequential | Random 4 KiB | Latency | Notes |
|:--|:--|:--|:--|:--|:--|:--|
| **HDD** (7200 rpm) | Spinning platters | SATA / SAS | 100–250 MB/s | 100–200 IOPS | 5–12 ms | Cheapest per TB, avg rotational latency $=\tfrac{30000}{\text{rpm}}$ ms = 4.2 ms |
| **SATA SSD** | NAND flash | SATA III (6 Gb/s) | ~550 MB/s | 80–100 k IOPS | ~100 µs | Limited by the SATA bus |
| **NVMe SSD** | NAND flash | PCIe x4 | 3.5 → 14 GB/s | 0.5 – 2 M IOPS | 50–100 µs | Parallel queues; Gen3 / Gen4 / Gen5 |
| **Persistent memory / Optane (discontinued)** | 3D XPoint | DIMM / NVMe | — | — | ~10 µs | Historic; CXL memory is the successor idea |

```d3
var dev = [["HDD 7200 rpm", 200, 150, 8000, "#8a8a8a"], ["SATA SSD", 550, 95000, 100, "#4e93cf"], ["NVMe Gen3 x4", 3500, 500000, 85, "#2e9e5b"], ["NVMe Gen4 x4", 7000, 1000000, 75, "#d9a63a"], ["NVMe Gen5 x4", 12000, 1500000, 65, "#d9583a"]];
var panels = [["Sequential read", "MB/s", 1], ["Random 4 KiB read, queue depth 32", "IOPS", 2], ["Latency, queue depth 1 (lower is better)", "µs", 3]];
var W = 1000, H = 380, pw = 300, top = 70, bot = 290;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Typical consumer-class figures (log scales) — datasheets vary");
panels.forEach(function (p, pi) {
  var x0 = 20 + pi * 330, vals = dev.map(function (d) { return d[p[2]]; });
  var dom = pi === 0 ? [100, 20000] : pi === 1 ? [100, 3e6] : [10, 20000];
  var sy = d3.scaleLog().domain(dom).range([bot, top]);
  svg.append("text").attr("x", x0 + pw / 2).attr("y", 50).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text(p[0]);
  svg.append("line").attr("x1", x0).attr("x2", x0 + pw).attr("y1", bot).attr("y2", bot).attr("stroke", "#333");
  sy.ticks(4).forEach(function (v) { svg.append("line").attr("x1", x0).attr("x2", x0 + pw).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee"); });
  var bw = 40;
  dev.forEach(function (d, i) {
    var v = d[p[2]], x = x0 + 12 + i * 56;
    svg.append("rect").attr("x", x).attr("y", sy(v)).attr("width", bw).attr("height", bot - sy(v)).attr("fill", d[4]);
    svg.append("text").attr("x", x + bw / 2).attr("y", sy(v) - 5).attr("text-anchor", "middle").attr("font-size", 10).attr("font-weight", "bold").text(v >= 1e6 ? (v / 1e6).toFixed(1) + "M" : v >= 1000 ? (v / 1000).toFixed(v < 10000 ? 1 : 0) + "k" : v);
    if (pi === 0) svg.append("text").attr("transform", "translate(" + (x + bw / 2 + 4) + "," + (bot + 10) + ") rotate(50)").attr("font-size", 10).attr("fill", "#444").text(d[0]);
  });
  svg.append("text").attr("x", x0 + pw / 2).attr("y", bot + 72).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(p[1]);
});
svg.append("text").attr("x", W / 2).attr("y", H - 8).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#777").text("Same bar order in all three panels (HDD → SATA → NVMe Gen3 → Gen4 → Gen5). Latency barely improves between generations: it is dominated by NAND read time.");
```

💡 **Bandwidth ≠ responsiveness.** Booting and launching apps depend on **random reads at low queue depth**, where all SSDs feel similar; the big NVMe advantage shows in large sequential copies and highly parallel server workloads.

## 4.2 🔴 NAND flash: bits per cell

Flash stores bits as electrical charge, read by comparing a cell's **threshold voltage** against reference levels. More bits per cell → more levels to distinguish in the same voltage window:

```d3
var types = [["SLC", 1, "≈ 50–100 k P/E", "#2e9e5b"], ["MLC", 2, "≈ 3–10 k", "#7aa04e"], ["TLC", 3, "≈ 1–3 k", "#d9a63a"], ["QLC", 4, "≈ 0.1–1 k", "#d9583a"]];
var W = 900, H = 520, x0 = 150, pw = 700, rowH = 118, sigma = 0.02;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Threshold-voltage distributions: n bits per cell → 2ⁿ states");
var sx = d3.scaleLinear().domain([0, 1]).range([x0, x0 + pw]);
types.forEach(function (t, i) {
  var n = Math.pow(2, t[1]), y0 = 44 + i * rowH, base = y0 + 78, hgt = 62;
  var centers = d3.range(n).map(function (k) { return (k + 0.5) / n; });
  function g(x, c) { return Math.exp(-0.5 * Math.pow((x - c) / sigma, 2)); }
  var xs = d3.range(0, 1.0001, 0.002);
  var ys = function (x) { return d3.sum(centers, function (c) { return g(x, c); }); };
  svg.append("text").attr("x", 20).attr("y", y0 + 36).attr("font-size", 18).attr("font-weight", "bold").attr("fill", t[3]).text(t[0]);
  svg.append("text").attr("x", 20).attr("y", y0 + 54).attr("font-size", 11).attr("fill", "#444").text(t[1] + " bit/cell · " + n + " states");
  svg.append("text").attr("x", 20).attr("y", y0 + 70).attr("font-size", 11).attr("fill", "#666").text("endurance " + t[2]);
  svg.append("line").attr("x1", x0).attr("x2", x0 + pw).attr("y1", base).attr("y2", base).attr("stroke", "#333");
  svg.append("path").datum(xs).attr("d", d3.area().x(function (x) { return sx(x); }).y0(base).y1(function (x) { return base - hgt * Math.min(1, ys(x)); })).attr("fill", t[3]).attr("opacity", 0.45).attr("stroke", t[3]).attr("stroke-width", 1.5);
  d3.range(1, n).forEach(function (k) { svg.append("line").attr("x1", sx(k / n)).attr("x2", sx(k / n)).attr("y1", base - hgt - 4).attr("y2", base).attr("stroke", "#c0392b").attr("stroke-dasharray", "3 3"); });
  svg.append("text").attr("x", x0 + pw + 8).attr("y", base - 30).attr("font-size", 11).attr("fill", "#555").text("margin");
  svg.append("text").attr("x", x0 + pw + 8).attr("y", base - 16).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#c0392b").text((1 / n / (2 * sigma)).toFixed(1) + " σ");
});
svg.append("text").attr("x", x0).attr("y", H - 18).attr("font-size", 11).attr("fill", "#555").text("Red dashes = read reference voltages. Margin = half the spacing between neighbouring states in units of the distribution width σ (illustrative, equal σ).");
svg.append("text").attr("x", x0).attr("y", H - 4).attr("font-size", 11).attr("fill", "#555").text("As the margin shrinks, reads need more error correction and retries, and cells wear out sooner: capacity ↑ ⇒ speed and endurance ↓.");
```

| Type | Bits/cell | Typical use | Notes |
|:--|:-:|:--|:--|
| **SLC** | 1 | Industrial, caches | Fastest, most durable, most expensive per GB |
| **MLC** | 2 | Older prosumer drives | |
| **TLC** | 3 | Most consumer & enterprise SSDs | Best balance today |
| **QLC** | 4 | High-capacity, read-heavy drives | Slower sustained writes, lower endurance |
| **PLC** | 5 | Emerging | Very dense, very low endurance |

Modern flash is **3-D NAND** (cells stacked in 100–300+ layers) which raised capacity without shrinking cells. **pSLC mode**: a TLC/QLC drive can write some data as 1 bit/cell for speed (the *SLC cache*).

## 4.3 🔴 Pages, blocks, garbage collection and write amplification

Flash has a quirk: you **program (write) whole pages** (≈ 4–16 KiB) but can only **erase whole blocks** (hundreds of pages, several MiB), and you can't overwrite a page in place. The SSD's controller runs the **Flash Translation Layer (FTL)**, mapping logical addresses to physical pages. Updated data is written to a *new* page and the old one is marked **invalid**. When free pages run low, **garbage collection** frees space:

```d3
var W = 940, H = 400, pg = 46;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) { svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c); mk[id] = 1; }
  return "url(#" + id + ")";
}
var col = { V: "#9fd9a8", I: "#f3b6b6", F: "#ffffff" }, lab = { V: "valid", I: "invalid", F: "free" };
function block(x, y, name, pages) {
  svg.append("text").attr("x", x).attr("y", y - 8).attr("font-size", 13).attr("font-weight", "bold").text(name);
  pages.forEach(function (p, i) {
    svg.append("rect").attr("x", x + i * pg).attr("y", y).attr("width", pg - 3).attr("height", 40).attr("fill", col[p]).attr("stroke", "#555");
    svg.append("text").attr("x", x + i * pg + (pg - 3) / 2).attr("y", y + 25).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#333").text(lab[p]);
  });
}
svg.append("text").attr("x", 20).attr("y", 26).attr("font-weight", "bold").attr("font-size", 15).text("Garbage collection inside an SSD (one block = 8 pages)");
svg.append("text").attr("x", 20).attr("y", 70).attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#c05621").text("Before: block A is mostly stale, block B has free space");
var A = ["V", "I", "I", "V", "I", "I", "V", "I"], B1 = ["V", "V", "F", "F", "F", "F", "F", "F"];
block(30, 112, "Block A (candidate for erase)", A); block(500, 112, "Block B", B1);
var valid = A.filter(function (p) { return p === "V"; }).length;
svg.append("path").attr("d", "M" + (30 + 3.5 * pg) + ",156 V190 H" + (500 + 4 * pg) + " V158").attr("fill", "none").attr("stroke", "#2b6cb0").attr("stroke-width", 2.5).attr("marker-end", marker("#2b6cb0"));
svg.append("text").attr("x", 400).attr("y", 184).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#2b6cb0").attr("font-weight", "bold").text("① copy the " + valid + " valid pages");
svg.append("text").attr("x", 20).attr("y", 236).attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#2e7d4f").text("After: ② block A erased as a whole → 8 free pages again");
var B2 = B1.slice(); for (var i = 0; i < valid; i++) B2[2 + i] = "V";
block(30, 278, "Block A (erased)", ["F", "F", "F", "F", "F", "F", "F", "F"]); block(500, 278, "Block B", B2);
var host = 5;
svg.append("text").attr("x", 20).attr("y", 350).attr("font-size", 12).attr("fill", "#444").text("Write amplification factor  WAF = NAND writes ÷ host writes. If the host needs room for " + host + " new pages here, the SSD must also copy " + valid + " pages:");
svg.append("text").attr("x", 20).attr("y", 370).attr("font-size", 12).attr("fill", "#444").text("WAF = (" + host + " + " + valid + ") / " + host + " = " + ((host + valid) / host).toFixed(2) + ".  TRIM tells the drive which pages are unused, and over-provisioning (spare space) keeps WAF low.");
```

🧮 **Endurance.** Vendors quote **TBW** (terabytes written) or **DWPD** (drive writes per day):

$$
\text{DWPD}=\frac{\text{TBW}}{\text{capacity (TB)}\times 365\times \text{warranty years}}
$$

A 1 TB drive rated 600 TBW over 5 years: $\dfrac{600}{1\times365\times5}=0.33$ DWPD ≈ 330 GB/day. Real wear = host writes × WAF. Check `percentage used` in the SMART log (§8).

## 4.4 🔴 NVMe: a protocol built for flash

**NVMe** (Non-Volatile Memory Express) is the command set for PCIe SSDs. It replaced AHCI/SATA, which was designed around one disk head: AHCI has **1 queue of 32 commands**; NVMe has up to **65,535 I/O queues of up to 65,536 commands each**, so every CPU core gets its own lock-free queue pair.

```d3
var W = 940, H = 430;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) { svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c); mk[id] = 1; }
  return "url(#" + id + ")";
}
function R(x, y, w, h, fill, rx) { svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", rx || 8).attr("fill", fill).attr("stroke", "#444").attr("stroke-width", 1.4); }
function T(x, y, s, a, sz, f, b) { svg.append("text").attr("x", x).attr("y", y).attr("text-anchor", a || "middle").attr("font-size", sz || 12).attr("fill", f || "#222").attr("font-weight", b ? "bold" : null).text(s); }
T(W / 2, 22, "NVMe: one submission / completion queue pair per CPU core", "middle", 15, "#111", true);
svg.append("rect").attr("x", 138).attr("y", 40).attr("width", 262).attr("height", 276).attr("rx", 12).attr("fill", "#f3faf1").attr("stroke", "#9cc79a");
T(269, 58, "host memory (RAM)", "middle", 12, "#2e7d4f", true);
d3.range(4).forEach(function (i) {
  var y = 72 + i * 60;
  R(16, y, 100, 44, "#cfe3f7"); T(66, y + 27, "CPU core " + i, "middle", 13, "#111", true);
  R(154, y, 110, 44, "#ffe08a"); T(209, y + 18, "Submission Q " + i, "middle", 11, "#111", true); T(209, y + 34, "64 B commands", "middle", 10, "#555");
  R(286, y, 100, 44, "#d7efd0"); T(336, y + 18, "Completion Q " + i, "middle", 11, "#111", true); T(336, y + 34, "16 B entries", "middle", 10, "#555");
  svg.append("line").attr("x1", 116).attr("y1", y + 22).attr("x2", 152).attr("y2", y + 22).attr("stroke", "#444").attr("stroke-width", 2).attr("marker-end", marker("#444"));
  svg.append("line").attr("x1", 400).attr("y1", y + 22).attr("x2", 560).attr("y2", 160 + (i - 1.5) * 18).attr("stroke", "#c05621").attr("stroke-width", 1.4).attr("marker-end", marker("#c05621"));
});
svg.append("rect").attr("x", 430).attr("y", 118).attr("width", 130).attr("height", 84).attr("rx", 6).attr("fill", "#eee").attr("stroke", "#888").attr("opacity", 0);
T(480, 336, "PCIe x4 link", "middle", 12, "#7a3a99", true);
R(562, 70, 150, 232, "#fde0c8");
T(637, 96, "NVMe controller", "middle", 14, "#111", true); T(637, 116, "fetches commands", "middle", 11, "#444"); T(637, 132, "runs the FTL", "middle", 11, "#444"); T(637, 148, "(mapping, GC, wear", "middle", 11, "#444"); T(637, 164, "levelling, ECC)", "middle", 11, "#444"); T(637, 190, "DRAM cache or HMB", "middle", 11, "#444"); T(637, 208, "(host memory buffer)", "middle", 10, "#666");
T(637, 250, "doorbell registers", "middle", 11, "#7a3a99", true); T(637, 266, "+ MSI-X interrupts", "middle", 11, "#7a3a99", true);
d3.range(8).forEach(function (i) {
  var y = 52 + i * 33;
  svg.append("line").attr("x1", 712).attr("y1", 186).attr("x2", 790).attr("y2", y + 13).attr("stroke", "#888").attr("stroke-width", 1.4);
  R(790, y, 130, 27, "#f6f0e0", 5); T(855, y + 18, "NAND die · channel " + i, "middle", 10, "#333");
});
T(20, 372, "① core writes a command to its Submission Queue  ② writes the queue's doorbell register  ③ controller DMA-fetches and executes it (in parallel across NAND channels)", "start", 11, "#444");
T(20, 392, "④ controller writes a Completion entry and raises an MSI-X interrupt (usually to the same core)  ⑤ core reads the completion and updates the completion doorbell", "start", 11, "#444");
T(20, 416, "AHCI / SATA: 1 queue × 32 commands · NVMe: up to 65,535 queues × 65,536 commands → low latency, high IOPS, little lock contention", "start", 12, "#c05621", true);
```

| Item | Details |
|:--|:--|
| **Form factors** | **M.2** (22 mm wide; 2230 / 2242 / 2260 / **2280** / 22110 = length in mm) · **U.2 / U.3** (2.5″ drives, servers) · **EDSFF** (E1.S, E3.S — hot-swap server SSDs) · **PCIe add-in card** |
| **M.2 keys** | **M-key** = PCIe x4 (NVMe); **B-key** = SATA / PCIe x2; check which protocol your slot supports (some M.2 slots are SATA-only) |
| **NVMe features** | Namespaces, TRIM (Dataset Management), Secure Erase / Sanitize, T10 DIF, Zoned Namespaces (ZNS), Key-Value, NVMe-oF (over Ethernet/RDMA/TCP) |
| **DRAM-less SSDs** | Skip on-board DRAM and use **HMB** (part of host RAM) for the mapping table — cheaper, slightly slower under heavy random load |
| **Power states** | APST drops idle drives to ~mW; laptops depend on it |
| **Thermals** | Controllers throttle at ≈ 70–85 °C — Gen4/5 drives want heatsinks and airflow |

## 4.5 🔴 Why write speed falls off a cliff: the SLC cache

Consumer TLC/QLC drives write incoming data into a fast **pSLC cache** and fold it into slower TLC/QLC later. Once the cache is full, speed drops to the native TLC/QLC rate (and may dip further while the drive reclaims space):

```d3
var cache = 250, fast = 6.0, slow = 1.8, cap = 1000;
function speed(x) { return x < cache ? fast : slow + 0.35 * Math.sin(x / 9) + 0.2 * Math.sin(x / 3.1); }
var xs = d3.range(0, cap + 1, 2), tFast = cache / fast, tSlow = (cap - cache) / slow, avg = cap / (tFast + tSlow);
var W = 860, H = 400, m = { l: 62, r: 24, t: 62, b: 56 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, cap]).range([m.l, W - m.r]), sy = d3.scaleLinear().domain([0, 7]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Sustained write speed of a 1 TB TLC NVMe drive (illustrative model)");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("pSLC cache " + cache + " GB @ " + fast + " GB/s, then native TLC ≈ " + slow + " GB/s");
sy.ticks(7).forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#666").text(v + " GB/s");
});
d3.range(0, cap + 1, 200).forEach(function (v) { svg.append("text").attr("x", sx(v)).attr("y", H - m.b + 18).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(v + " GB"); });
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
svg.append("text").attr("x", (m.l + W - m.r) / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("font-size", 12).text("data written in one go");
svg.append("path").datum(xs).attr("d", d3.area().x(function (x) { return sx(x); }).y0(H - m.b).y1(function (x) { return sy(speed(x)); })).attr("fill", "#d9703a").attr("opacity", 0.3);
svg.append("path").datum(xs).attr("d", d3.line().x(function (x) { return sx(x); }).y(function (x) { return sy(speed(x)); })).attr("fill", "none").attr("stroke", "#c05621").attr("stroke-width", 3);
svg.append("line").attr("x1", sx(cache)).attr("x2", sx(cache)).attr("y1", m.t).attr("y2", H - m.b).attr("stroke", "#c0392b").attr("stroke-dasharray", "6 4");
svg.append("text").attr("x", sx(cache) + 8).attr("y", m.t + 14).attr("font-size", 12).attr("fill", "#c0392b").attr("font-weight", "bold").text("cache full: " + (cache / fast).toFixed(0) + " s in");
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(avg)).attr("y2", sy(avg)).attr("stroke", "#2b6cb0").attr("stroke-dasharray", "4 4");
svg.append("text").attr("x", W - m.r - 4).attr("y", sy(avg) - 6).attr("text-anchor", "end").attr("font-size", 12).attr("fill", "#2b6cb0").attr("font-weight", "bold").text("average over 1 TB = " + avg.toFixed(2) + " GB/s  (" + (tFast + tSlow).toFixed(0) + " s total)");
```

💡 Benchmarks that write < 20 GB always look great; **sustained** or full-drive tests show the real rate. Keep ≥ 10–20 % of a drive free for a larger cache and lower write amplification.

## 4.6 🟢 RAID: combining drives

RAID combines several drives for speed and/or redundancy. **RAID is not a backup** — it doesn't protect against deletion, ransomware, fire or controller failure.

```d3
var S = 4;
var cfg = [
  { name: "RAID 0", sub: "striping", disks: 2, rows: [["A1", "A2"], ["A3", "A4"]], par: [], mirror: [], usable: function (n) { return n * S; }, tol: "0 drives" },
  { name: "RAID 1", sub: "mirroring", disks: 2, rows: [["A1", "A1"], ["A2", "A2"]], par: [], mirror: [[0, 1], [1, 1]], usable: function (n) { return S; }, tol: "n − 1 drives" },
  { name: "RAID 5", sub: "striping + distributed parity", disks: 3, rows: [["A1", "A2", "Ap"], ["B1", "Bp", "B2"], ["Cp", "C1", "C2"]], par: [[0, 2], [1, 1], [2, 0]], mirror: [], usable: function (n) { return (n - 1) * S; }, tol: "1 drive" },
  { name: "RAID 10", sub: "mirrored pairs, striped", disks: 4, rows: [["A1", "A1", "A2", "A2"], ["A3", "A3", "A4", "A4"]], par: [], mirror: [[0, 1], [0, 3], [1, 1], [1, 3]], usable: function (n) { return n / 2 * S; }, tol: "1 per mirror pair" }
];
var W = 1000, H = 360, cw = 46, ch = 36;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", W / 2).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Common RAID levels (letters = data stripes, p = parity)");
var px = 20;
cfg.forEach(function (c) {
  var w = c.disks * (cw + 6) - 6;
  svg.append("text").attr("x", px).attr("y", 56).attr("font-size", 15).attr("font-weight", "bold").text(c.name);
  svg.append("text").attr("x", px).attr("y", 72).attr("font-size", 10).attr("fill", "#555").text(c.sub);
  for (var d = 0; d < c.disks; d++) svg.append("text").attr("x", px + d * (cw + 6) + cw / 2).attr("y", 92).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#666").text("disk " + (d + 1));
  c.rows.forEach(function (row, r) {
    row.forEach(function (lab, d) {
      var isPar = c.par.some(function (p) { return p[0] === r && p[1] === d; }), isMir = c.mirror.some(function (p) { return p[0] === r && p[1] === d; });
      svg.append("rect").attr("x", px + d * (cw + 6)).attr("y", 98 + r * (ch + 5)).attr("width", cw).attr("height", ch).attr("rx", 4).attr("fill", isPar ? "#ffd98a" : isMir ? "#cfe8cf" : "#cfe3f7").attr("stroke", "#555");
      svg.append("text").attr("x", px + d * (cw + 6) + cw / 2).attr("y", 98 + r * (ch + 5) + 23).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text(lab);
    });
  });
  var yy = 98 + 3 * (ch + 5) + 14;
  svg.append("text").attr("x", px).attr("y", yy).attr("font-size", 11).attr("fill", "#333").text("n = " + c.disks + " × " + S + " TB → usable " + c.usable(c.disks) + " TB");
  svg.append("text").attr("x", px).attr("y", yy + 16).attr("font-size", 11).attr("fill", "#333").text("survives: " + c.tol);
  px += Math.max(w, 150) + 50;
});
var notes = ["RAID 0: fastest, but one failure loses everything.", "RAID 1: simple redundancy; reads can use either copy.", "RAID 5: parity = XOR of the data blocks; rebuilds on large drives are slow and risky (RAID 6 adds a second parity).", "RAID 10: good speed + redundancy; costs 50 % capacity."];
notes.forEach(function (s, i) { svg.append("text").attr("x", 20).attr("y", 280 + i * 18).attr("font-size", 11).attr("fill", "#555").text(s); });
svg.append("text").attr("x", 20).attr("y", H - 8).attr("font-size", 11).attr("fill", "#b03030").text("Follow the 3-2-1 rule for backups: 3 copies, 2 media types, 1 off-site (and test restores).");
```

| Level | Min. drives | Usable capacity | Fault tolerance | Notes |
|:-:|:-:|:--|:--|:--|
| 0 | 2 | $nS$ | none | Speed only |
| 1 | 2 | $S$ | $n-1$ | Mirror |
| 5 | 3 | $(n-1)S$ | 1 | Parity; slow rebuild on big HDDs |
| 6 | 4 | $(n-2)S$ | 2 | Two parities; preferred for large HDD arrays |
| 10 | 4 | $nS/2$ | ≥ 1 (one per mirror) | Performance + safety |

Software options (Linux `mdadm`, ZFS RAID-Z, Btrfs, Windows Storage Spaces) are usually preferable to cheap "fake RAID" controllers: a hardware RAID card failure can make the array unreadable without an identical card.

---

# 5. GPU

## 5.1 🟢 CPU vs. GPU: latency vs. throughput design

A **CPU** minimises the time of *one* task: few big cores, huge caches, sophisticated control (branch prediction, out-of-order). A **GPU** maximises the *total work per second*: thousands of simple lanes, small caches, and **latency hiding by running many threads** — when one group of threads waits for memory, another runs.

```d3
var W = 900, H = 340;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
function R(x, y, w, h, fill, label, fs) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 4).attr("fill", fill).attr("stroke", "#555").attr("stroke-width", 1);
  if (label) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 4).attr("text-anchor", "middle").attr("font-size", fs || 12).attr("font-weight", "bold").text(label);
}
svg.append("text").attr("x", 230).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("CPU — latency-optimised");
svg.append("rect").attr("x", 20).attr("y", 36).attr("width", 420).attr("height", 250).attr("rx", 10).attr("fill", "#fafafa").attr("stroke", "#333").attr("stroke-width", 2);
R(32, 48, 190, 110, "#fde0c8", "Control logic", 14); R(232, 48, 196, 110, "#cfe3f7", "Large caches (L1–L3)", 14);
d3.range(4).forEach(function (i) { R(32 + i * 99, 170, 91, 60, "#ffe08a", "big ALU / FPU", 11); });
R(32, 240, 396, 34, "#d7efd0", "DRAM interface (modest bandwidth)", 12);
svg.append("text").attr("x", 680).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("GPU — throughput-optimised");
svg.append("rect").attr("x", 460).attr("y", 36).attr("width", 420).attr("height", 250).attr("rx", 10).attr("fill", "#fafafa").attr("stroke", "#333").attr("stroke-width", 2);
d3.range(7).forEach(function (r) { d3.range(14).forEach(function (c) { R(470 + c * 29, 46 + r * 26, 26, 22, "#ffe08a", null); }); });
d3.range(7).forEach(function (r) { R(470 + 14 * 29 - 4, 46 + r * 26, 0, 0, "#fff", null); });
R(470, 232, 200, 18, "#fde0c8", "small control per SM", 10); R(676, 232, 196, 18, "#cfe3f7", "small L1 / shared memory", 10);
R(470, 254, 402, 26, "#d7efd0", "wide, very fast memory interface (GDDR / HBM)", 12);
svg.append("text").attr("x", 230).attr("y", 308).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("4–32 cores · each fast on a single thread");
svg.append("text").attr("x", 680).attr("y", 308).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("thousands of lanes · fast only when work is parallel");
svg.append("text").attr("x", W / 2).attr("y", H - 8).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#777").text("Schematic: area given to ALUs vs. control and cache differs by an order of magnitude.");
```

| | **CPU** | **GPU** |
|:--|:--|:--|
| Goal | Low latency per task | High throughput over many tasks |
| Cores | Few (4–128), complex | Thousands of lanes, simple |
| Threads in flight | Dozens | **Tens of thousands** |
| Caches | Large per core | Small per lane; relies on bandwidth |
| Memory | DDR (~50–500 GB/s) | GDDR / HBM (~0.5–5+ TB/s) but limited capacity |
| Best at | Branchy, serial, irregular code; OS | Matrix / vector math, graphics, image/signal processing, AI |

## 5.2 🔴 Inside a GPU: SMs, warps, cores

An NVIDIA-style GPU is an array of **Streaming Multiprocessors (SMs)** grouped in **GPCs**, sharing an **L2 cache** and a wide memory interface. Each SM contains four partitions with a **warp scheduler**, a large **register file**, FP32/INT32 lanes, **Tensor Cores** (matrix-multiply units), plus **shared memory / L1** and special-function and load/store units.

```d3
var W = 1000, H = 480;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
function R(x, y, w, h, fill, label, sub, fs, stroke) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 5).attr("fill", fill).attr("stroke", stroke || "#555").attr("stroke-width", stroke ? 2.5 : 1.2);
  if (label) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (sub ? -1 : 4)).attr("text-anchor", "middle").attr("font-size", fs || 11).attr("font-weight", "bold").text(label);
  if (sub) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 12).attr("text-anchor", "middle").attr("font-size", 9).attr("fill", "#555").text(sub);
}
svg.append("text").attr("x", 225).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text("GPU chip (schematic)");
svg.append("rect").attr("x", 20).attr("y", 32).attr("width", 410).attr("height", 430).attr("rx", 12).attr("fill", "#fafafa").attr("stroke", "#333").attr("stroke-width", 2);
R(32, 44, 386, 28, "#e2c9ee", "PCIe / NVLink interface · GigaThread scheduler", null, 11);
var smx = 40, smy = 84;
d3.range(4).forEach(function (g) {
  var gx = smx + (g % 2) * 192, gy = smy + Math.floor(g / 2) * 142;
  svg.append("rect").attr("x", gx - 4).attr("y", gy - 4).attr("width", 184).attr("height", 134).attr("rx", 8).attr("fill", "#f0f4fa").attr("stroke", "#9bb7d4");
  svg.append("text").attr("x", gx + 4).attr("y", gy + 10).attr("font-size", 10).attr("fill", "#2b6cb0").attr("font-weight", "bold").text("GPC " + g);
  d3.range(3).forEach(function (r) { d3.range(4).forEach(function (c) {
    var hot = g === 1 && r === 1 && c === 2;
    R(gx + c * 44, gy + 18 + r * 36, 40, 32, hot ? "#ffb347" : "#cfe3f7", "SM", null, 10, hot ? "#c05621" : null);
  }); });
});
R(32, 372, 386, 28, "#ffe08a", "L2 cache (tens of MB), shared by all SMs", null, 11);
R(32, 408, 120, 44, "#d7efd0", "Memory controllers", "GDDR / HBM PHY", 10); R(160, 408, 120, 44, "#d7efd0", "Memory controllers", "GDDR / HBM PHY", 10); R(288, 408, 130, 44, "#f3d0e4", "Video / display / RT", "engines", 10);
svg.append("path").attr("d", "M" + (smx + 192 + 2 * 44 + 40) + "," + (smy + 18 + 36 + 16) + " C 460," + (smy + 40) + " 480,60 520,70").attr("fill", "none").attr("stroke", "#c05621").attr("stroke-width", 2).attr("stroke-dasharray", "5 4");
svg.append("text").attr("x", 745).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text("Zoom: one Streaming Multiprocessor (SM)");
svg.append("rect").attr("x", 520).attr("y", 32).attr("width", 470).attr("height", 430).attr("rx", 12).attr("fill", "#fffaf0").attr("stroke", "#c05621").attr("stroke-width", 2);
R(534, 44, 442, 26, "#e8eef6", "L1 instruction cache", null, 11);
d3.range(4).forEach(function (q) {
  var qx = 534 + (q % 2) * 224, qy = 80 + Math.floor(q / 2) * 150;
  svg.append("rect").attr("x", qx).attr("y", qy).attr("width", 218).attr("height", 142).attr("rx", 8).attr("fill", "#fff").attr("stroke", "#888");
  svg.append("text").attr("x", qx + 8).attr("y", qy + 14).attr("font-size", 10).attr("font-weight", "bold").attr("fill", "#555").text("sub-partition " + q);
  R(qx + 8, qy + 20, 202, 20, "#ffe08a", "Warp scheduler + dispatch (1 warp = 32 threads)", null, 9);
  R(qx + 8, qy + 44, 202, 22, "#e2c9ee", "Register file  (64 KB: 16 K × 32-bit)", null, 9);
  d3.range(8).forEach(function (i) { R(qx + 8 + i * 25.5, qy + 70, 23, 20, "#cfe3f7", i < 4 ? "FP32" : "INT", null, 7); });
  R(qx + 8, qy + 94, 120, 38, "#f4a6a6", "Tensor Core", "matrix multiply-accumulate", 10); R(qx + 134, qy + 94, 76, 38, "#d7efd0", "LD/ST · SFU", null, 9);
});
R(534, 382, 442, 36, "#ffd98a", "Shared memory / L1 data cache  (≈ 128–256 KB, programmable)", null, 12);
R(534, 424, 215, 28, "#eeeeee", "Texture units", null, 10); R(761, 424, 215, 28, "#f3d0e4", "RT core (ray tracing)", null, 10);
svg.append("text").attr("x", W / 2).attr("y", H - 6).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#777").text("Numbers vary by architecture; names follow NVIDIA terminology (AMD: Compute Unit / wavefront, Intel: Xe-core / subgroup).");
```

| Concept | NVIDIA | AMD | Intel |
|:--|:--|:--|:--|
| Compute block | Streaming Multiprocessor (**SM**) | Compute Unit (**CU**) / WGP | Xe-core (vector + XMX engines) |
| Thread group in lock-step | **Warp** = 32 threads | **Wavefront** = 32 or 64 | Subgroup = 8/16/32 |
| Matrix hardware | **Tensor Cores** | Matrix cores (MFMA / WMMA) | **XMX** engines |
| Ray tracing hardware | RT cores | Ray accelerators | RT units |
| Software stack | **CUDA**, cuDNN, TensorRT | **ROCm** / HIP | oneAPI / SYCL |
| Portable APIs | Vulkan, OpenCL, DirectX, Metal (Apple GPUs) | same | same |

## 5.3 🔴 The execution model: threads, blocks, warps, coalescing

A GPU program (a **kernel**) is launched as a **grid** of **thread blocks**; each block holds up to ~1,024 threads. A block runs on one SM and is split into **warps** of 32 threads that execute the **same instruction** at the same time (**SIMT**). If threads in a warp take different branches (**divergence**), the branches run one after the other and efficiency drops.

**Memory coalescing** is the single most important GPU performance rule: when the 32 threads of a warp access **consecutive addresses**, the hardware merges them into one wide transaction; scattered accesses waste bandwidth.

```d3
var W = 940, H = 520;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", 20).attr("y", 24).attr("font-weight", "bold").attr("font-size", 15).text("Launch hierarchy");
svg.append("rect").attr("x", 20).attr("y", 38).attr("width", 380).attr("height", 160).attr("rx", 10).attr("fill", "#f6f8fb").attr("stroke", "#888");
svg.append("text").attr("x", 30).attr("y", 56).attr("font-size", 12).attr("font-weight", "bold").text("Grid (one kernel launch) = many thread blocks");
d3.range(6).forEach(function (i) {
  var bx = 32 + (i % 3) * 120, by = 66 + Math.floor(i / 3) * 62, hot = i === 4;
  svg.append("rect").attr("x", bx).attr("y", by).attr("width", 112).attr("height", 54).attr("rx", 6).attr("fill", hot ? "#ffd98a" : "#cfe3f7").attr("stroke", hot ? "#c05621" : "#555").attr("stroke-width", hot ? 2.5 : 1);
  svg.append("text").attr("x", bx + 56).attr("y", by + 22).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text("block " + i);
  svg.append("text").attr("x", bx + 56).attr("y", by + 40).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#444").text("≤ 1024 threads");
});
svg.append("text").attr("x", 30).attr("y", 214).attr("font-size", 11).attr("fill", "#555").text("Each block is assigned to one SM; several blocks can share an SM if resources (registers, shared memory) allow.");
svg.append("rect").attr("x", 430).attr("y", 38).attr("width", 490).attr("height", 160).attr("rx", 10).attr("fill", "#fffaf0").attr("stroke", "#c05621");
svg.append("text").attr("x", 440).attr("y", 56).attr("font-size", 12).attr("font-weight", "bold").text("Inside block 4: the SM slices it into warps of 32 threads");
d3.range(8).forEach(function (i) {
  svg.append("rect").attr("x", 442 + (i % 4) * 118).attr("y", 68 + Math.floor(i / 4) * 54).attr("width", 110).attr("height", 46).attr("rx", 5).attr("fill", "#ffe08a").attr("stroke", "#555");
  svg.append("text").attr("x", 442 + (i % 4) * 118 + 55).attr("y", 68 + Math.floor(i / 4) * 54 + 20).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", "bold").text("warp " + i);
  svg.append("text").attr("x", 442 + (i % 4) * 118 + 55).attr("y", 68 + Math.floor(i / 4) * 54 + 36).attr("text-anchor", "middle").attr("font-size", 9).attr("fill", "#555").text("threads " + (i * 32) + "–" + (i * 32 + 31));
});
svg.append("text").attr("x", 440).attr("y", 190).attr("font-size", 11).attr("fill", "#555").text("All 32 threads of a warp execute one instruction together (SIMT).");
svg.append("text").attr("x", 20).attr("y", 252).attr("font-weight", "bold").attr("font-size", 15).text("Coalescing: 32 threads read a[t × stride]  (4-byte floats, 128-byte memory lines)");
var cell = 4.5, strips = [1, 2, 4, 8], y0 = 276;
strips.forEach(function (s, k) {
  var y = y0 + k * 54, touched = {}, used = 0;
  svg.append("text").attr("x", 20).attr("y", y + 15).attr("font-size", 12).attr("font-weight", "bold").text("stride " + s);
  var ncell = Math.max(128, 32 * s);
  for (var i = 0; i < 128; i++) svg.append("rect").attr("x", 90 + i * cell).attr("y", y).attr("width", cell - 0.6).attr("height", 22).attr("fill", "#eef1f5");
  for (var t = 0; t < 32; t++) {
    var idx = t * s;
    if (idx < 128) { svg.append("rect").attr("x", 90 + idx * cell).attr("y", y).attr("width", cell - 0.6).attr("height", 22).attr("fill", "#2e7d4f"); }
    touched[Math.floor(idx / 32)] = 1; used++;
  }
  var lines = Object.keys(touched).length, eff = used * 4 / (lines * 128);
  d3.range(0, 5).forEach(function (l) { svg.append("line").attr("x1", 90 + l * 32 * cell).attr("x2", 90 + l * 32 * cell).attr("y1", y - 3).attr("y2", y + 25).attr("stroke", "#c05621").attr("stroke-width", 1.5); });
  svg.append("text").attr("x", 90 + 128 * cell + 14).attr("y", y + 11).attr("font-size", 12).attr("font-weight", "bold").attr("fill", eff >= 0.99 ? "#2e7d4f" : "#c0392b").text(lines + " line" + (lines > 1 ? "s" : "") + " fetched → " + (eff * 100).toFixed(1) + " % useful");
  svg.append("text").attr("x", 90 + 128 * cell + 14).attr("y", y + 26).attr("font-size", 10).attr("fill", "#666").text(used * 4 + " B used of " + lines * 128 + " B moved");
});
svg.append("text").attr("x", 20).attr("y", H - 8).attr("font-size", 11).attr("fill", "#555").text("Green = elements actually used by the warp; orange lines = 128-byte memory-line boundaries. Layout data as structure-of-arrays so adjacent threads touch adjacent addresses.");
```

## 5.4 🔵 Numeric formats: precision vs. speed

Smaller number formats move less data and let the hardware do more math per second — the reason AI uses **FP16 / BF16 / FP8 / INT8 / FP4**. A float is a **sign**, an **exponent** (sets the *range*) and a **mantissa** (sets the *precision*).

```d3
var fm = [["FP64", 1, 11, 52, "double"], ["FP32", 1, 8, 23, "single"], ["TF32", 1, 8, 10, "tensor core"], ["FP16", 1, 5, 10, "half"], ["BF16", 1, 8, 7, "brain float"], ["FP8 E4M3", 1, 4, 3, "weights / activations"], ["FP8 E5M2", 1, 5, 2, "gradients"], ["FP4 E2M1", 1, 2, 1, "inference"]];
function maxv(f) {
  if (f[0] === "FP8 E4M3") return 448;
  if (f[0] === "FP4 E2M1") return 6;
  var e = f[2], m = f[3], bias = Math.pow(2, e - 1) - 1;
  return (2 - Math.pow(2, -m)) * Math.pow(2, Math.pow(2, e) - 2 - bias);
}
function sci(v) { if (v >= 1e5 || v < 1e-3) { var ex = Math.floor(Math.log10(v)); return (v / Math.pow(10, ex)).toFixed(1) + "e" + ex; } return String(Math.round(v * 1000) / 1000); }
var W = 960, H = 440, x0 = 130, cw = 8.4, rh = 44, y0 = 62;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Floating-point formats: sign | exponent | mantissa");
svg.append("text").attr("x", 20).attr("y", 52).attr("font-size", 11).attr("font-weight", "bold").attr("fill", "#555").text("format");
svg.append("text").attr("x", x0 + 64 * cw + 16).attr("y", 52).attr("font-size", 11).attr("font-weight", "bold").attr("fill", "#555").text("max value");
svg.append("text").attr("x", x0 + 64 * cw + 100).attr("y", 52).attr("font-size", 11).attr("font-weight", "bold").attr("fill", "#555").text("precision ε = 2^−m");
fm.forEach(function (f, i) {
  var y = y0 + i * rh, x = x0, bits = f[1] + f[2] + f[3];
  svg.append("text").attr("x", 20).attr("y", y + 16).attr("font-size", 13).attr("font-weight", "bold").text(f[0]);
  svg.append("text").attr("x", 20).attr("y", y + 30).attr("font-size", 9).attr("fill", "#666").text(bits + " bits (" + f[4] + ")");
  [["#c0392b", f[1]], ["#d9a63a", f[2]], ["#2b6cb0", f[3]]].forEach(function (p) {
    for (var k = 0; k < p[1]; k++) { svg.append("rect").attr("x", x).attr("y", y + 4).attr("width", cw - 1).attr("height", 26).attr("fill", p[0]); x += cw; }
  });
  svg.append("text").attr("x", x0 + 64 * cw + 16).attr("y", y + 22).attr("font-size", 12).attr("font-family", "monospace").text(sci(maxv(f)));
  svg.append("text").attr("x", x0 + 64 * cw + 100).attr("y", y + 22).attr("font-size", 12).attr("font-family", "monospace").text(sci(Math.pow(2, -f[3])));
});
[["#c0392b", "sign (1 bit)"], ["#d9a63a", "exponent → range"], ["#2b6cb0", "mantissa → precision"]].forEach(function (l, i) {
  svg.append("rect").attr("x", 20 + i * 200).attr("y", H - 56).attr("width", 14).attr("height", 14).attr("fill", l[0]);
  svg.append("text").attr("x", 40 + i * 200).attr("y", H - 44).attr("font-size", 12).text(l[1]);
});
svg.append("text").attr("x", 20).attr("y", H - 22).attr("font-size", 11).attr("fill", "#555").text("BF16 has the same range as FP32 (8 exponent bits) with less precision, so training rarely needs loss scaling; FP16 has finer precision but overflows above 65,504.");
svg.append("text").attr("x", 20).attr("y", H - 6).attr("font-size", 11).attr("fill", "#555").text("Accumulation is usually done in FP32 even when inputs are 16- or 8-bit. INT8 / INT4 are integer formats with a scale factor (quantisation).");
```

## 5.5 🔵 FLOPS, memory bandwidth and the roofline

$$
\text{Peak FLOPS} = \text{lanes}\times 2\ (\text{FMA})\times f
\qquad\text{🧮 }16{,}384\times2\times2.5\ \text{GHz}=81.9\ \text{TFLOPS FP32 (a hypothetical GPU)}
$$

Peak numbers are only reachable if data arrives fast enough. The **roofline model** bounds performance by **arithmetic intensity** (AI = FLOPs per byte moved from memory):

$$
\text{Attainable FLOP/s} = \min\big(\text{Peak FLOP/s},\ \text{Bandwidth}\times\text{AI}\big),
\qquad
\text{ridge point}=\frac{\text{Peak}}{\text{Bandwidth}}
$$

```d3
var devs = [["CPU-like", 1200, 90, "#2b6cb0"], ["GPU-like", 81920, 1000, "#c05621"]];
var work = [["vector add c=a+b", 1 / 12], ["SAXPY y=ax+y", 2 / 12], ["sparse matvec", 0.25], ["stencil / FFT", 1.5], ["GEMM n=4096", 4096 / 6]];
var W = 920, H = 500, m = { l: 80, r: 24, t: 64, b: 56 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLog().domain([0.03, 3000]).range([m.l, W - m.r]), sy = d3.scaleLog().domain([1, 200000]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Roofline model (log–log): CPU-like vs. GPU-like device");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("CPU-like: 1.2 TFLOPS, 90 GB/s · GPU-like: 81.9 TFLOPS, 1 TB/s (illustrative devices)");
[0.1, 1, 10, 100, 1000].forEach(function (v) {
  svg.append("line").attr("x1", sx(v)).attr("x2", sx(v)).attr("y1", m.t).attr("y2", H - m.b).attr("stroke", "#eee");
  svg.append("text").attr("x", sx(v)).attr("y", H - m.b + 18).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(v);
});
[1, 10, 100, 1000, 10000, 100000].forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#666").text(v >= 1000 ? (v / 1000) + " T" : v + " G");
});
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
svg.append("line").attr("x1", m.l).attr("x2", m.l).attr("y1", m.t).attr("y2", H - m.b).attr("stroke", "#333");
svg.append("text").attr("x", (m.l + W - m.r) / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("font-size", 12).text("arithmetic intensity (FLOP per byte of memory traffic)");
svg.append("text").attr("transform", "translate(16," + (H / 2) + ") rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("attainable performance (GFLOP/s)");
var xs = d3.range(Math.log10(0.03), Math.log10(3000) + 0.001, 0.02).map(function (k) { return Math.pow(10, k); });
devs.forEach(function (d, i) {
  function roof(ai) { return Math.min(d[1], d[2] * ai); }
  svg.append("path").datum(xs).attr("d", d3.line().x(function (a) { return sx(a); }).y(function (a) { return sy(roof(a)); })).attr("fill", "none").attr("stroke", d[3]).attr("stroke-width", 3.5);
  var ridge = d[1] / d[2];
  svg.append("circle").attr("cx", sx(ridge)).attr("cy", sy(d[1])).attr("r", 5).attr("fill", d[3]);
  svg.append("text").attr("x", sx(ridge) + (i ? -8 : 8)).attr("y", sy(d[1]) - 10).attr("text-anchor", i ? "end" : "start").attr("font-size", 12).attr("font-weight", "bold").attr("fill", d[3]).text(d[0] + " ridge ≈ " + ridge.toFixed(0) + " FLOP/B");
});
work.forEach(function (w, i) {
  svg.append("line").attr("x1", sx(w[1])).attr("x2", sx(w[1])).attr("y1", H - m.b).attr("y2", sy(5)).attr("stroke", "#777").attr("stroke-dasharray", "3 3");
  svg.append("text").attr("transform", "translate(" + (sx(w[1]) - 5) + "," + (H - m.b - 8) + ") rotate(-90)").attr("font-size", 11).attr("fill", "#444").text(w[0] + "  (AI " + (w[1] < 1 ? w[1].toFixed(2) : w[1].toFixed(0)) + ")");
  devs.forEach(function (d) { svg.append("circle").attr("cx", sx(w[1])).attr("cy", sy(Math.min(d[1], d[2] * w[1]))).attr("r", 4.5).attr("fill", d[3]).attr("stroke", "#fff"); });
});
```

🧮 **Arithmetic intensity examples** (FP32): vector add $c=a+b$ does 1 FLOP per 12 B (2 reads + 1 write) → AI = 0.083 — **always memory-bound**. SAXPY: 2 FLOPs / 12 B = 0.167. Dense matrix multiply $n\times n$ with ideal reuse: $\dfrac{2n^3}{3n^2\cdot4}=\dfrac n6$ → for $n=4096$, AI ≈ 683 — **compute-bound**, which is why GPUs and TPUs excel at it. If your kernel sits on the slanted part of the roof, buy/optimise *bandwidth* (tiling, caching, fusion, lower precision); if it sits on the flat part, you need more FLOPS.

## 5.6 🔴 GPU memory: sizing for AI workloads

VRAM capacity decides **what fits**. Rough rules:

- **Inference weights:** $\text{params}\times\text{bytes per parameter}$ — FP16/BF16 = 2 B, INT8 = 1 B, INT4 = 0.5 B.
- **Training with Adam (mixed precision):** ≈ **16 bytes per parameter** (2 B FP16 weights + 2 B grads + 4 B FP32 master weights + 4 B + 4 B Adam moments) **plus activations** (depend on batch size, sequence length; reduced by activation checkpointing).
- **LLM KV cache:** $\;2\times\text{layers}\times\text{KV heads}\times\text{head dim}\times\text{seq len}\times\text{batch}\times\text{bytes}$.

```d3
var models = [["7 B", 7], ["13 B", 13], ["70 B", 70]];
var series = [["INT4 weights", 0.5, "#4aa35a"], ["INT8 weights", 1, "#7aa04e"], ["FP16 weights", 2, "#d9a63a"], ["Training (Adam, 16 B/param)", 16, "#c0392b"]];
var W = 880, H = 460, m = { l: 70, r: 190, t: 64, b: 56 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sy = d3.scaleLog().domain([1, 3000]).range([H - m.b, m.t]);
var gw = (W - m.l - m.r) / models.length;
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("GPU memory needed for model weights / optimiser state (GB, log scale)");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("excludes activations and KV cache, which add more");
[1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000].forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#f0f0f0");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#666").text(v);
});
[[24, "24 GB  consumer GPU"], [48, "48 GB  workstation"], [80, "80 GB  data-center GPU"]].forEach(function (g) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(g[0])).attr("y2", sy(g[0])).attr("stroke", "#2b6cb0").attr("stroke-dasharray", "6 4").attr("stroke-width", 1.6);
  svg.append("text").attr("x", W - m.r + 8).attr("y", sy(g[0]) + 4).attr("font-size", 11).attr("fill", "#2b6cb0").attr("font-weight", "bold").text(g[1]);
});
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
models.forEach(function (md, i) {
  var gx = m.l + i * gw + gw / 2;
  series.forEach(function (s, k) {
    var v = md[1] * s[1], x = gx - 2 * 44 + k * 44;
    svg.append("rect").attr("x", x).attr("y", sy(v)).attr("width", 40).attr("height", H - m.b - sy(v)).attr("fill", s[2]);
    svg.append("text").attr("x", x + 20).attr("y", sy(v) - 4).attr("text-anchor", "middle").attr("font-size", 10).attr("font-weight", "bold").text(v < 10 ? v.toFixed(1) : v.toFixed(0));
  });
  svg.append("text").attr("x", gx).attr("y", H - m.b + 20).attr("text-anchor", "middle").attr("font-size", 14).attr("font-weight", "bold").text(md[0] + " parameters");
});
series.forEach(function (s, k) {
  svg.append("rect").attr("x", W - m.r + 8).attr("y", 70 + k * 22 + 130).attr("width", 12).attr("height", 12).attr("fill", s[2]);
  svg.append("text").attr("x", W - m.r + 26).attr("y", 81 + k * 22 + 130).attr("font-size", 11).text(s[0]);
});
```

🧮 **KV cache example** (7 B-class model, 32 layers, 32 KV heads, head dim 128, FP16, sequence 4,096, batch 1): $2\times32\times32\times128\times4096\times2\ \text{B}=2.1\times10^9\ \text{B}\approx 2\ \text{GiB}$ — it grows linearly with context length and batch size. Grouped-query attention (fewer KV heads) and KV-cache quantisation shrink it.

| Technique | Effect |
|:--|:--|
| **Quantisation** (INT8 / INT4 / FP8) | 2–4× smaller weights, faster inference, small accuracy cost |
| **Activation checkpointing** | Recompute activations instead of storing them (≈ 30 % more compute) |
| **ZeRO / FSDP sharding** | Split weights, gradients and optimiser state across GPUs |
| **Tensor / pipeline / data parallelism** | Different ways of splitting a model or batch across devices |
| **CPU / NVMe offload** | Spill to host memory or SSD — works, but is limited by PCIe bandwidth |

## 5.7 🔵 Multi-GPU links and practical GPU facts

| Link | Approx. bandwidth | Notes |
|:--|:--|:--|
| PCIe 4.0 x16 / 5.0 x16 | 32 / 63 GB/s per direction | Host ↔ GPU, GPU ↔ GPU without a bridge |
| NVLink (NVIDIA) | ≈ 900 GB/s per GPU (NVLink 4) → ≈ 1.8 TB/s (NVLink 5), total bidirectional | GPU ↔ GPU inside a server; **NVSwitch** makes all-to-all |
| Infinity Fabric / xGMI (AMD), Xe Link (Intel) | hundreds of GB/s | Vendor equivalents |
| InfiniBand / RoCE Ethernet | 200–800 Gb/s per port | Between servers; used by collective libraries (NCCL / RCCL) |

- **TDP:** 75 W (slot-powered) to ~700 W per accelerator; modern high-end cards use the 12V-2x6 connector — insert it **fully** and avoid sharp bends.
- **Frame/inference throughput** depends on drivers and software as much as hardware: use the vendor's optimised libraries (cuDNN, TensorRT, ROCm MIOpen, oneDNN).
- **Data-loader bottlenecks:** if GPU utilisation is low while one CPU core is at 100 %, the CPU can't prepare batches fast enough (use more workers, faster storage, GPU-side decoding).

---

# 6. TPU and AI Accelerators

## 6.1 🟢 What is a TPU?

A **Tensor Processing Unit** is a family of ASICs designed by Google specifically for **neural-network matrix math**. Instead of thousands of general-purpose lanes, a TPU core is built around a large **systolic array** (the **MXU**, matrix multiply unit), fed by **on-chip memory** and high-bandwidth HBM, and connected to other chips by a dedicated **inter-chip interconnect (ICI)** so that hundreds or thousands of chips act as one machine (a **pod**).

```d3
var W = 940, H = 470;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) { svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c); mk[id] = 1; }
  return "url(#" + id + ")";
}
function R(x, y, w, h, fill, label, sub, fs) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 7).attr("fill", fill).attr("stroke", "#444").attr("stroke-width", 1.4);
  if (label) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (sub ? -2 : 4)).attr("text-anchor", "middle").attr("font-size", fs || 12).attr("font-weight", "bold").text(label);
  if (sub) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 13).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(sub);
}
svg.append("text").attr("x", W / 2).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("A TPU chip (simplified block diagram)");
svg.append("rect").attr("x", 120).attr("y", 36).attr("width", 700).attr("height", 380).attr("rx", 14).attr("fill", "#fafafa").attr("stroke", "#333").attr("stroke-width", 2.5);
svg.append("rect").attr("x", 140).attr("y", 52).attr("width", 500).attr("height", 270).attr("rx", 10).attr("fill", "#eef4fb").attr("stroke", "#2b6cb0").attr("stroke-width", 1.8);
svg.append("text").attr("x", 152).attr("y", 72).attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#2b6cb0").text("TensorCore");
d3.range(4).forEach(function (i) { R(156 + (i % 2) * 150, 84 + Math.floor(i / 2) * 78, 140, 68, "#f4a6a6", "MXU " + (i + 1), "128 × 128 systolic array", 12); });
R(462, 84, 166, 68, "#ffe08a", "Vector unit (VPU)", "element-wise: activations, norms", 12);
R(462, 162, 166, 68, "#d8c4ee", "Scalar unit + sequencer", "control flow, addresses", 12);
R(156, 244, 472, 66, "#d7efd0", "On-chip vector memory (VMEM) — software-managed scratchpad", "tens of MiB of SRAM; the compiler schedules every transfer", 12);
svg.append("rect").attr("x", 656).attr("y", 52).attr("width", 150).attr("height", 150).attr("rx", 10).attr("fill", "#fff4e0").attr("stroke", "#c05621").attr("stroke-width", 1.8);
svg.append("text").attr("x", 731).attr("y", 72).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#c05621").text("SparseCore");
svg.append("text").attr("x", 731).attr("y", 108).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text("embedding lookups,");
svg.append("text").attr("x", 731).attr("y", 124).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text("gather / scatter");
svg.append("text").attr("x", 731).attr("y", 140).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#444").text("(recommendation models)");
R(656, 212, 150, 110, "#e8eef6", "ICI router", "inter-chip links to neighbours", 12);
R(140, 336, 666, 62, "#f3d0e4", "HBM stacks  (16 – 192 GB per chip depending on generation)", "0.8 – 7+ TB/s · weights, activations, KV cache", 13);
R(20, 120, 90, 150, "#eeeeee", "PCIe", "to host CPU", 12);
svg.append("line").attr("x1", 110).attr("y1", 195).attr("x2", 138).attr("y2", 195).attr("stroke", "#444").attr("stroke-width", 3).attr("marker-end", marker("#444"));
[["left", 830, 130], ["x", 830, 210], ["y", 830, 290]].forEach(function (a, i) {
  svg.append("line").attr("x1", 806).attr("y1", 262 + i * 0).attr("x2", 836).attr("y2", 150 + i * 80).attr("stroke", "#c05621").attr("stroke-width", 2.5).attr("marker-end", marker("#c05621"));
});
svg.append("text").attr("x", 842).attr("y", 140).attr("font-size", 11).attr("fill", "#c05621").attr("font-weight", "bold").text("ICI");
svg.append("text").attr("x", 842).attr("y", 156).attr("font-size", 11).attr("fill", "#c05621").text("to other");
svg.append("text").attr("x", 842).attr("y", 172).attr("font-size", 11).attr("fill", "#c05621").text("chips");
svg.append("text").attr("x", W / 2).attr("y", 442).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text("Generic layout; MXU count, array size, memory sizes and TensorCores per chip differ by generation (e.g. v5e / v6e: one TensorCore per chip).");
svg.append("text").attr("x", W / 2).attr("y", 458).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text("Programs are compiled ahead of time by XLA, which fuses operations and schedules data movement statically — no caches, no speculative execution.");
```

## 6.2 🔴 The systolic array: why it is efficient

In a **systolic array**, data **flows rhythmically through a grid of multiply-accumulate (MAC) cells**. Each value fetched from memory is reused many times as it passes neighbouring cells, so memory traffic is tiny compared with the arithmetic — exactly what the roofline said matrix multiply allows. In a **weight-stationary** design the weights sit in the cells; activations stream in from the left and partial sums accumulate downward.

```d3
var N = 4;
var W = 940, H = 470, x0 = 190, y0 = 90, cw = 84, ch = 66;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var mk = {};
function marker(c) {
  var id = "m" + c.replace("#", "");
  if (!mk[id]) { svg.append("defs").append("marker").attr("id", id).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", c); mk[id] = 1; }
  return "url(#" + id + ")";
}
var col = d3.scaleLinear().domain([0, 2 * N - 2]).range(["#ffe9b5", "#f08a4b"]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Weight-stationary systolic array (" + N + " × " + N + ") — number = first cycle the cell is active");
svg.append("text").attr("x", x0 + N * cw / 2).attr("y", 48).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#2b6cb0").attr("font-weight", "bold").text("partial sums flow down ↓");
for (var r = 0; r < N; r++) {
  svg.append("line").attr("x1", x0 - 90).attr("y1", y0 + r * ch + ch / 2).attr("x2", x0 - 4).attr("y2", y0 + r * ch + ch / 2).attr("stroke", "#c05621").attr("stroke-width", 2.5).attr("marker-end", marker("#c05621"));
  svg.append("text").attr("x", x0 - 96).attr("y", y0 + r * ch + ch / 2 - 6).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#c05621").attr("font-weight", "bold").text("activations row " + r);
  svg.append("text").attr("x", x0 - 96).attr("y", y0 + r * ch + ch / 2 + 9).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#888").text("delayed " + r + " cycle" + (r === 1 ? "" : "s"));
  for (var c = 0; c < N; c++) {
    var cx = x0 + c * cw, cy = y0 + r * ch;
    svg.append("rect").attr("x", cx + 4).attr("y", cy + 4).attr("width", cw - 8).attr("height", ch - 8).attr("rx", 6).attr("fill", col(r + c)).attr("stroke", "#444").attr("stroke-width", 1.4);
    svg.append("text").attr("x", cx + cw / 2).attr("y", cy + 26).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text("MAC");
    svg.append("text").attr("x", cx + cw / 2).attr("y", cy + 41).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#444").text("w[" + r + "][" + c + "]");
    svg.append("text").attr("x", cx + cw / 2).attr("y", cy + 55).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#7a2b00").text("t = " + (r + c));
    if (c < N - 1) svg.append("line").attr("x1", cx + cw - 4).attr("y1", cy + ch / 2).attr("x2", cx + cw + 4).attr("y2", cy + ch / 2).attr("stroke", "#c05621").attr("stroke-width", 2).attr("marker-end", marker("#c05621"));
    if (r < N - 1) svg.append("line").attr("x1", cx + cw / 2).attr("y1", cy + ch - 4).attr("x2", cx + cw / 2).attr("y2", cy + ch + 4).attr("stroke", "#2b6cb0").attr("stroke-width", 2).attr("marker-end", marker("#2b6cb0"));
  }
}
for (var c2 = 0; c2 < N; c2++) {
  svg.append("line").attr("x1", x0 + c2 * cw + cw / 2).attr("y1", y0 + N * ch - 2).attr("x2", x0 + c2 * cw + cw / 2).attr("y2", y0 + N * ch + 26).attr("stroke", "#2b6cb0").attr("stroke-width", 2.5).attr("marker-end", marker("#2b6cb0"));
  svg.append("text").attr("x", x0 + c2 * cw + cw / 2).attr("y", y0 + N * ch + 42).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#2b6cb0").attr("font-weight", "bold").text("out col " + c2);
}
var tx = 600;
svg.append("text").attr("x", tx).attr("y", 90).attr("font-size", 13).attr("font-weight", "bold").text("What the numbers mean");
[["Cells busy per cycle (steady state)", N * N + " MACs  (N²)"], ["Fill / drain latency", (2 * N - 2) + " cycles  (2N − 2)"], ["Activations read from memory", "once, then reused across the row"], ["Partial sums", "never leave the array until finished"]].forEach(function (l, i) {
  svg.append("text").attr("x", tx).attr("y", 118 + i * 38).attr("font-size", 12).attr("fill", "#555").text(l[0]);
  svg.append("text").attr("x", tx).attr("y", 134 + i * 38).attr("font-size", 13).attr("font-weight", "bold").text(l[1]);
});
var n2 = 128, flopsPerMxu = n2 * n2 * 2 * 0.94e9;
svg.append("text").attr("x", tx).attr("y", 292).attr("font-size", 13).attr("font-weight", "bold").text("Scale it to a real MXU");
svg.append("text").attr("x", tx).attr("y", 312).attr("font-size", 12).attr("fill", "#444").text("128 × 128 = " + (n2 * n2).toLocaleString("en-US") + " MACs/cycle × 2 FLOPs × 0.94 GHz");
svg.append("text").attr("x", tx).attr("y", 330).attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#c05621").text("≈ " + (flopsPerMxu / 1e12).toFixed(1) + " TFLOPS per MXU");
svg.append("text").attr("x", tx).attr("y", 350).attr("font-size", 12).attr("fill", "#444").text("TPU v3 chip: 4 MXUs → ≈ " + (4 * flopsPerMxu / 1e12).toFixed(0) + " TFLOPS bf16 ✓");
svg.append("text").attr("x", 20).attr("y", H - 12).attr("font-size", 11).attr("fill", "#666").text("Row r's input enters r cycles late (skew), so the wavefront reaches cell (r, c) at cycle r + c; after the pipeline fills, a new result row leaves every cycle.");
```

## 6.3 🔵 TPU generations (public peak figures, per chip)

```d3
var gens = [["v2", 2017, 45, 16, 0], ["v3", 2018, 123, 32, 0], ["v4", 2021, 275, 32, 0], ["v5e", 2023, 197, 16, 0], ["v5p", 2023, 459, 95, 0], ["v6e (Trillium)", 2024, 918, 32, 0], ["v7 (Ironwood)", 2025, 4614, 192, 1]];
var W = 920, H = 440, m = { l: 70, r: 24, t: 70, b: 70 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sy = d3.scaleLog().domain([10, 10000]).range([H - m.b, m.t]);
var gw = (W - m.l - m.r) / gens.length;
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Google TPU: peak compute per chip (TFLOPS, log scale) and HBM capacity");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("bf16 for v2–v6e; the v7 (Ironwood) figure is quoted for FP8, so it is not directly comparable");
[10, 100, 1000, 10000].forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#666").text(v);
});
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
gens.forEach(function (g, i) {
  var gx = m.l + i * gw + gw / 2, bw = gw * 0.62;
  svg.append("rect").attr("x", gx - bw / 2).attr("y", sy(g[2])).attr("width", bw).attr("height", H - m.b - sy(g[2])).attr("fill", g[4] ? "#e08a4b" : "#4e93cf").attr("stroke", g[4] ? "#c05621" : null).attr("stroke-dasharray", g[4] ? "5 3" : null).attr("fill-opacity", g[4] ? 0.7 : 1);
  svg.append("text").attr("x", gx).attr("y", sy(g[2]) - 18).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").text(g[2]);
  svg.append("text").attr("x", gx).attr("y", sy(g[2]) - 5).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(g[4] ? "FP8" : "bf16");
  svg.append("text").attr("x", gx).attr("y", H - m.b + 18).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text(g[0]);
  svg.append("text").attr("x", gx).attr("y", H - m.b + 34).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(g[1]);
  svg.append("text").attr("x", gx).attr("y", H - m.b + 50).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#2e7d4f").attr("font-weight", "bold").text(g[3] + " GB HBM");
});
```

| Generation | Per-chip peak | HBM per chip | Pod / slice scale | Notes |
|:--|:--|:--|:--|:--|
| TPU v1 (2015) | 92 TOPS INT8 | 8 GiB DDR3 | PCIe card | Inference only, 256 × 256 8-bit MAC array |
| v2 / v3 | ≈ 45 / 123 TFLOPS bf16 | 16 / 32 GB | up to 256 / 1,024 chips | First training TPUs; introduced **bfloat16** |
| v4 | ≈ 275 TFLOPS bf16 | 32 GB | 4,096 chips, 3-D torus + **optical circuit switches** | SparseCore |
| v5e | ≈ 197 TFLOPS bf16 | 16 GB (~819 GB/s) | 256 chips, 2-D torus | Cost-efficient training / inference |
| v5p | ≈ 459 TFLOPS bf16 | 95 GB (~2.8 TB/s) | up to 8,960 chips | Performance tier |
| v6e (**Trillium**) | ≈ 918 TFLOPS bf16 | 32 GB (~1.6 TB/s) | 256 chips, 2-D torus | ≈ 4.7× v5e compute; doubled HBM and ICI bandwidth |
| v7 (**Ironwood**) | ≈ 4.6 PFLOPS (FP8) | 192 GB HBM | up to ~9,216 chips | Inference-focused flagship; two TensorCores, four SparseCores |

*Figures are public peak numbers rounded for this sheet; check Google Cloud documentation for current specifications, as they are revised with each release.*

## 6.4 🟢 Pods and the interconnect

TPU chips are wired directly to their neighbours in a **torus** (the edges wrap around), so collective operations such as all-reduce use many parallel short links without a central switch.

```d3
var W = 900, H = 440, n = 4, sp = 120, x0 = 190, y0 = 70;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("A 4 × 4 slice of chips in a 2-D torus (wrap-around links in orange)");
function px(i) { return x0 + i * sp; } function py(j) { return y0 + j * 90; }
for (var j = 0; j < n; j++) for (var i = 0; i < n; i++) {
  if (i < n - 1) svg.append("line").attr("x1", px(i)).attr("y1", py(j)).attr("x2", px(i + 1)).attr("y2", py(j)).attr("stroke", "#2b6cb0").attr("stroke-width", 3);
  if (j < n - 1) svg.append("line").attr("x1", px(i)).attr("y1", py(j)).attr("x2", px(i)).attr("y2", py(j + 1)).attr("stroke", "#2b6cb0").attr("stroke-width", 3);
}
for (var j2 = 0; j2 < n; j2++) svg.append("path").attr("d", "M" + px(n - 1) + "," + py(j2) + " C" + (px(n - 1) + 70) + "," + (py(j2) + 34) + " " + (px(0) - 70) + "," + (py(j2) + 34) + " " + px(0) + "," + py(j2)).attr("fill", "none").attr("stroke", "#e08a4b").attr("stroke-width", 2.5).attr("stroke-dasharray", "6 4");
for (var i2 = 0; i2 < n; i2++) svg.append("path").attr("d", "M" + px(i2) + "," + py(n - 1) + " C" + (px(i2) + 40) + "," + (py(n - 1) + 56) + " " + (px(i2) + 40) + "," + (py(0) - 56) + " " + px(i2) + "," + py(0)).attr("fill", "none").attr("stroke", "#e08a4b").attr("stroke-width", 2.5).attr("stroke-dasharray", "6 4");
for (var j3 = 0; j3 < n; j3++) for (var i3 = 0; i3 < n; i3++) {
  svg.append("circle").attr("cx", px(i3)).attr("cy", py(j3)).attr("r", 20).attr("fill", "#cfe3f7").attr("stroke", "#333").attr("stroke-width", 2);
  svg.append("text").attr("x", px(i3)).attr("y", py(j3) + 4).attr("text-anchor", "middle").attr("font-size", 11).attr("font-weight", "bold").text("TPU");
}
svg.append("text").attr("x", 20).attr("y", 80).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#2b6cb0").text("ICI links");
svg.append("text").attr("x", 20).attr("y", 96).attr("font-size", 11).attr("fill", "#444").text("4 per chip (±x, ±y)");
svg.append("text").attr("x", 20).attr("y", 130).attr("font-size", 12).attr("font-weight", "bold").attr("fill", "#c05621").text("wrap-around");
svg.append("text").attr("x", 20).attr("y", 146).attr("font-size", 11).attr("fill", "#444").text("halves the max hops");
svg.append("text").attr("x", 20).attr("y", 190).attr("font-size", 11).attr("fill", "#444").text("16 × 16 = 256 chips");
svg.append("text").attr("x", 20).attr("y", 206).attr("font-size", 11).attr("fill", "#444").text("= one v5e / v6e pod");
svg.append("text").attr("x", 20).attr("y", 250).attr("font-size", 11).attr("fill", "#444").text("v4 / v5p / v7 use a 3-D");
svg.append("text").attr("x", 20).attr("y", 266).attr("font-size", 11).attr("fill", "#444").text("torus and optical circuit");
svg.append("text").attr("x", 20).attr("y", 282).attr("font-size", 11).attr("fill", "#444").text("switches to reconfigure");
svg.append("text").attr("x", 20).attr("y", 298).attr("font-size", 11).attr("fill", "#444").text("slices on demand.");
svg.append("text").attr("x", W / 2).attr("y", H - 34).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("In an n × n torus the longest shortest-path is n/2 + n/2 = n hops (here 4) instead of 2(n − 1) = 6 in a plain mesh.");
svg.append("text").attr("x", W / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text("Slices of a pod are connected over ICI; separate pods are joined through the data-centre network (\"multislice\" training).");
```

## 6.5 🔵 TPU vs. GPU vs. CPU, and other accelerators

| | **CPU** | **GPU** | **TPU** |
|:--|:--|:--|:--|
| Design | General purpose | Programmable massively parallel | Fixed-function matrix engine + vector/scalar units |
| Programming | Any language | CUDA / ROCm / SYCL / Vulkan | **XLA** compiler via JAX, TensorFlow, PyTorch/XLA |
| Memory model | Hardware caches | Caches + shared memory | Software-managed scratchpads + HBM |
| Flexibility | Highest | High (graphics, HPC, AI) | Best for dense tensor workloads; irregular code is awkward |
| Availability | Everywhere | Buy or rent | **Google Cloud only** (plus Edge TPU / Coral hardware for small models) |
| Strength | Control-heavy code | Ecosystem, versatility | Perf/W and scale for large-model training and serving |

**Other accelerators**

| Family | Idea |
|:--|:--|
| **NPUs** (Apple Neural Engine, Qualcomm Hexagon, Intel / AMD NPUs) | Low-power INT8/FP16 matrix engines in laptops and phones, quoted in **TOPS**; Windows "Copilot+" PCs require ≥ 40 TOPS |
| **Edge TPU (Coral)** | ≈ 4 TOPS INT8 at ~2 W for small quantised models |
| **AWS Trainium / Inferentia** | Amazon's training and inference ASICs |
| **Wafer-scale (Cerebras)** | One wafer-sized chip with huge on-chip SRAM |
| **SRAM-centric inference (Groq LPU)** | Deterministic dataflow with large on-chip SRAM, very low latency |
| **FPGAs** | Reconfigurable logic; flexible, low latency, harder to program |
| **Datacenter DPUs / SmartNICs** | Offload networking, storage and security from the CPU |

⚠️ **TOPS ≠ real speed.** Compare at the same precision, and look at memory bandwidth and software support — a high TOPS number is useless if the model doesn't fit or the framework doesn't map to the hardware.

---

# 7. Power, Cooling and Platform

## 7.1 🔵 Power supply sizing

Power in watts $P = V\times I$. A PC's PSU converts AC to DC rails (mainly **12 V**). Size it from the **peak** draw of the CPU and GPU, plus headroom for transients and efficiency.

```d3
var parts = [["CPU (sustained boost)", 125, "#4e93cf"], ["GPU", 320, "#d9703a"], ["Motherboard + RAM", 50, "#7aa04e"], ["SSDs / drives", 15, "#8e44ad"], ["Fans, USB, RGB, other", 25, "#999999"]];
var total = d3.sum(parts, function (p) { return p[1]; }), headroom = 1.3, rec = total * headroom, eff = 0.9;
var steps = [450, 550, 650, 750, 850, 1000, 1200], psu = steps.filter(function (s) { return s >= rec; })[0];
var W = 900, H = 340, x0 = 40, bw = 800, y0 = 100;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, psu]).range([0, bw]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Example power budget and PSU choice");
var x = x0;
parts.forEach(function (p) {
  svg.append("rect").attr("x", x).attr("y", y0).attr("width", sx(p[1])).attr("height", 54).attr("fill", p[2]).attr("stroke", "#fff");
  if (sx(p[1]) > 40) svg.append("text").attr("x", x + sx(p[1]) / 2).attr("y", y0 + 32).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").attr("fill", "#fff").text(p[1] + " W");
  svg.append("text").attr("x", x + sx(p[1]) / 2).attr("y", y0 - 10).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#444").text(p[0]);
  x += sx(p[1]);
});
svg.append("rect").attr("x", x0).attr("y", y0).attr("width", bw).attr("height", 54).attr("fill", "none").attr("stroke", "#333").attr("stroke-width", 2);
svg.append("line").attr("x1", x0 + sx(rec)).attr("x2", x0 + sx(rec)).attr("y1", y0 - 22).attr("y2", y0 + 76).attr("stroke", "#c0392b").attr("stroke-width", 2.5).attr("stroke-dasharray", "6 4");
svg.append("text").attr("x", x0 + sx(rec) - 6).attr("y", y0 + 92).attr("text-anchor", "end").attr("font-size", 12).attr("fill", "#c0392b").attr("font-weight", "bold").text("sum × " + headroom + " = " + rec.toFixed(0) + " W");
svg.append("text").attr("x", x0 + bw).attr("y", y0 + 76).attr("text-anchor", "end").attr("font-size", 12).attr("fill", "#2e7d4f").attr("font-weight", "bold").text("choose a " + psu + " W PSU");
svg.append("text").attr("x", x0).attr("y", y0 + 76).attr("font-size", 12).attr("fill", "#333").text("DC load = " + total + " W");
svg.append("text").attr("x", x0).attr("y", 220).attr("font-size", 13).attr("font-weight", "bold").text("At the wall");
svg.append("text").attr("x", x0).attr("y", 242).attr("font-size", 12).attr("fill", "#444").text("A PSU that is " + (eff * 100) + " % efficient (80 PLUS Gold at mid load) draws " + total + " / " + eff + " = " + (total / eff).toFixed(0) + " W from the socket; the " + (total / eff - total).toFixed(0) + " W difference is heat inside the PSU.");
svg.append("text").attr("x", x0).attr("y", 270).attr("font-size", 12).attr("fill", "#444").text("Load " + (total / psu * 100).toFixed(0) + " % of the " + psu + " W rating — the efficiency sweet spot of most PSUs is 40–70 % load.");
svg.append("text").attr("x", x0).attr("y", 298).attr("font-size", 11).attr("fill", "#666").text("GPUs and CPUs can spike far above their average power for milliseconds (transients); quality ATX 3.x PSUs are specified to tolerate this.");
```

| Topic | Notes |
|:--|:--|
| **80 PLUS** | Efficiency certification at 20/50/100 % load: Bronze ≈ 82–85 %, Gold ≈ 87–90 %, Platinum ≈ 89–92 %, Titanium ≈ 90–94 % |
| **Rails** | 12 V carries almost everything; 5 V / 3.3 V for legacy parts. Check **single-rail** capacity for GPUs |
| **Connectors** | 24-pin ATX, 4/8-pin CPU (EPS), PCIe 6+2-pin (150 W each), **12V-2x6** (up to 600 W; seat fully, avoid sharp bends) |
| **UPS** | Battery backup; size by watts *and* VA, protects against outages and surges |
| **Cost of power** | $\text{kWh} = \text{W}\times\text{hours}/1000$; 600 W for 8 h/day ≈ 1.75 MWh/year |

## 7.2 🔴 Cooling and thermal resistance

All electrical power ends up as heat. Temperature rise follows an "Ohm's law for heat":

$$
T_{\text{junction}} = T_{\text{ambient}} + P\times(R_{jc}+R_{\text{TIM}}+R_{sa})
$$

where each $R$ is a **thermal resistance** in °C/W (die→case, thermal paste, heatsink→air).

```d3
var P = 125, Tamb = 25, Rs = [["Cooler → air (R_sa)", 0.15, "#4e93cf"], ["Thermal paste / lid (R_TIM)", 0.05, "#d9a63a"], ["Die → case (R_jc)", 0.20, "#d9583a"]];
var Tmax = 100, Rtot = d3.sum(Rs, function (r) { return r[1]; });
var W = 880, H = 400, m = { l: 80, r: 24, t: 70, b: 80 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sy = d3.scaleLinear().domain([0, 110]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Temperature along the cooling path at " + P + " W");
svg.append("text").attr("x", W / 2).attr("y", 44).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("ΔT = P × R for each layer · ambient " + Tamb + " °C · total R = " + Rtot.toFixed(2) + " °C/W");
sy.ticks(6).forEach(function (v) {
  svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(v)).attr("y2", sy(v)).attr("stroke", "#eee");
  svg.append("text").attr("x", m.l - 8).attr("y", sy(v) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#666").text(v + " °C");
});
var levels = [["Room air", Tamb]], T = Tamb;
Rs.forEach(function (r) { T += P * r[1]; levels.push([r[0].split(" (")[0].replace("Cooler → air", "Cooler base").replace("Thermal paste / lid", "Case / lid").replace("Die → case", "Die junction"), T]); });
var cw = (W - m.l - m.r) / levels.length;
levels.forEach(function (l, i) {
  var x = m.l + i * cw + 20;
  svg.append("rect").attr("x", x).attr("y", sy(l[1])).attr("width", cw - 40).attr("height", H - m.b - sy(l[1])).attr("fill", d3.interpolateRgb("#9bc3e6", "#e0574f")(l[1] / 110)).attr("opacity", 0.9);
  svg.append("text").attr("x", x + (cw - 40) / 2).attr("y", sy(l[1]) - 8).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", "bold").text(l[1].toFixed(1) + " °C");
  svg.append("text").attr("x", x + (cw - 40) / 2).attr("y", H - m.b + 20).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text(l[0]);
  if (i > 0) svg.append("text").attr("x", x + (cw - 40) / 2).attr("y", H - m.b + 38).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text("+" + (P * Rs[i - 1][1]).toFixed(1) + " °C (" + Rs[i - 1][1] + " °C/W)");
});
svg.append("line").attr("x1", m.l).attr("x2", W - m.r).attr("y1", sy(Tmax)).attr("y2", sy(Tmax)).attr("stroke", "#c0392b").attr("stroke-width", 2).attr("stroke-dasharray", "7 4");
svg.append("text").attr("x", W - m.r - 4).attr("y", sy(Tmax) - 6).attr("text-anchor", "end").attr("font-size", 12).attr("fill", "#c0392b").attr("font-weight", "bold").text("throttle limit ≈ " + Tmax + " °C");
svg.append("text").attr("x", m.l).attr("y", H - 18).attr("font-size", 12).attr("fill", "#444").text("Maximum sustained power before throttling: (" + Tmax + " − " + Tamb + ") / " + Rtot.toFixed(2) + " = " + ((Tmax - Tamb) / Rtot).toFixed(0) + " W.  A better cooler (lower R_sa) or cooler air raises that limit.");
```

| Topic | Notes |
|:--|:--|
| **Thermal throttling** | Chips reduce clocks near T<sub>j,max</sub> (≈ 95–105 °C for CPUs, 83–110 °C hot-spot for GPUs). Sustained performance = what the cooling can remove |
| **Air vs. liquid** | Tower air coolers are quiet and reliable; AIO liquid coolers move heat to a radiator; custom loops and data-centre direct-to-chip cooling handle > 500 W parts |
| **Airflow** | Front/bottom intake, rear/top exhaust; positive pressure + dust filters; keep cable clutter away from fans |
| **Thermal paste / pads** | Thin even layer; pads for VRAM and VRM; re-paste after years of use if temperatures drift up |
| **Memory and SSD heat** | NVMe controllers throttle above ~70–85 °C; GDDR6X / HBM run hot — monitor memory-junction temperature |
| **Idle / low-power states** | C-states (CPU), ASPM (PCIe), APST (NVMe), P-states — matter for laptops and always-on servers |

## 7.3 🔵 Form factors and slots

| Item | Common sizes |
|:--|:--|
| **Motherboard** | **ATX** 305×244 mm, **micro-ATX** 244×244, **mini-ITX** 170×170, E-ATX / server boards |
| **CPU sockets** | Intel LGA 1700/1851; AMD AM4 (DDR4) / **AM5** (DDR5, LGA); servers: LGA 4677/…, SP5; ARM servers: soldered / LGA |
| **RAM** | DIMM (desktop), SO-DIMM (laptop), CAMM2 (new compact), soldered LPDDR |
| **Storage** | 3.5″ / 2.5″ SATA, M.2 2280, U.2, E1.S/E3.S |
| **GPUs** | Dual-/triple-slot, 2.5–4 slot-wide high-end cards; data-center SXM/OAM modules (not slot cards) |
| **I/O speeds** | USB 3.2 Gen2 10 Gb/s · USB4 40 Gb/s · Thunderbolt 4 40 Gb/s · Thunderbolt 5 80 (120) Gb/s · 1 / 2.5 / 10 / 25 / 100 GbE ≈ 0.125 / 0.31 / 1.25 / 3.1 / 12.5 GB/s |

## 7.4 🔴 Finding the bottleneck

A system is as fast as its **slowest critical resource**. Measure, don't guess:

| Symptom | Likely bottleneck | How to confirm | Fix |
|:--|:--|:--|:--|
| One CPU core at 100 %, others idle | Single-thread limited | `htop` per-core view | Faster cores; parallelise |
| All cores 100 % | CPU throughput | `top`, `perf` | More cores / better algorithm |
| High **iowait**, slow disk | Storage | `iostat -x 1`, queue depth, latency | NVMe, more IOPS, caching |
| Memory use near 100 %, swap active | RAM capacity | `free -h`, `vmstat 1` (si/so) | More RAM, fix leaks |
| CPU busy but IPC low, stalled | Memory bandwidth / latency | `perf stat` (cache-misses), Intel VTune, roofline | Faster / more RAM channels, better locality |
| GPU at 100 % util | GPU compute or VRAM bandwidth | `nvidia-smi dmon` | Optimise kernels, precision, bigger GPU |
| GPU util low, CPU thread at 100 % | Data pipeline / launch overhead | profiler timeline | More data-loader workers, batching, faster storage |
| Frames/throughput drop after minutes | Thermal or power throttling | `sensors`, `nvidia-smi -q -d PERFORMANCE` | Cooling, power limits |
| Network saturated | NIC / link | `iftop`, `ethtool` | Faster NIC, tune offloads |

## 7.5 💡 Hardware security notes

- **CPU side-channels:** Spectre / Meltdown / MDS-class bugs abuse speculative execution and shared caches. Keep **microcode + OS** updated; multi-tenant systems may disable SMT or apply core scheduling. Mitigations can cost a few % to tens of % on some workloads.
- **Rowhammer:** DRAM bit flips from hammering adjacent rows — prefer **ECC** memory in sensitive systems and keep firmware current.
- **DMA attacks:** Thunderbolt/PCIe devices can read memory unless an **IOMMU** (VT-d / AMD-Vi, "Kernel DMA Protection") is enabled.
- **Boot and firmware:** Enable **Secure Boot** and **TPM 2.0**, set a firmware password, update **BIOS/UEFI, SSD, NIC and BMC** firmware; restrict BMC/IPMI networks.
- **Disk encryption:** Prefer **OS-level full-disk encryption** (LUKS / BitLocker / FileVault) over relying only on SSD "self-encrypting" features — vendor firmware flaws have been found in the past. For decommissioning use NVMe **Sanitize / crypto-erase** (or physical destruction), not a quick format. Flash wear-levelling means normal overwrite tools can't reliably erase every cell.
- **Supply chain & physical access:** Hardware implants, evil-maid attacks and malicious USB devices are real; control physical access and verify firmware integrity where it matters.

---

# 8. Tools, Troubleshooting and Reference

## 8.1 🔵 Commands cheat sheet (Linux, with Windows equivalents)

```text
# --- CPU ---
lscpu                       # model, cores, threads, caches, NUMA, flags (avx2, avx512, vmx…)
lscpu -e                    # per-logical-CPU table (core, socket, max/min MHz)
lstopo --no-io              # hwloc: draw the cache / NUMA topology
numactl -H                  # NUMA nodes and distances
turbostat --quiet           # real frequency, C-states, package power (root)
perf stat -d ./app          # cycles, instructions (IPC), cache and branch misses
stress-ng --cpu 0 --timeout 60s    # sustained CPU load (thermal test)

# --- RAM ---
free -h                     # used / available / swap
vmstat 1                    # si/so = swapping, wa = IO wait
sudo dmidecode -t memory    # DIMM sizes, speed (MT/s), configured speed, ECC, slot map
memtester 2G 1              # user-space memory test (or boot MemTest86 for a thorough test)

# --- Storage / NVMe ---
lsblk -d -o NAME,SIZE,ROTA,MODEL    # ROTA=1 means spinning disk
sudo nvme list                      # NVMe drives, firmware
sudo nvme smart-log /dev/nvme0      # temperature, percentage_used, data_units_written, media_errors
sudo smartctl -a /dev/nvme0         # same via smartmontools (also for SATA: smartctl -a /dev/sda)
sudo nvme id-ctrl /dev/nvme0 | head # queues, features, namespaces
iostat -x 1                         # %util, await, r/s w/s per device
fio --name=randread --filename=/mnt/test.bin --size=4G --bs=4k --rw=randread \
    --iodepth=32 --ioengine=libaio --direct=1 --runtime=30 --time_based    # 4K random-read IOPS
fio --name=seq --filename=/mnt/test.bin --size=8G --bs=1M --rw=write --iodepth=8 --direct=1
sudo nvme format /dev/nvme0n1 --ses=1   # crypto-erase / secure erase (DESTROYS DATA)

# --- GPU ---
nvidia-smi                          # utilisation, VRAM, power, clocks, processes
nvidia-smi dmon -s pucm             # live power / util / clocks / memory
nvidia-smi -q -d PERFORMANCE        # throttle reasons
nvidia-smi topo -m                  # NVLink / PCIe topology between GPUs
rocm-smi                            # AMD equivalent
nvtop                               # htop-like for GPUs

# --- Sensors, PCIe, general ---
sensors                             # temperatures and fan speeds (lm-sensors)
lspci -vv | grep -E "LnkCap|LnkSta"   # PCIe link speed / width (verify x16 Gen4/5!)
sudo dmidecode -t bios,baseboard    # BIOS version and board model
```

| Task | Windows |
|:--|:--|
| Hardware overview | `msinfo32`, Task Manager → Performance, `systeminfo` |
| RAM details | `wmic memorychip get Capacity,Speed,ConfiguredClockSpeed,PartNumber` (or PowerShell `Get-CimInstance Win32_PhysicalMemory`) |
| Disks / SMART-like data | `Get-PhysicalDisk \| Get-StorageReliabilityCounter` |
| GPU | `nvidia-smi`, Task Manager → GPU, `dxdiag` |
| Sensors | HWiNFO, HWMonitor, Core Temp |
| Benchmarks | Cinebench / Geekbench (CPU), CrystalDiskMark / fio (disk), 3DMark / vendor tools (GPU), MemTest86 (RAM) |

## 8.2 🔵 Reading a spec sheet — what to check

| Component | Look for | Beware |
|:--|:--|:--|
| **CPU** | Cores/threads, base **and** boost clock, cache, TDP / max turbo power, memory channels, PCIe lanes & generation, socket | Boost clocks apply to 1–2 cores; "TDP" ≠ real power |
| **RAM** | MT/s, CL, capacity per DIMM, channels, ranks, ECC, XMP/EXPO, voltage | Mixed kits, 4-DIMM configs lower the max speed |
| **SSD** | Interface (NVMe PCIe x4 vs SATA), **sustained** write, DRAM or HMB, TBW/DWPD, controller, NAND type | "Up to" speeds are peak, short-burst, empty-drive figures |
| **GPU** | VRAM size and **bandwidth**, bus width, TFLOPS at the precision you use, TDP, PCIe lanes | Compare architectures, not just core counts; check cooler length/slots and PSU connector |
| **PSU** | Wattage, 80 PLUS grade, ATX 3.x / 12V-2x6, protections (OCP, OVP, SCP), warranty | Cheap units list "peak" wattage |
| **Motherboard** | Chipset, VRM quality, PCIe/M.2 slot lane sharing, DIMM slots, BIOS support for your CPU | Some M.2 slots disable SATA ports; check lane sharing in the manual |

## 8.3 🔵 Unit and formula quick reference

| Quantity | Formula / value |
|:--|:--|
| Bits ↔ bytes | 1 B = 8 b; 1 GB/s = 8 Gb/s |
| Memory bandwidth | $\text{MT/s}\times\text{bytes per transfer}\times\text{channels}$ (or $\text{bits}\times\text{Gbps}/8$) |
| DRAM latency (ns) | $\text{cycles}\times2000/\text{MT/s}$ |
| PCIe per lane | $\text{GT/s}\times\text{enc.}/8$: Gen3 0.985 · Gen4 1.97 · Gen5 3.94 · Gen6 ≈ 7.56 GB/s |
| CPU time | $\text{IC}\times\text{CPI}/f$ |
| Peak FLOPS | $\text{lanes}\times2\times f$ (FMA) |
| Amdahl | $1/\big((1-p)+p/N\big)$ |
| AMAT | $t_{hit}+\text{miss rate}\times t_{penalty}$ |
| Roofline | $\min(\text{Peak},\ \text{BW}\times\text{AI})$ |
| Dynamic power | $\alpha C V^2 f$ |
| Junction temperature | $T_{amb}+P\sum R_\theta$ |
| DWPD | $\text{TBW}/(\text{capacity}\times365\times\text{years})$ |
| Write amplification | NAND writes / host writes |
| Page walk | 4 levels × 9 bits + 12-bit offset (x86-64, 4 KiB pages) |
| LLM inference memory | $\text{params}\times\text{bytes/param}$ + KV cache + activations |
| Adam training memory | ≈ 16 B / parameter (mixed precision) + activations |
| HDD avg rotational latency | $30000/\text{rpm}$ ms |
| Energy | $\text{kWh}=\text{W}\times\text{h}/1000$ |

## 8.4 💡 Ten things to remember

1. **Memory is the bottleneck more often than compute** — look at bandwidth, latency and cache behaviour before blaming the CPU.
2. Each step down the hierarchy is ~10× slower: registers → L1 → L2 → L3 → DRAM → NVMe → HDD.
3. **MT/s is not MHz and CL is not nanoseconds**: latency(ns) = CL × 2000 / MT/s.
4. Fill **all memory channels** — dual-channel RAM doubles bandwidth for free.
5. NVMe wins on **parallelism and bandwidth**; for everyday latency all SSDs feel alike. Keep SSDs cool and 10–20 % free.
6. SSD wear is **write amplification × host writes**; TBW / DWPD tells you the budget. RAID is not a backup.
7. GPUs are **throughput machines**: they need massive parallelism, coalesced memory access and enough VRAM to hold the model.
8. **Arithmetic intensity** decides whether you need more FLOPS or more bandwidth (roofline).
9. TPUs and NPUs trade flexibility for **efficiency on dense matrix math** (systolic arrays, bf16/INT8, compiler-scheduled memory).
10. **Heat is the real limit**: size the PSU for peaks, keep temperatures in check, update firmware, and secure the hardware like any other attack surface.

## 8.5 🟢 Glossary

| Term | Meaning |
|:--|:--|
| **IPC / CPI** | Instructions per cycle / cycles per instruction |
| **SIMD / SIMT** | One instruction on a vector / on a warp of threads |
| **SMT** | Simultaneous multithreading (Hyper-Threading) |
| **NUMA** | Non-uniform memory access: memory speed depends on which node holds it |
| **MMU / TLB** | Memory management unit / translation lookaside buffer |
| **MT/s, CL, tRCD, tRP** | DDR transfer rate and timing parameters |
| **ECC** | Error-correcting code memory |
| **HBM** | High Bandwidth Memory — stacked DRAM on an interposer |
| **GDDR** | Graphics DDR memory |
| **NAND / SLC–QLC** | Flash memory and bits-per-cell types |
| **FTL / GC / WAF** | Flash translation layer / garbage collection / write amplification factor |
| **TBW / DWPD** | Terabytes written / drive writes per day (endurance) |
| **NVMe** | Protocol for PCIe SSDs with many deep queues |
| **PCIe lane** | One bidirectional serial link; x4 / x16 = number of lanes |
| **SM / CU** | GPU compute unit (NVIDIA / AMD) |
| **Warp / wavefront** | Group of 32 (or 64) GPU threads executing in lock-step |
| **Tensor Core / MXU** | Matrix-multiply hardware in GPUs / TPUs |
| **bf16 / FP8 / INT8** | Reduced-precision number formats for AI |
| **Systolic array** | Grid of MAC cells passing data rhythmically between neighbours |
| **ICI / NVLink** | Inter-chip links (TPU / NVIDIA) |
| **TOPS / TFLOPS** | Tera operations (integer) / floating-point operations per second |
| **TDP** | Thermal design power — cooling target, not max draw |
| **PSU / PLUS rating** | Power supply unit / efficiency certification |
| **VRM** | Voltage regulator module on the board / GPU |

---

## © Copyright

**Hardware Cheatsheet — CPU · RAM · NVMe · GPU · TPU · Platform (Detailed Edition)**

Copyright © 2026 **Abdul Wahab Junaid** ([@aw-junaid](https://github.com/aw-junaid)). All rights reserved.

| | |
|:--|:--|
| 👤 Author | Abdul Wahab Junaid — Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer |
| 🐙 GitHub | <https://github.com/aw-junaid> |
| 🌐 Website & blog | <https://awjunaid.com> |
| 💼 LinkedIn | <https://www.linkedin.com/in/aw-junaid> |
| 📫 Contact | <awjunaid@proton.me> |

*Product and company names (Intel, AMD, NVIDIA, Google, Apple, Qualcomm, AWS, Cerebras, Groq and others) are trademarks of their respective owners. This is an independent study guide and is not affiliated with or endorsed by them.*

The text, formulas, worked examples and D3.js diagrams in this document may not be copied, redistributed or republished without permission from the author. When sharing or quoting, please credit **Abdul Wahab Junaid** and link back to <https://github.com/aw-junaid>.

<p align="center"><sub>Made with ❤️ by <a href="https://github.com/aw-junaid">aw-junaid</a> · <a href="https://awjunaid.com">awjunaid.com</a></sub></p>