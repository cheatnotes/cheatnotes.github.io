# Deep Learning Cheatsheet — Detailed Edition

**Author:** [Abdul Wahab Junaid](https://github.com/aw-junaid) (`aw-junaid`) · Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer

🌐 [awjunaid.com](https://awjunaid.com) · 💼 [LinkedIn](https://www.linkedin.com/in/aw-junaid) · 🐙 [GitHub](https://github.com/aw-junaid) · 📫 <awjunaid@proton.me>

© 2026 Abdul Wahab Junaid. All rights reserved.

> **How to read this file.** Every figure is a ` ```d3 ` block that draws into `container` (no imports, no external files). They render in viewers that support this convention; github.com shows them as plain code. Math uses `$...$` / `$$...$$` LaTeX.
>
> Legend used in headings: 🟢 concept · 🔵 formula/tool · 🔴 key mechanism · 💡 intuition / tip · 🧮 worked example

---

## Table of contents

1. [Neural Networks](#1-neural-networks)
   - [The neuron](#11--the-neuron) · [Architecture & notation](#12--architecture--notation) · [Activation functions](#13--activation-functions) · [Loss functions](#14--loss-functions) · [Gradient descent](#15--gradient-descent-and-its-variants) · [Learning rate & optimizers](#16--learning-rate-and-optimizers) · [Backpropagation](#17--backpropagation) · [Updating weights](#18--updating-weights) · [Initialization](#19--weight-initialization) · [Vanishing / exploding gradients](#110--vanishing-and-exploding-gradients) · [Overfitting & regularization](#111--overfitting-and-regularization) · [Dropout](#112--dropout)
2. [Convolutional Neural Networks](#2-convolutional-neural-networks)
   - [Why CNNs](#21--why-cnns) · [Convolution](#22--the-convolution-operation) · [Layer requirement](#23--convolutional-layer-requirement) · [Pooling](#24--pooling) · [Full architecture](#25--a-complete-cnn) · [Receptive field](#26--receptive-field) · [Batch normalization](#27--batch-normalization) · [Famous architectures](#28--famous-architectures)
3. [Recurrent Neural Networks (overview)](#3-recurrent-neural-networks-overview)
4. [Quick reference](#4-quick-reference)

---

# 1. Neural Networks

Neural networks are a class of models that are built with **layers**. Each layer transforms its input into a new representation; stacking many layers lets the network learn increasingly abstract features (edges → shapes → objects, for example). Commonly used types of neural networks include **convolutional** and **recurrent** neural networks.

## 1.1 🟢 The neuron

The neuron is the basic building block. It does two things:

1. **Linear step** — a weighted sum of its inputs plus a bias: $z = w^T x + b$
2. **Non-linear step** — pass $z$ through an activation function $g$: $a = g(z)$

```d3
var W = 720, H = 270;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "na").attr("viewBox", "0 0 10 10")
  .attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto")
  .append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");

var ins = [{ y: 55, l: "x₁", w: "w₁" }, { y: 135, l: "x₂", w: "w₂" }, { y: 215, l: "x₃", w: "w₃" }];
ins.forEach(function (d) {
  var y2 = 135 + (d.y - 135) * 0.3;
  svg.append("circle").attr("cx", 60).attr("cy", d.y).attr("r", 20).attr("fill", "#8fd18b").attr("stroke", "#222");
  svg.append("text").attr("x", 60).attr("y", d.y + 5).attr("text-anchor", "middle").attr("font-size", 15).text(d.l);
  svg.append("line").attr("x1", 82).attr("y1", d.y).attr("x2", 261).attr("y2", y2).attr("stroke", "#444").attr("marker-end", "url(#na)");
  svg.append("text").attr("x", 150).attr("y", d.y + (y2 - d.y) * 0.38 - 7).attr("text-anchor", "middle").attr("font-size", 14).attr("fill", "#b03030").text(d.w);
});
svg.append("circle").attr("cx", 290).attr("cy", 135).attr("r", 28).attr("fill", "#fff").attr("stroke", "#222").attr("stroke-width", 1.5);
svg.append("text").attr("x", 290).attr("y", 144).attr("text-anchor", "middle").attr("font-size", 26).text("Σ");
svg.append("line").attr("x1", 290).attr("y1", 38).attr("x2", 290).attr("y2", 105).attr("stroke", "#444").attr("marker-end", "url(#na)");
svg.append("text").attr("x", 290).attr("y", 30).attr("text-anchor", "middle").attr("font-size", 14).attr("fill", "#b03030").text("bias b");
svg.append("line").attr("x1", 319).attr("y1", 135).attr("x2", 399).attr("y2", 135).attr("stroke", "#444").attr("marker-end", "url(#na)");
svg.append("text").attr("x", 359).attr("y", 125).attr("text-anchor", "middle").attr("font-size", 14).text("z");
svg.append("rect").attr("x", 402).attr("y", 105).attr("width", 80).attr("height", 60).attr("rx", 8).attr("fill", "#fff4d9").attr("stroke", "#222").attr("stroke-width", 1.5);
svg.append("text").attr("x", 442).attr("y", 142).attr("text-anchor", "middle").attr("font-size", 18).text("g(z)");
svg.append("line").attr("x1", 483).attr("y1", 135).attr("x2", 575).attr("y2", 135).attr("stroke", "#444").attr("marker-end", "url(#na)");
svg.append("text").attr("x", 585).attr("y", 141).attr("font-size", 16).text("a = g(z)");
svg.append("text").attr("x", 290).attr("y", 258).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#555")
  .text("inputs → weighted sum + bias → activation → output");
```

## 1.2 🟢 Architecture & notation

A network is organised as an **input layer**, one or more **hidden layers**, and an **output layer**. The vocabulary is described in the figure below:

```d3
var W = 720, H = 300;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff");

var layers = [
  { n: 3, x: 60,  c: "#8fd18b", l: "Input layer" },
  { n: 4, x: 210, c: "#8fb8e0", l: "Hidden layer 1" },
  { n: 4, x: 310, c: "#8fb8e0", l: "" },
  { n: 4, x: 480, c: "#8fb8e0", l: "Hidden layer k" },
  { n: 2, x: 650, c: "#f28b82", l: "Output layer" }
];
layers.forEach(function (L) {
  L.p = d3.range(L.n).map(function (i) { return { x: L.x, y: 125 + (i - (L.n - 1) / 2) * 50 }; });
});
var edges = svg.append("g").attr("stroke", "#999").attr("stroke-width", 0.8).attr("opacity", 0.7);
function line(a, b) { edges.append("line").attr("x1", a.x).attr("y1", a.y).attr("x2", b.x).attr("y2", b.y); }
for (var i = 0; i < layers.length - 1; i++) {
  if (i === 2) continue;
  layers[i].p.forEach(function (a) { layers[i + 1].p.forEach(function (b) { line(a, b); }); });
}
layers[2].p.forEach(function (a) { line(a, { x: a.x + 50, y: 125 }); });
layers[3].p.forEach(function (b) { line({ x: b.x - 50, y: 125 }, b); });
svg.append("text").attr("x", 395).attr("y", 133).attr("text-anchor", "middle").attr("font-size", 22).text("···");
layers.forEach(function (L) {
  svg.selectAll(null).data(L.p).enter().append("circle")
    .attr("cx", function (d) { return d.x; }).attr("cy", function (d) { return d.y; })
    .attr("r", 15).attr("fill", L.c).attr("stroke", "#222").attr("stroke-width", 1.5);
  svg.append("text").attr("x", L.x).attr("y", 280).attr("text-anchor", "middle")
    .attr("font-family", "sans-serif").attr("font-size", 14).text(L.l);
});
```

**Notation.** By noting $i$ the $i^{th}$ layer of the network and $j$ the $j^{th}$ hidden unit of the layer, we have:

$$
\boxed{z_j^{[i]} = {w_j^{[i]}}^T x + b_j^{[i]}}
$$

where we note $w$, $b$, $z$ the weight, bias and output respectively.

**Vectorised form** (whole layer at once). With $a^{[0]} = x$:

$$
z^{[i]} = W^{[i]}\,a^{[i-1]} + b^{[i]}, \qquad a^{[i]} = g^{[i]}\!\left(z^{[i]}\right)
$$

If layer $i-1$ has $n_{i-1}$ units and layer $i$ has $n_i$ units, then $W^{[i]} \in \mathbb{R}^{n_i \times n_{i-1}}$ and $b^{[i]} \in \mathbb{R}^{n_i}$.

**Forward propagation** simply applies this formula layer by layer, from the input to the output $\hat y = a^{[L]}$.

🧮 **Counting parameters** for the 3 → 4 → 4 → 2 network (ignoring the "···" in the figure):

| Layer | Weights | Biases | Total |
|:--|:-:|:-:|:-:|
| Input → Hidden 1 | $3 \times 4 = 12$ | 4 | 16 |
| Hidden 1 → Hidden 2 | $4 \times 4 = 16$ | 4 | 20 |
| Hidden 2 → Output | $4 \times 2 = 8$ | 2 | 10 |
| **Total** | | | **46** |

## 1.3 🔵 Activation functions

Activation functions are used at the end of a hidden unit to introduce **non-linear complexities** to the model. Without them, a stack of linear layers collapses into a single linear layer, no matter how deep. Here are the most common ones:

| Sigmoid | Tanh | ReLU | Leaky ReLU |
|:---:|:---:|:---:|:---:|
| $g(z)=\dfrac{1}{1+e^{-z}}$ | $g(z)=\dfrac{e^{z}-e^{-z}}{e^{z}+e^{-z}}$ | $g(z)=\max(0,z)$ | $g(z)=\max(\epsilon z,z)$ with $\epsilon \ll 1$ |

```d3
var specs = [
  { t: "Sigmoid", f: function (z) { return 1 / (1 + Math.exp(-z)); }, y: [-0.2, 1.2], k: [0.5, 1], c: "#4e93cf" },
  { t: "Tanh", f: Math.tanh, y: [-1.3, 1.3], k: [-1, 1], c: "#5bbfb2" },
  { t: "ReLU", f: function (z) { return Math.max(0, z); }, y: [-0.5, 4], k: [1, 2, 3, 4], c: "#f2b84b" },
  { t: "Leaky ReLU", f: function (z) { return Math.max(0.1 * z, z); }, y: [-0.5, 4], k: [1, 2, 3, 4], c: "#d9558e" }
];
var pw = 250, ph = 240;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + (pw * 4) + " " + ph).attr("width", "100%")
  .style("background", "#fff").attr("font-family", "sans-serif");
specs.forEach(function (s, i) {
  var g = svg.append("g").attr("transform", "translate(" + (i * pw) + ",0)");
  var sx = d3.scaleLinear().domain([-4, 4]).range([30, pw - 15]);
  var sy = d3.scaleLinear().domain(s.y).range([ph - 25, 35]);
  g.append("text").attr("x", pw / 2).attr("y", 20).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", "bold").text(s.t);
  g.append("line").attr("x1", sx(-4)).attr("x2", sx(4)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
  g.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(s.y[0])).attr("y2", sy(s.y[1])).attr("stroke", "#333");
  [-4, 4].forEach(function (t) {
    g.append("text").attr("x", sx(t)).attr("y", sy(0) + 14).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(t);
  });
  s.k.forEach(function (t) {
    g.append("line").attr("x1", sx(0) - 3).attr("x2", sx(0) + 3).attr("y1", sy(t)).attr("y2", sy(t)).attr("stroke", "#333");
    g.append("text").attr("x", sx(0) - 7).attr("y", sy(t) + 3).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#555").text(t);
  });
  var pts = d3.range(-4, 4.01, 0.04).map(function (z) { return [z, s.f(z)]; });
  g.append("path").datum(pts)
    .attr("d", d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); }))
    .attr("fill", "none").attr("stroke", s.c).attr("stroke-width", 3.5).attr("stroke-linecap", "round");
});
```

> Leaky ReLU is drawn with an exaggerated $\epsilon = 0.1$ so the slope is visible; in practice $\epsilon$ is often $0.01$.

**How each one behaves**

| Function | Output range | Strengths | Weaknesses | Typical use |
|:--|:-:|:--|:--|:--|
| Sigmoid | $(0,1)$ | Smooth, reads as a probability | Saturates (tiny gradients), not zero-centred | Output of binary classifiers |
| Tanh | $(-1,1)$ | Zero-centred, stronger gradients than sigmoid | Still saturates for large $\lvert z\rvert$ | Hidden units in RNNs |
| ReLU | $[0,\infty)$ | Cheap, no saturation for $z>0$, sparse activations | "Dying ReLU": units stuck at 0 for $z<0$ | Default for hidden layers |
| Leaky ReLU | $(-\infty,\infty)$ | Fixes dying ReLU with a small negative slope | One extra hyperparameter $\epsilon$ | Alternative to ReLU |

**Softmax** (multi-class output). Turns a vector of scores (logits) $z \in \mathbb{R}^K$ into a probability distribution:

$$
\text{softmax}(z)_k = \frac{e^{z_k}}{\sum_{j=1}^{K} e^{z_j}}, \qquad \sum_k \text{softmax}(z)_k = 1
$$

```d3
var logits = [2.0, 1.0, 0.1];
var names = ["cat", "dog", "bird"];
var ex = logits.map(Math.exp), sum = d3.sum(ex);
var probs = ex.map(function (e) { return e / sum; });
var W = 560, H = 270, m = { l: 50, t: 40, b: 50 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
function panel(x0, title, data, ymax, color, fmt) {
  var sx = d3.scaleBand().domain(names).range([x0, x0 + 220]).padding(0.3);
  var sy = d3.scaleLinear().domain([0, ymax]).range([H - m.b, m.t]);
  svg.append("text").attr("x", x0 + 110).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(title);
  svg.append("line").attr("x1", x0).attr("x2", x0 + 220).attr("y1", H - m.b).attr("y2", H - m.b).attr("stroke", "#333");
  data.forEach(function (v, i) {
    svg.append("rect").attr("x", sx(names[i])).attr("y", sy(v)).attr("width", sx.bandwidth()).attr("height", H - m.b - sy(v)).attr("fill", color);
    svg.append("text").attr("x", sx(names[i]) + sx.bandwidth() / 2).attr("y", sy(v) - 5).attr("text-anchor", "middle").attr("font-size", 12).text(fmt(v));
    svg.append("text").attr("x", sx(names[i]) + sx.bandwidth() / 2).attr("y", H - m.b + 18).attr("text-anchor", "middle").attr("font-size", 12).text(names[i]);
  });
}
panel(30, "Logits z", logits, 2.5, "#9bb7d4", function (v) { return v.toFixed(1); });
svg.append("text").attr("x", 280).attr("y", 130).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("softmax →");
panel(310, "Probabilities", probs, 1, "#f2b84b", function (v) { return v.toFixed(3); });
```

**Derivatives** (needed for backpropagation):

| | Sigmoid | Tanh | ReLU |
|:--|:-:|:-:|:-:|
| $g'(z)$ | $g(z)\,(1-g(z))$ | $1-g(z)^2$ | $\begin{cases}1 & z>0\\ 0 & z<0\end{cases}$ |

```d3
var specs = [
  { t: "Sigmoid′", f: function (z) { var s = 1 / (1 + Math.exp(-z)); return s * (1 - s); }, y: [-0.05, 0.35], k: [0.25], c: "#4e93cf", note: "max = 0.25" },
  { t: "Tanh′", f: function (z) { return 1 - Math.pow(Math.tanh(z), 2); }, y: [-0.1, 1.2], k: [1], c: "#5bbfb2", note: "max = 1" },
  { t: "ReLU′", f: function (z) { return z > 0 ? 1 : 0; }, y: [-0.15, 1.3], k: [1], c: "#f2b84b", note: "0 or 1" }
];
var pw = 300, ph = 230;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + (pw * 3) + " " + ph).attr("width", "100%")
  .style("background", "#fff").attr("font-family", "sans-serif");
specs.forEach(function (s, i) {
  var g = svg.append("g").attr("transform", "translate(" + (i * pw) + ",0)");
  var sx = d3.scaleLinear().domain([-6, 6]).range([30, pw - 15]);
  var sy = d3.scaleLinear().domain(s.y).range([ph - 30, 40]);
  g.append("text").attr("x", pw / 2).attr("y", 20).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", "bold").text(s.t);
  g.append("text").attr("x", pw / 2).attr("y", 36).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#b03030").text(s.note);
  g.append("line").attr("x1", sx(-6)).attr("x2", sx(6)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
  g.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(s.y[0])).attr("y2", sy(s.y[1])).attr("stroke", "#333");
  [-6, 6].forEach(function (t) {
    g.append("text").attr("x", sx(t)).attr("y", sy(0) + 14).attr("text-anchor", "middle").attr("font-size", 10).attr("fill", "#555").text(t);
  });
  s.k.forEach(function (t) {
    g.append("line").attr("x1", sx(0) - 3).attr("x2", sx(0) + 3).attr("y1", sy(t)).attr("y2", sy(t)).attr("stroke", "#333");
    g.append("text").attr("x", sx(0) - 7).attr("y", sy(t) + 3).attr("text-anchor", "end").attr("font-size", 10).attr("fill", "#555").text(t);
  });
  var pts = d3.range(-6, 6.01, 0.05).map(function (z) { return [z, s.f(z)]; });
  g.append("path").datum(pts)
    .attr("d", d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); }))
    .attr("fill", "none").attr("stroke", s.c).attr("stroke-width", 3.5);
});
```

💡 **Rule of thumb for choosing activations**

| Where | Task | Use |
|:--|:--|:--|
| Hidden layers | Almost everything | ReLU (or Leaky ReLU) |
| Output layer | Binary classification | Sigmoid |
| Output layer | Multi-class classification | Softmax |
| Output layer | Regression | Linear (no activation) |

## 1.4 🔵 Loss functions

A **loss** $L(z,y)$ measures how far the prediction $z$ is from the true label $y$ for **one** example. The **cost** $J$ averages it over a dataset of $m$ examples:

$$
J(W,b) = \frac{1}{m}\sum_{i=1}^{m} L\!\left(z^{(i)}, y^{(i)}\right)
$$

### Cross-entropy loss

In the context of neural networks, the cross-entropy loss $L(z,y)$ is commonly used and is defined as follows:

$$
\boxed{L(z,y) = -\Big[\, y\log(z) + (1-y)\log(1-z) \,\Big]}
$$

Because $y \in \{0,1\}$, only one term is active: the loss is $-\log z$ when $y=1$, and $-\log(1-z)$ when $y=0$. It punishes confident wrong answers very hard:

```d3
var W = 520, H = 320, m = { l: 55, r: 20, t: 40, b: 50 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, 1]).range([m.l, W - m.r]);
var sy = d3.scaleLinear().domain([0, 4.6]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Cross-entropy loss vs. prediction z");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(1)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(0)).attr("y2", sy(4.6)).attr("stroke", "#333");
[0, 0.25, 0.5, 0.75, 1].forEach(function (t) {
  svg.append("text").attr("x", sx(t)).attr("y", sy(0) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(t);
});
[0, 1, 2, 3, 4].forEach(function (t) {
  svg.append("line").attr("x1", sx(0) - 4).attr("x2", sx(0)).attr("y1", sy(t)).attr("y2", sy(t)).attr("stroke", "#333");
  svg.append("text").attr("x", sx(0) - 8).attr("y", sy(t) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#555").text(t);
});
svg.append("text").attr("x", W / 2).attr("y", H - 10).attr("text-anchor", "middle").attr("font-size", 12).text("prediction z");
svg.append("text").attr("transform", "translate(16," + (H / 2) + ") rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("loss L(z, y)");
var zs = d3.range(0.01, 0.9901, 0.01);
var ln = d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); });
svg.append("path").datum(zs.map(function (z) { return [z, -Math.log(z)]; })).attr("d", ln).attr("fill", "none").attr("stroke", "#4e93cf").attr("stroke-width", 3.5);
svg.append("path").datum(zs.map(function (z) { return [z, -Math.log(1 - z)]; })).attr("d", ln).attr("fill", "none").attr("stroke", "#d9558e").attr("stroke-width", 3.5);
svg.append("text").attr("x", sx(0.08)).attr("y", sy(3.9)).attr("font-size", 13).attr("fill", "#4e93cf").text("y = 1 : −log z");
svg.append("text").attr("x", sx(0.62)).attr("y", sy(3.9)).attr("font-size", 13).attr("fill", "#d9558e").text("y = 0 : −log(1−z)");
```

🧮 **Example** (natural log): true label $y=1$.

| Prediction $z$ | Loss $-\ln z$ | Reading |
|:-:|:-:|:--|
| 0.8 | 0.223 | confident and right → small loss |
| 0.1 | 2.303 | confident and wrong → large loss |

**Other common losses**

| Loss | Formula (one example) | Task |
|:--|:--|:--|
| Binary cross-entropy | $-[y\log z+(1-y)\log(1-z)]$ | Binary classification |
| Categorical cross-entropy | $-\sum_{k=1}^{K} y_k \log \hat y_k$ | Multi-class (with softmax) |
| Mean squared error | $\tfrac12 (y-z)^2$ | Regression |

## 1.5 🟢 Gradient descent and its variants

Training means finding weights that minimise $J$. **Gradient descent** repeatedly moves the weights a small step opposite to the gradient. The variants differ in **how much data** is used to estimate that gradient:

| Variant | Data per update | Pros | Cons |
|:--|:--|:--|:--|
| Batch GD | All $m$ examples | Stable, smooth descent | Slow, needs all data in memory |
| Stochastic GD (SGD) | 1 example | Very fast updates, can escape shallow minima | Very noisy |
| **Mini-batch GD** | A batch (e.g. 32–256) | Good trade-off, uses GPU parallelism | Batch size is a hyperparameter |

**Vocabulary.** One **iteration** = one weight update. One **epoch** = one full pass over the training set (so an epoch has $m / \text{batch size}$ iterations).

## 1.6 🔵 Learning rate and optimizers

The learning rate, often noted $\eta$, indicates at which pace the weights get updated. This can be fixed or adaptively changed. The current most popular method is called **Adam**, which is a method that adapts the learning rate.

The figure shows gradient descent on the toy cost $f(w)=w^2$ starting from $w=3$, with three learning rates:

```d3
var W = 560, H = 340, m = { l: 55, r: 20, t: 40, b: 50 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var N = 10, cap = 30;
var sx = d3.scaleLinear().domain([0, N]).range([m.l, W - m.r]);
var sy = d3.scaleLinear().domain([0, cap]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Effect of the learning rate on f(w) = w²");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(N)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(0)).attr("y2", sy(cap)).attr("stroke", "#333");
d3.range(0, N + 1, 2).forEach(function (t) {
  svg.append("text").attr("x", sx(t)).attr("y", sy(0) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(t);
});
[0, 10, 20, 30].forEach(function (t) {
  svg.append("text").attr("x", sx(0) - 8).attr("y", sy(t) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#555").text(t);
});
svg.append("text").attr("x", W / 2).attr("y", H - 10).attr("text-anchor", "middle").attr("font-size", 12).text("iteration");
svg.append("text").attr("transform", "translate(16," + (H / 2) + ") rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("cost f(w)");
var runs = [
  { lr: 0.05, c: "#4e93cf", t: "too small (η = 0.05): slow" },
  { lr: 0.4, c: "#2e9e5b", t: "good (η = 0.4): fast & stable" },
  { lr: 1.1, c: "#d9453f", t: "too large (η = 1.1): diverges" }
];
runs.forEach(function (r, k) {
  var w = 3, pts = [];
  for (var i = 0; i <= N; i++) { pts.push([i, Math.min(w * w, cap)]); w = w - r.lr * 2 * w; }
  svg.append("path").datum(pts)
    .attr("d", d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); }))
    .attr("fill", "none").attr("stroke", r.c).attr("stroke-width", 3);
  svg.selectAll(null).data(pts).enter().append("circle")
    .attr("cx", function (d) { return sx(d[0]); }).attr("cy", function (d) { return sy(d[1]); }).attr("r", 3).attr("fill", r.c);
  svg.append("text").attr("x", sx(4.4)).attr("y", sy(24 - k * 2.8)).attr("font-size", 13).attr("fill", r.c).text(r.t);
});
```

**Beyond plain gradient descent.** With gradient $g_t=\nabla_w J$ at step $t$:

| Optimizer | Idea | Update rule |
|:--|:--|:--|
| SGD | Plain step | $w \leftarrow w - \eta\, g_t$ |
| Momentum | Keep a running average of gradients to smooth the path and speed up consistent directions | $v \leftarrow \beta v + (1-\beta) g_t$, then $w \leftarrow w - \eta\, v$ |
| RMSprop | Divide by a running average of squared gradients so each weight gets its own step size | $s \leftarrow \beta s + (1-\beta) g_t^2$, then $w \leftarrow w - \eta\,\dfrac{g_t}{\sqrt{s}+\epsilon}$ |
| **Adam** | Momentum **and** RMSprop combined, with bias correction | see below |

**Adam** in full:

$$
\begin{aligned}
m &\leftarrow \beta_1 m + (1-\beta_1)\,g_t, \qquad v \leftarrow \beta_2 v + (1-\beta_2)\,g_t^2\\
\hat m &= \frac{m}{1-\beta_1^{\,t}}, \qquad \hat v = \frac{v}{1-\beta_2^{\,t}}\\
w &\leftarrow w - \eta\,\frac{\hat m}{\sqrt{\hat v}+\epsilon}
\end{aligned}
$$

Common defaults: $\beta_1 = 0.9$, $\beta_2 = 0.999$, $\epsilon = 10^{-8}$, $\eta = 10^{-3}$.

💡 **Learning-rate schedules.** A fixed $\eta$ is rarely optimal. Common choices: *step decay* (divide by 10 every few epochs), *exponential decay*, *cosine annealing*, and *warm-up* (start small, ramp up, then decay).

## 1.7 🔴 Backpropagation

Backpropagation is a method to update the weights in the neural network by taking into account the actual output and the desired output. The derivative with respect to weight $w$ is computed using chain rule and is of the following form:

$$
\boxed{\frac{\partial L(z,y)}{\partial w} = \frac{\partial L(z,y)}{\partial a} \times \frac{\partial a}{\partial z} \times \frac{\partial z}{\partial w}}
$$

As a result, the weight is updated as follows:

$$
\boxed{w \longleftarrow w - \eta\,\frac{\partial L(z,y)}{\partial w}}
$$

💡 **Intuition.** The forward pass computes values left→right and stores them. The backward pass walks the same graph right→left, multiplying local derivatives, so every weight learns "how much did I contribute to the error?".

```d3
var W = 700, H = 260;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var defs = svg.append("defs");
[["fa", "#333"], ["ba", "#c0392b"]].forEach(function (a) {
  defs.append("marker").attr("id", a[0]).attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
    .attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto")
    .append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", a[1]);
});
var nodes = {
  x: { x: 70, y: 50, t: "x", c: "#e8f3e6" }, w: { x: 70, y: 130, t: "w", c: "#e3eefa" }, b: { x: 70, y: 210, t: "b", c: "#e3eefa" },
  z: { x: 260, y: 130, t: "z = wx + b", c: "#fff4d9", wd: 100 }, a: { x: 430, y: 130, t: "a = σ(z)", c: "#fff4d9", wd: 90 },
  L: { x: 600, y: 130, t: "L(a, y)", c: "#fdeaea", wd: 90 }, y: { x: 600, y: 50, t: "y", c: "#e8f3e6" }
};
Object.keys(nodes).forEach(function (k) {
  var n = nodes[k], wd = n.wd || 50;
  svg.append("rect").attr("x", n.x - wd / 2).attr("y", n.y - 20).attr("width", wd).attr("height", 40).attr("rx", 8).attr("fill", n.c).attr("stroke", "#444").attr("stroke-width", 1.4);
  svg.append("text").attr("x", n.x).attr("y", n.y + 5).attr("text-anchor", "middle").attr("font-size", 14).text(n.t);
});
function fwd(x1, y1, x2, y2) { svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", "#333").attr("stroke-width", 1.8).attr("marker-end", "url(#fa)"); }
fwd(95, 55, 210, 118); fwd(95, 130, 210, 130); fwd(95, 205, 210, 142);
fwd(310, 130, 385, 130); fwd(475, 130, 555, 130); fwd(600, 72, 600, 108);
function bwd(x1, x2, y, label, lx) {
  svg.append("line").attr("x1", x1).attr("y1", y).attr("x2", x2).attr("y2", y).attr("stroke", "#c0392b").attr("stroke-width", 1.8).attr("stroke-dasharray", "5 3").attr("marker-end", "url(#ba)");
  svg.append("text").attr("x", lx).attr("y", y + 18).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#c0392b").text(label);
}
bwd(560, 478, 172, "∂L/∂a", 519); bwd(385, 313, 172, "∂a/∂z", 349); bwd(210, 100, 172, "∂z/∂w", 155);
svg.append("text").attr("x", 20).attr("y", 20).attr("font-size", 13).attr("fill", "#333").text("━▶ forward pass (values)");
svg.append("text").attr("x", 20).attr("y", 244).attr("font-size", 13).attr("fill", "#c0392b").text("┄▶ backward pass: multiply the local derivatives → ∂L/∂w = ∂L/∂a × ∂a/∂z × ∂z/∂w");
```

🧮 **Worked example** — one sigmoid neuron with cross-entropy loss. Inputs: $x=2$, $w=0.5$, $b=0.1$, target $y=1$, learning rate $\eta=0.1$.

*Forward pass*

- $z = wx+b = 0.5\cdot 2 + 0.1 = 1.1$
- $a = \sigma(1.1) \approx 0.750$
- $L = -\ln(0.750) \approx 0.287$

*Backward pass*

- $\dfrac{\partial L}{\partial a} = -\dfrac{y}{a} \approx -1.333$
- $\dfrac{\partial a}{\partial z} = a(1-a) \approx 0.187$
- $\dfrac{\partial z}{\partial w} = x = 2$
- $\dfrac{\partial L}{\partial w} \approx -1.333 \times 0.187 \times 2 \approx -0.500$, and likewise $\dfrac{\partial L}{\partial b} \approx -0.250$

*Update*

- $w \leftarrow 0.5 - 0.1\,(-0.500) = 0.550$
- $b \leftarrow 0.1 - 0.1\,(-0.250) = 0.125$

Both parameters moved up, which pushes $a$ closer to the target $y=1$.

💡 **Handy shortcut.** For sigmoid + binary cross-entropy (and for softmax + categorical cross-entropy) the first two factors simplify to $\dfrac{\partial L}{\partial z} = a - y$. Check: $0.750 - 1 = -0.250$ ✓.

**Layer-by-layer (vectorised) backprop.** Define the error signal $\delta^{[l]} = \dfrac{\partial J}{\partial z^{[l]}}$. Then

$$
\delta^{[L]} = a^{[L]} - y, \qquad
\delta^{[l]} = \left({W^{[l+1]}}^T \delta^{[l+1]}\right) \odot g'^{[l]}\!\left(z^{[l]}\right)
$$

$$
\frac{\partial J}{\partial W^{[l]}} = \delta^{[l]}\,{a^{[l-1]}}^T, \qquad \frac{\partial J}{\partial b^{[l]}} = \delta^{[l]}
$$

where $\odot$ is element-wise multiplication (for a mini-batch, average these over the batch).

## 1.8 🟢 Updating weights

In a neural network, weights are updated as follows:

- <ins>Step 1</ins>: Take a batch of training data.
- <ins>Step 2</ins>: Perform forward propagation to obtain the corresponding loss.
- <ins>Step 3</ins>: Backpropagate the loss to get the gradients.
- <ins>Step 4</ins>: Use the gradients to update the weights of the network.

```d3
var W = 800, H = 170;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "arr").attr("viewBox", "0 0 10 10")
  .attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto")
  .append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#555");
var steps = [
  ["Step 1", "Take a batch", "of training data", "#e8f3e6"],
  ["Step 2", "Forward pass", "→ loss L(z, y)", "#e3eefa"],
  ["Step 3", "Backpropagate", "→ gradients ∂L/∂w", "#fdeaea"],
  ["Step 4", "Update weights", "w ← w − η ∂L/∂w", "#fff4d9"]
];
var bw = 160, bh = 80, gap = 40, x0 = 20, y0 = 30;
steps.forEach(function (s, i) {
  var x = x0 + i * (bw + gap);
  svg.append("rect").attr("x", x).attr("y", y0).attr("width", bw).attr("height", bh).attr("rx", 10).attr("fill", s[3]).attr("stroke", "#444").attr("stroke-width", 1.5);
  svg.append("text").attr("x", x + bw / 2).attr("y", y0 + 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(s[0]);
  svg.append("text").attr("x", x + bw / 2).attr("y", y0 + 46).attr("text-anchor", "middle").attr("font-size", 13).text(s[1]);
  svg.append("text").attr("x", x + bw / 2).attr("y", y0 + 64).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text(s[2]);
  if (i < 3) svg.append("line").attr("x1", x + bw + 3).attr("x2", x + bw + gap - 3).attr("y1", y0 + bh / 2).attr("y2", y0 + bh / 2).attr("stroke", "#555").attr("stroke-width", 2).attr("marker-end", "url(#arr)");
});
var lastX = x0 + 3 * (bw + gap) + bw / 2, firstX = x0 + bw / 2;
svg.append("path").attr("d", "M" + lastX + "," + (y0 + bh + 3) + " V" + (y0 + bh + 28) + " H" + firstX + " V" + (y0 + bh + 5))
  .attr("fill", "none").attr("stroke", "#555").attr("stroke-width", 2).attr("stroke-dasharray", "5 4").attr("marker-end", "url(#arr)");
svg.append("text").attr("x", W / 2).attr("y", y0 + bh + 46).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("repeat for the next batch until the cost stops improving");
```

## 1.9 🔵 Weight initialization

Starting weights matter. If all weights start at **zero** (or any identical value), every neuron in a layer computes the same thing and receives the same gradient — they never differentiate (the *symmetry problem*). Use small random values with a carefully chosen variance:

| Scheme | Variance of $w$ | Best with |
|:--|:-:|:--|
| Xavier / Glorot | $\dfrac{1}{n_{in}}$ (or $\dfrac{2}{n_{in}+n_{out}}$) | Sigmoid, tanh |
| He | $\dfrac{2}{n_{in}}$ | ReLU and variants |

Biases are usually initialised to $0$. The goal is to keep the variance of activations and gradients roughly constant from layer to layer.

## 1.10 🔴 Vanishing and exploding gradients

Backprop multiplies many local derivatives together. In a deep network:

- if those factors are typically **< 1** (e.g. sigmoid′ never exceeds $0.25$), the product shrinks exponentially → early layers barely learn (**vanishing gradients**);
- if they are typically **> 1**, the product blows up → unstable training (**exploding gradients**).

Quick check: ten sigmoid layers can shrink the gradient by up to $0.25^{10} \approx 10^{-6}$.

| Remedy | Helps with |
|:--|:--|
| ReLU-family activations | Vanishing |
| He / Xavier initialization | Both |
| Batch normalization | Both |
| Residual (skip) connections | Vanishing |
| Gradient clipping (cap the gradient norm) | Exploding |

## 1.11 🔴 Overfitting and regularization

A model **overfits** when it memorises the training set instead of learning patterns that generalise: training loss keeps falling while validation loss starts rising.

```d3
var W = 580, H = 340, m = { l: 55, r: 20, t: 45, b: 50 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
var E = 50;
var tr = d3.range(0, E + 1).map(function (e) { return [e, 0.08 + 1.2 * Math.exp(-e / 10)]; });
var va = d3.range(0, E + 1).map(function (e) { return [e, 0.38 + 0.95 * Math.exp(-e / 8) + (e > 22 ? 0.0004 * Math.pow(e - 22, 2) : 0)]; });
var best = va.reduce(function (a, b) { return b[1] < a[1] ? b : a; });
var sx = d3.scaleLinear().domain([0, E]).range([m.l, W - m.r]);
var sy = d3.scaleLinear().domain([0, 1.5]).range([H - m.b, m.t]);
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Training vs. validation loss");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(E)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(0)).attr("y2", sy(1.5)).attr("stroke", "#333");
d3.range(0, E + 1, 10).forEach(function (t) { svg.append("text").attr("x", sx(t)).attr("y", sy(0) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(t); });
[0, 0.5, 1, 1.5].forEach(function (t) { svg.append("text").attr("x", sx(0) - 8).attr("y", sy(t) + 4).attr("text-anchor", "end").attr("font-size", 11).attr("fill", "#555").text(t); });
svg.append("text").attr("x", W / 2).attr("y", H - 10).attr("text-anchor", "middle").attr("font-size", 12).text("epoch");
svg.append("text").attr("transform", "translate(16," + (H / 2) + ") rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("loss");
var ln = d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); });
svg.append("rect").attr("x", sx(best[0])).attr("y", m.t).attr("width", sx(E) - sx(best[0])).attr("height", H - m.b - m.t).attr("fill", "#fdeaea").attr("opacity", 0.7);
svg.append("path").datum(tr).attr("d", ln).attr("fill", "none").attr("stroke", "#4e93cf").attr("stroke-width", 3.5);
svg.append("path").datum(va).attr("d", ln).attr("fill", "none").attr("stroke", "#d9453f").attr("stroke-width", 3.5);
svg.append("line").attr("x1", sx(best[0])).attr("x2", sx(best[0])).attr("y1", m.t).attr("y2", H - m.b).attr("stroke", "#2e9e5b").attr("stroke-width", 2).attr("stroke-dasharray", "6 4");
svg.append("circle").attr("cx", sx(best[0])).attr("cy", sy(best[1])).attr("r", 5).attr("fill", "#2e9e5b");
svg.append("text").attr("x", sx(best[0]) - 6).attr("y", m.t + 14).attr("text-anchor", "end").attr("font-size", 12).attr("fill", "#2e9e5b").text("early stopping point");
svg.append("text").attr("x", sx(E) - 8).attr("y", m.t + 14).attr("text-anchor", "end").attr("font-size", 12).attr("fill", "#b03030").text("overfitting zone");
svg.append("text").attr("x", sx(36)).attr("y", sy(0.2)).attr("font-size", 13).attr("fill", "#4e93cf").text("training");
svg.append("text").attr("x", sx(36)).attr("y", sy(0.6)).attr("font-size", 13).attr("fill", "#d9453f").text("validation");
```

**Ways to fight overfitting**

| Technique | How it works |
|:--|:--|
| **L2 regularization** (weight decay) | Add a penalty on large weights: $J_{reg} = J + \dfrac{\lambda}{2m}\sum \lVert W\rVert_2^2$. Shrinks weights smoothly. |
| **L1 regularization** | Penalty $\dfrac{\lambda}{m}\sum \lvert W\rvert$. Pushes many weights to exactly 0 (sparse model). |
| **Dropout** | Randomly remove units during training (next section). |
| **Early stopping** | Stop at the epoch where validation loss is lowest (green line above). |
| **More / augmented data** | Flip, crop, rotate, add noise — the model sees more variety. |
| **Smaller model** | Fewer layers/units → less capacity to memorise. |

The opposite problem, **underfitting**, shows as high loss on *both* training and validation sets; fix it with a bigger model, longer training, or less regularization.

## 1.12 🟢 Dropout

Dropout is a technique meant at preventing overfitting the training data by dropping out units in a neural network. In practice, neurons are either dropped with probability $p$ or kept with probability $1-p$.

```d3
var W = 520, H = 250;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var dropped = { "1-1": true, "1-3": true };
var cols = [{ x: 90, n: 4 }, { x: 260, n: 5 }, { x: 430, n: 3 }];
cols.forEach(function (c, ci) {
  c.p = d3.range(c.n).map(function (i) { return { x: c.x, y: 125 + (i - (c.n - 1) / 2) * 42, off: !!dropped[ci + "-" + i] }; });
});
var g = svg.append("g").attr("stroke", "#aaa").attr("stroke-width", 0.8);
for (var i = 0; i < 2; i++) cols[i].p.forEach(function (a) {
  cols[i + 1].p.forEach(function (b) {
    if (!a.off && !b.off) g.append("line").attr("x1", a.x).attr("y1", a.y).attr("x2", b.x).attr("y2", b.y);
  });
});
cols.forEach(function (c) {
  c.p.forEach(function (d) {
    svg.append("circle").attr("cx", d.x).attr("cy", d.y).attr("r", 14)
      .attr("fill", d.off ? "#fff" : "#8fb8e0").attr("stroke", d.off ? "#c0392b" : "#222")
      .attr("stroke-width", 1.5).attr("stroke-dasharray", d.off ? "4 3" : null);
    if (d.off) svg.append("path")
      .attr("d", "M" + (d.x - 8) + "," + (d.y - 8) + " L" + (d.x + 8) + "," + (d.y + 8) + " M" + (d.x + 8) + "," + (d.y - 8) + " L" + (d.x - 8) + "," + (d.y + 8))
      .attr("stroke", "#c0392b").attr("stroke-width", 2);
  });
});
svg.append("text").attr("x", W / 2).attr("y", 28).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", "bold").text("Dropout (training time)");
svg.append("text").attr("x", W / 2).attr("y", 236).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("dropped with probability p (red) · kept with probability 1 − p (blue)");
```

**Practical details**

- Dropout is applied **only during training**. At test time all units are active.
- *Inverted dropout* divides the surviving activations by $1-p$ during training, so no rescaling is needed at test time.
- Typical rates: $p \approx 0.5$ for fully connected layers, lower ($0.1$–$0.3$) elsewhere.
- Intuition: each step trains a different random "thinned" sub-network, so units cannot over-rely on each other; the final model behaves like an ensemble.

---

# 2. Convolutional Neural Networks

## 2.1 🟢 Why CNNs

Fully connected layers treat an image as a flat vector, ignoring its 2-D structure and requiring a huge number of weights. Convolutional layers exploit two ideas:

- **Local connectivity** — each unit looks only at a small patch (e.g. $3\times3$).
- **Weight sharing** — the same small filter is slid over the whole image, so one pattern detector works everywhere (translation equivariance).

🧮 **Parameter comparison** for a $32\times32\times3$ image:

| Layer | Parameters |
|:--|:-:|
| Fully connected to 1000 units | $32\cdot32\cdot3\cdot1000 = 3{,}072{,}000$ weights (+1000 biases) |
| Conv layer, 64 filters of $3\times3\times3$ | $(3\cdot3\cdot3+1)\cdot 64 = 1{,}792$ |

## 2.2 🔴 The convolution operation

A **filter** (kernel) is a small grid of weights. At each position it multiplies element-wise with the patch of the input beneath it and sums the result, producing one number of the **feature map**:

$$
(I * K)(i,j) = \sum_{m}\sum_{n} I(i+m,\, j+n)\;K(m,n)
$$

(Deep-learning libraries actually compute this *cross-correlation* and still call it convolution.)

```d3
var I = [[1,1,1,0,0],[0,1,1,1,0],[0,0,1,1,1],[0,0,1,1,0],[0,1,1,0,0]];
var K = [[1,0,1],[0,1,0],[1,0,1]];
var O = d3.range(3).map(function (r) {
  return d3.range(3).map(function (c) {
    var s = 0;
    for (var m = 0; m < 3; m++) for (var n = 0; n < 3; n++) s += I[r + m][c + n] * K[m][n];
    return s;
  });
});
var W = 590, H = 320, cs = 36;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
function grid(M, x0, y0, title, hl) {
  svg.append("text").attr("x", x0 + M[0].length * cs / 2).attr("y", y0 - 12).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(title);
  M.forEach(function (row, r) {
    row.forEach(function (v, c) {
      var on = hl && hl(r, c);
      svg.append("rect").attr("x", x0 + c * cs).attr("y", y0 + r * cs).attr("width", cs).attr("height", cs)
        .attr("fill", on ? "#ffe08a" : "#f4f6f8").attr("stroke", "#666");
      svg.append("text").attr("x", x0 + c * cs + cs / 2).attr("y", y0 + r * cs + cs / 2 + 5).attr("text-anchor", "middle").attr("font-size", 15).text(v);
    });
  });
}
grid(I, 30, 55, "Input (5×5)", function (r, c) { return r < 3 && c < 3; });
svg.append("text").attr("x", 240).attr("y", 150).attr("text-anchor", "middle").attr("font-size", 26).text("∗");
grid(K, 262, 91, "Kernel (3×3)", function () { return true; });
svg.append("text").attr("x", 396).attr("y", 150).attr("text-anchor", "middle").attr("font-size", 26).text("=");
grid(O, 420, 91, "Feature map (3×3)", function (r, c) { return r === 0 && c === 0; });
var terms = [];
for (var m = 0; m < 3; m++) for (var n = 0; n < 3; n++) terms.push(I[m][n] + "·" + K[m][n]);
svg.append("text").attr("x", W / 2).attr("y", 270).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#444").text("Top-left cell (yellow window): " + terms.join(" + "));
svg.append("text").attr("x", W / 2).attr("y", 290).attr("text-anchor", "middle").attr("font-size", 13).attr("font-weight", "bold").text("= " + O[0][0]);
svg.append("text").attr("x", W / 2).attr("y", 310).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("slide the kernel one step (stride 1) and repeat to fill the feature map");
```

Real conv layers use many filters (each detects a different pattern: edges, textures, …) and each filter spans **all input channels**, e.g. a $3\times3$ filter on an RGB image has $3\times3\times3 = 27$ weights (+1 bias).

## 2.3 🔴 Convolutional layer requirement

By noting $W$ the input volume size, $F$ the size of the convolutional layer neurons, $P$ the amount of zero padding, then the number of neurons $N$ that fit in a given volume is such that:

$$
\boxed{N = \frac{W - F + 2P}{S} + 1}
$$

where $S$ is the **stride** (how many pixels the filter jumps each step). The result must be an integer.

| Hyperparameter | Meaning | Effect |
|:--|:--|:--|
| $F$ | Filter size (usually 3, 5 or 7) | Larger → bigger patch seen, more weights |
| $S$ | Stride | Larger → smaller output (downsampling) |
| $P$ | Zero padding on each border | Keeps borders and controls output size |
| $K$ | Number of filters | Sets the output depth (number of feature maps) |

🧮 **Examples**

| $W$ | $F$ | $P$ | $S$ | $N$ | Comment |
|:-:|:-:|:-:|:-:|:-:|:--|
| 32 | 5 | 2 | 1 | $\frac{32-5+4}{1}+1 = 32$ | "same" padding (output = input size) |
| 32 | 5 | 0 | 1 | $\frac{32-5}{1}+1 = 28$ | "valid" (no padding) |
| 227 | 11 | 0 | 4 | $\frac{227-11}{4}+1 = 55$ | AlexNet's first layer |

For stride 1, "same" padding uses $P = \dfrac{F-1}{2}$.

**Output volume and parameters** for $K$ filters on an input with $C$ channels: the output is $N \times N \times K$ and the layer has $(F\cdot F\cdot C + 1)\cdot K$ parameters.

## 2.4 🟢 Pooling

A pooling layer **downsamples** each feature map independently, keeping the strongest (max) or the typical (average) response in each window. It has **no learnable parameters**, reduces computation, and gives small translation invariance.

```d3
var A = [[1,3,2,1],[4,6,5,2],[7,2,1,0],[3,8,4,9]];
var quad = ["#cfe3f7", "#d7efd0", "#fde0c8", "#f3d0e4"];
function pool(f) {
  return [[0,0],[0,2],[2,0],[2,2]].map(function (p) {
    var vals = [A[p[0]][p[1]], A[p[0]][p[1]+1], A[p[0]+1][p[1]], A[p[0]+1][p[1]+1]];
    return f(vals);
  });
}
var mx = pool(function (v) { return d3.max(v); });
var av = pool(function (v) { return d3.mean(v); });
var W = 660, H = 250, cs = 40;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
function cell(x, y, v, fill) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", cs).attr("height", cs).attr("fill", fill).attr("stroke", "#666");
  svg.append("text").attr("x", x + cs / 2).attr("y", y + cs / 2 + 5).attr("text-anchor", "middle").attr("font-size", 15).text(v);
}
function title(x, t) { svg.append("text").attr("x", x).attr("y", 30).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 13).text(t); }
title(110, "Feature map (4×4)");
A.forEach(function (row, r) { row.forEach(function (v, c) { cell(30 + c * cs, 55 + r * cs, v, quad[Math.floor(r / 2) * 2 + Math.floor(c / 2)]); }); });
svg.append("text").attr("x", 247).attr("y", 145).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("2×2 window,");
svg.append("text").attr("x", 247).attr("y", 160).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("stride 2 →");
title(340, "Max pooling (2×2)");
mx.forEach(function (v, i) { cell(300 + (i % 2) * cs, 95 + Math.floor(i / 2) * cs, v, quad[i]); });
title(520, "Average pooling (2×2)");
av.forEach(function (v, i) { cell(480 + (i % 2) * cs, 95 + Math.floor(i / 2) * cs, v.toFixed(1), quad[i]); });
svg.append("text").attr("x", W / 2).attr("y", 235).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("output size = (W − F) / S + 1 = (4 − 2) / 2 + 1 = 2");
```

| Type | Output of each window | Notes |
|:--|:--|:--|
| Max pooling | Maximum value | Most common; keeps the strongest feature |
| Average pooling | Mean value | Smoother; often used as *global average pooling* before the classifier |

## 2.5 🟢 A complete CNN

A typical CNN alternates **Conv → ReLU → Pool** blocks (spatial size shrinks, depth grows), then flattens into **fully connected** layers ending with softmax. Below is a LeNet-style network for $32\times32\times3$ images and 10 classes:

```d3
var W = 900, H = 270;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "ca").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
  .attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#666");
var st = [
  { n: "Input", d: "32×32×3", s: 32, ch: 3, x: 25, c: "#cfe8cf" },
  { n: "Conv 5×5", d: "28×28×6", s: 28, ch: 6, x: 135, c: "#b8d4f0" },
  { n: "Max pool 2×2", d: "14×14×6", s: 14, ch: 6, x: 255, c: "#f5d6a8" },
  { n: "Conv 5×5", d: "10×10×16", s: 10, ch: 16, x: 365, c: "#b8d4f0" },
  { n: "Max pool 2×2", d: "5×5×16", s: 5, ch: 16, x: 475, c: "#f5d6a8" },
  { n: "FC", d: "120", h: 100, x: 600, c: "#e2c9ee" },
  { n: "FC", d: "84", h: 80, x: 695, c: "#e2c9ee" },
  { n: "Softmax", d: "10", h: 44, x: 790, c: "#f28b82" }
];
var cy = 110, prevR = null;
st.forEach(function (s, i) {
  var w, h, copies;
  if (s.h) { w = 22; h = s.h; copies = 1; } else { w = 18; h = s.s * 3; copies = Math.min(4, Math.ceil(s.ch / 4)); }
  for (var k = copies - 1; k >= 0; k--) {
    svg.append("rect").attr("x", s.x + k * 7).attr("y", cy - h / 2 - k * 7).attr("width", w).attr("height", h).attr("fill", s.c).attr("stroke", "#444");
  }
  var right = s.x + w + (copies - 1) * 7;
  if (i > 0) svg.append("line").attr("x1", prevR + 6).attr("y1", cy).attr("x2", s.x - 6).attr("y2", cy).attr("stroke", "#666").attr("marker-end", "url(#ca)");
  prevR = right;
  svg.append("text").attr("x", s.x + w / 2 + 8).attr("y", 200).attr("text-anchor", "middle").attr("font-size", 12).attr("font-weight", "bold").text(s.n);
  svg.append("text").attr("x", s.x + w / 2 + 8).attr("y", 217).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(s.d);
});
svg.append("text").attr("x", 330).attr("y", 20).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#2b6cb0").text("feature extraction: Conv + ReLU + Pool (size ↓, depth ↑)");
svg.append("text").attr("x", 740).attr("y", 20).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#7a3a99").text("classifier (flatten 5·5·16 = 400)");
svg.append("text").attr("x", 450).attr("y", 255).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("shape check: (32 − 5)/1 + 1 = 28 → pool → 14 → (14 − 5)/1 + 1 = 10 → pool → 5");
```

## 2.6 💡 Receptive field

The **receptive field** of a unit is the region of the input that can influence it. It grows as you stack layers:

- one $3\times3$ conv → $3\times3$ field
- two stacked $3\times3$ convs → $5\times5$ field
- three stacked $3\times3$ convs → $7\times7$ field

Stacking small filters gives the same coverage with **fewer parameters** and more non-linearities: per channel, two $3\times3$ filters use $2\cdot 9 = 18$ weights versus $25$ for one $5\times5$. This is the core idea behind VGG.

## 2.7 🟢 Batch normalization

It is a step of hyperparameter $\gamma, \beta$ that normalizes the batch $\{x_i\}$. By noting $\mu_B, \sigma_B^2$ the mean and variance of that we want to correct to the batch, it is done as follows:

$$
\boxed{x_i \longleftarrow \gamma\,\frac{x_i - \mu_B}{\sqrt{\sigma_B^2 + \epsilon}} + \beta}
$$

with the batch statistics

$$
\mu_B = \frac{1}{m}\sum_{i=1}^{m} x_i, \qquad \sigma_B^2 = \frac{1}{m}\sum_{i=1}^{m}\left(x_i-\mu_B\right)^2
$$

and $\epsilon$ a tiny constant for numerical stability. $\gamma$ and $\beta$ are **learned**, so the network can undo the normalization if that is best.

```d3
var W = 600, H = 280, m = { l: 40, r: 20, t: 45, b: 55 };
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
function pdf(x, mu, sd) { return Math.exp(-0.5 * Math.pow((x - mu) / sd, 2)) / (sd * Math.sqrt(2 * Math.PI)); }
var sx = d3.scaleLinear().domain([-6, 12]).range([m.l, W - m.r]);
var sy = d3.scaleLinear().domain([0, 0.45]).range([H - m.b, m.t]);
var xs = d3.range(-6, 12.01, 0.1);
var area = function (f) { return d3.area().x(function (d) { return sx(d); }).y0(sy(0)).y1(function (d) { return sy(f(d)); })(xs); };
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Batch normalization re-centres and re-scales activations");
svg.append("path").attr("d", area(function (x) { return pdf(x, 5, 2.5); })).attr("fill", "#d9453f").attr("opacity", 0.35);
svg.append("path").attr("d", area(function (x) { return pdf(x, 0, 1); })).attr("fill", "#2e9e5b").attr("opacity", 0.4);
svg.append("line").attr("x1", sx(-6)).attr("x2", sx(12)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(0)).attr("y2", sy(0.42)).attr("stroke", "#999").attr("stroke-dasharray", "4 3");
[-6, -3, 0, 3, 6, 9, 12].forEach(function (t) { svg.append("text").attr("x", sx(t)).attr("y", sy(0) + 16).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(t); });
svg.append("text").attr("x", sx(5)).attr("y", sy(0.2) - 6).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#b03030").text("before: μ = 5, σ = 2.5");
svg.append("text").attr("x", sx(0) - 10).attr("y", sy(0.4) + 2).attr("text-anchor", "end").attr("font-size", 13).attr("fill", "#2e7d4f").text("after: μ = 0, σ = 1");
svg.append("text").attr("x", W / 2).attr("y", H - 14).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("then γ and β let the network choose the final scale and shift");
```

It is usually done after a fully connected/convolutional layer and before a non-linearity layer and aims at allowing higher learning rates and reducing the strong dependence on initialization.

**Good to know**

- *Training:* $\mu_B,\sigma_B^2$ come from the current mini-batch.
- *Inference:* use running averages of $\mu$ and $\sigma^2$ collected during training (so predictions don't depend on the batch).
- Side benefits: faster convergence, a mild regularizing effect, less sensitivity to initialization.

## 2.8 🟢 Famous architectures

| Year | Network | Key idea | Depth |
|:-:|:--|:--|:-:|
| 1998 | LeNet-5 | First successful CNN (digit recognition): conv + pool + FC | 5 |
| 2012 | AlexNet | ReLU + dropout + GPUs; won ImageNet by a large margin | 8 |
| 2014 | VGG-16/19 | Only $3\times3$ convs, stacked deep | 16 / 19 |
| 2015 | ResNet | **Skip connections**: $y = F(x) + x$, enabling very deep nets | 50–152 |

---

# 3. Recurrent Neural Networks (overview)

Recurrent networks are the second major family of deep models, next to convolutional ones. An RNN processes a **sequence** $x_1, x_2, \dots, x_T$ and keeps a **hidden state** $h_t$ that acts as memory. The *same* weights are reused at every time step:

$$
h_t = g\!\left(W_{hh}\,h_{t-1} + W_{xh}\,x_t + b_h\right), \qquad \hat y_t = W_{hy}\,h_t + b_y
$$

```d3
var W = 700, H = 280;
var svg = d3.select(container).append("svg")
  .attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px")
  .style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "ra").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5)
  .attr("markerWidth", 6).attr("markerHeight", 6).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
function arrow(x1, y1, x2, y2) { svg.append("line").attr("x1", x1).attr("y1", y1).attr("x2", x2).attr("y2", y2).attr("stroke", "#444").attr("stroke-width", 1.8).attr("marker-end", "url(#ra)"); }
var xs = [150, 330, 510], labels = ["t − 1", "t", "t + 1"];
xs.forEach(function (x, i) {
  svg.append("rect").attr("x", x - 40).attr("y", 105).attr("width", 80).attr("height", 54).attr("rx", 10).attr("fill", "#e3eefa").attr("stroke", "#444").attr("stroke-width", 1.6);
  svg.append("text").attr("x", x).attr("y", 138).attr("text-anchor", "middle").attr("font-size", 15).text("h" + ["ₜ₋₁", "ₜ", "ₜ₊₁"][i]);
  svg.append("circle").attr("cx", x).attr("cy", 218).attr("r", 20).attr("fill", "#8fd18b").attr("stroke", "#222");
  svg.append("text").attr("x", x).attr("y", 223).attr("text-anchor", "middle").attr("font-size", 14).text("x" + ["ₜ₋₁", "ₜ", "ₜ₊₁"][i]);
  svg.append("circle").attr("cx", x).attr("cy", 50).attr("r", 20).attr("fill", "#f28b82").attr("stroke", "#222");
  svg.append("text").attr("x", x).attr("y", 55).attr("text-anchor", "middle").attr("font-size", 14).text("ŷ" + ["ₜ₋₁", "ₜ", "ₜ₊₁"][i]);
  arrow(x, 196, x, 161); arrow(x, 105, x, 72);
  svg.append("text").attr("x", x).attr("y", 262).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#666").text("time " + labels[i]);
  if (i < 2) arrow(x + 41, 132, xs[i + 1] - 42, 132);
});
arrow(40, 132, 108, 132); arrow(552, 132, 640, 132);
svg.append("text").attr("x", 240).attr("y", 122).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#b03030").text("W_hh");
svg.append("text").attr("x", 420).attr("y", 122).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#b03030").text("W_hh");
svg.append("text").attr("x", 600).attr("y", 122).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#666").text("···");
svg.append("text").attr("x", 22).attr("y", 122).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#666").text("···");
svg.append("text").attr("x", 520).attr("y", 20).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("same weights shared across all time steps");
```

- **Training** uses *backpropagation through time* (BPTT): unroll the network and backprop through every step.
- **Problem:** the same $W_{hh}$ is multiplied again and again, so gradients vanish or explode over long sequences (see §1.10).
- **Fix:** gated cells — **LSTM** and **GRU** — add learnable gates that decide what to keep, forget, and output, letting information flow across many steps. Gradient clipping handles exploding gradients.
- **Uses:** language modelling, translation, speech recognition, time-series forecasting.

---

# 4. Quick reference

## All the formulas at a glance

| Topic | Formula |
|:--|:--|
| Neuron | $z = w^T x + b,\; a = g(z)$ |
| Layer (vectorised) | $z^{[i]} = W^{[i]}a^{[i-1]} + b^{[i]}$ |
| Sigmoid | $\dfrac{1}{1+e^{-z}}$ |
| Tanh | $\dfrac{e^{z}-e^{-z}}{e^{z}+e^{-z}}$ |
| ReLU / Leaky ReLU | $\max(0,z)$ / $\max(\epsilon z, z)$ |
| Softmax | $\dfrac{e^{z_k}}{\sum_j e^{z_j}}$ |
| Cross-entropy | $-[y\log z + (1-y)\log(1-z)]$ |
| Backprop (chain rule) | $\dfrac{\partial L}{\partial w} = \dfrac{\partial L}{\partial a}\dfrac{\partial a}{\partial z}\dfrac{\partial z}{\partial w}$ |
| Weight update | $w \leftarrow w - \eta\,\dfrac{\partial L}{\partial w}$ |
| Conv output size | $N = \dfrac{W-F+2P}{S}+1$ |
| Batch norm | $x_i \leftarrow \gamma\dfrac{x_i-\mu_B}{\sqrt{\sigma_B^2+\epsilon}}+\beta$ |

## Training checklist

1. **Prepare data:** shuffle, normalise inputs (zero mean, unit variance), split into train / validation / test.
2. **Pick a baseline:** ReLU hidden layers, He initialization, the right output activation + loss for your task.
3. **Overfit a tiny subset first** (e.g. 10 examples). If the loss can't reach ~0, there's a bug.
4. **Train with Adam** ($\eta \approx 10^{-3}$), mini-batches of 32–256.
5. **Watch train vs. validation loss:** high both → underfitting; gap widening → overfitting.
6. **Regularize if overfitting:** more data/augmentation, dropout, weight decay, early stopping.
7. **Tune** learning rate first (biggest impact), then batch size, depth/width, regularization strength.
8. **Evaluate once** on the test set at the very end.

## Glossary

| Term | Meaning |
|:--|:--|
| Parameters | Learned values: weights $W$ and biases $b$ |
| Hyperparameters | Chosen by you: $\eta$, batch size, layers, $p$, $\lambda$, … |
| Epoch | One pass through the whole training set |
| Iteration | One weight update (one mini-batch) |
| Logits | Raw scores before softmax/sigmoid |
| Feature map | Output of one convolutional filter |
| Receptive field | Input region that influences a unit |
| Overfitting / Underfitting | Memorising the training set / failing to fit it well |

---

## © Copyright

**Deep Learning Cheatsheet — Detailed Edition**

Copyright © 2026 **Abdul Wahab Junaid** ([@aw-junaid](https://github.com/aw-junaid)). All rights reserved.

| | |
|:--|:--|
| 👤 Author | Abdul Wahab Junaid — Offensive Security Researcher · Quantum Cryptography Analyst · Network Engineer |
| 🐙 GitHub | <https://github.com/aw-junaid> |
| 🌐 Website & blog | <https://awjunaid.com> |
| 💼 LinkedIn | <https://www.linkedin.com/in/aw-junaid> |
| 📫 Contact | <awjunaid@proton.me> |

The text, formulas, worked examples and D3.js diagrams in this document may not be copied, redistributed or republished without permission from the author. When sharing or quoting, please credit **Abdul Wahab Junaid** and link back to <https://github.com/aw-junaid>.

<p align="center"><sub>Made with ❤️ by <a href="https://github.com/aw-junaid">aw-junaid</a> · <a href="https://awjunaid.com">awjunaid.com</a></sub></p>