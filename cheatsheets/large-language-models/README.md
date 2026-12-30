# Large Language Models (LLM) Cheatsheet — Detailed Edition

> **How to read this file.** Every figure is a ` ```d3 ` block that draws into `container` (no imports, no external files). They render in viewers that support this convention; github.com shows them as plain code. Math uses `$...$` / `$$...$$` LaTeX.
>
> Legend used in headings: 🟢 concept · 🔵 formula/tool · 🔴 key mechanism · 💡 intuition / tip · 🧮 worked example

---

## Table of contents

1. [What is an LLM?](#1-what-is-an-llm)
2. [Tokens and embeddings](#2-tokens-and-embeddings)
3. [Attention](#3-attention)
4. [The Transformer](#4-the-transformer)
5. [Pretraining](#5-pretraining)
6. [Fine-tuning and alignment](#6-fine-tuning-and-alignment)
7. [Generating text](#7-generating-text)
8. [Making inference efficient](#8-making-inference-efficient)
9. [Using LLMs: prompting, RAG, agents](#9-using-llms-prompting-rag-agents)
10. [Evaluation, limits and safety](#10-evaluation-limits-and-safety)
11. [Quick reference](#11-quick-reference)

---

# 1. What is an LLM?

A **large language model** is a neural network trained to predict the next **token** (a word or piece of a word) given all the tokens before it. That single objective, applied to trillions of tokens, forces the network to pick up grammar, facts, styles of reasoning and code.

$$
\boxed{P(x_1, x_2, \dots, x_T) = \prod_{t=1}^{T} P(x_t \mid x_1, \dots, x_{t-1})}
$$

In words: the probability of a whole text is the product of the probabilities of each token given what came before it.

## 1.1 🟢 The prediction loop

The model produces **one token at a time**. The chosen token is appended to the input and the model runs again. This is called **autoregressive** generation.

```d3
var W = 760, H = 250;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "l1").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
function box(x, y, w, h, c, t, s) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("rx", 9).attr("fill", c).attr("stroke", "#333");
  svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + (s ? -3 : 5)).attr("text-anchor", "middle").attr("font-size", 14).text(t);
  if (s) svg.append("text").attr("x", x + w / 2).attr("y", y + h / 2 + 17).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(s);
}
function arrow(x1, x2) { svg.append("line").attr("x1", x1).attr("x2", x2).attr("y1", 90).attr("y2", 90).attr("stroke", "#444").attr("marker-end", "url(#l1)"); }
box(20, 60, 160, 60, "#e8f3e6", "\"The sky is\"", "input tokens");
box(230, 60, 130, 60, "#e3eefa", "LLM", "billions of weights");
box(410, 60, 160, 60, "#fff4d9", "blue 0.71", "clear 0.14 · falling 0.02");
box(620, 60, 120, 60, "#fdeaea", "\"blue\"", "picked token");
arrow(182, 228); arrow(362, 408); arrow(572, 618);
svg.append("path").attr("d", "M680,122 V190 H100 V124").attr("fill", "none").attr("stroke", "#444").attr("stroke-dasharray", "6 4").attr("marker-end", "url(#l1)");
svg.append("text").attr("x", 390).attr("y", 214).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#555").text("append the token to the input and repeat until a stop token");
svg.append("text").attr("x", 380).attr("y", 28).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Next-token prediction (illustrative probabilities)");
```

## 1.2 🟢 Where LLMs sit

```d3
var W = 520, H = 340;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
[[160, "#e8f3e6", "Artificial Intelligence"], [125, "#e3eefa", "Machine Learning"], [90, "#fff4d9", "Deep Learning"], [52, "#fdeaea", "LLMs"]].forEach(function (d, i) {
  var cy = 330 - d[0];
  svg.append("circle").attr("cx", 260).attr("cy", cy).attr("r", d[0]).attr("fill", d[1]).attr("stroke", "#444");
  svg.append("text").attr("x", 260).attr("y", i === 3 ? cy + 5 : cy - d[0] + 23).attr("text-anchor", "middle").attr("font-size", 14).attr("font-weight", "bold").text(d[2]);
});
```

## 1.3 🟢 Short history

```d3
var W = 820, H = 230;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("line").attr("x1", 30).attr("x2", 790).attr("y1", 115).attr("y2", 115).attr("stroke", "#444").attr("stroke-width", 2);
var ev = [["2013", "word2vec", "word vectors"], ["2017", "Transformer", "attention only"], ["2018", "BERT, GPT-1", "pretraining"], ["2020", "GPT-3", "few-shot"], ["2022", "ChatGPT", "chat + RLHF"], ["2023", "Llama, GPT-4", "open weights"], ["2024", "o1", "reasoning"], ["2025", "DeepSeek-R1", "open reasoning"]];
ev.forEach(function (e, i) {
  var x = 55 + i * 101, up = i % 2 === 0;
  svg.append("line").attr("x1", x).attr("x2", x).attr("y1", 115).attr("y2", up ? 75 : 155).attr("stroke", "#999");
  svg.append("circle").attr("cx", x).attr("cy", 115).attr("r", 7).attr("fill", "#4e93cf");
  var y = up ? 30 : 172;
  [[e[0], 13, "bold", "#222"], [e[1], 12, "normal", "#222"], [e[2], 11, "normal", "#666"]].forEach(function (l, k) {
    svg.append("text").attr("x", x).attr("y", y + k * 16).attr("text-anchor", "middle").attr("font-size", l[1]).attr("font-weight", l[2]).attr("fill", l[3]).text(l[0]);
  });
});
```

---

# 2. Tokens and embeddings

## 2.1 🟢 Tokenization

Networks work with numbers, so text is first cut into **tokens** and each token is mapped to an integer ID. Common words are usually one token; rare words split into several.

💡 For English, **1 token ≈ 4 characters ≈ ¾ of a word**. Other languages and code can differ a lot.

```d3
var W = 700, H = 190;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var toks = [["Token", 3771], ["ization", 2065], ["·is", 318], ["·surprisingly", 9204], ["·use", 779], ["ful", 913], [".", 13]];
var cols = ["#cfe3f7", "#d7efd0", "#fde0c8", "#f3d0e4"], x = 20;
svg.append("text").attr("x", 20).attr("y", 30).attr("font-size", 15).attr("font-weight", "bold").text("\"Tokenization is surprisingly useful.\"");
toks.forEach(function (t, i) {
  var w = Math.max(50, t[0].length * 9 + 18);
  svg.append("rect").attr("x", x).attr("y", 55).attr("width", w).attr("height", 40).attr("rx", 6).attr("fill", cols[i % 4]).attr("stroke", "#444");
  svg.append("text").attr("x", x + w / 2).attr("y", 80).attr("text-anchor", "middle").attr("font-size", 14).text(t[0]);
  svg.append("text").attr("x", x + w / 2).attr("y", 122).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#b03030").text(t[1]);
  x += w + 6;
});
svg.append("text").attr("x", 20).attr("y", 165).attr("font-size", 12).attr("fill", "#555").text("· marks a leading space. Splits and IDs are illustrative; each tokenizer has its own.");
```

## 2.2 🔵 Byte Pair Encoding (BPE)

BPE builds the vocabulary by repeating one step: **find the most frequent adjacent pair and merge it into a new symbol**.

🧮 **Example.** Corpus: `low` ×5, `lower` ×2, `newest` ×6, `widest` ×3. Start from single characters.

| Merge | Pair | Count | New symbol | `newest` now looks like |
|:-:|:-:|:-:|:-:|:--|
| 1 | e + s | 6 + 3 = 9 | `es` | n e w es t |
| 2 | es + t | 9 | `est` | n e w est |
| 3 | l + o | 5 + 2 = 7 | `lo` | n e w est |
| 4 | lo + w | 7 | `low` | n e w est |

## 2.3 🔴 Embeddings

Each token ID selects one row of the **embedding matrix** $E \in \mathbb{R}^{V \times d}$, where $V$ is the vocabulary size and $d$ the model width. The row is a vector that is **learned** during training. Tokens used in similar ways end up with similar vectors.

```d3
var W = 520, H = 340;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("rect").attr("x", 30).attr("y", 40).attr("width", 460).attr("height", 270).attr("fill", "#fafafa").attr("stroke", "#999");
svg.append("text").attr("x", 260).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Embedding space, projected to 2-D (illustrative)");
[["#4e93cf", [["cat", 100, 100], ["dog", 140, 80], ["horse", 125, 135]]], ["#2e9e5b", [["Paris", 350, 90], ["Tokyo", 400, 115], ["Lahore", 360, 140]]], ["#d9558e", [["run", 130, 250], ["walk", 175, 270], ["jump", 100, 280]]], ["#f2a20c", [["king", 330, 230], ["queen", 420, 230], ["man", 320, 285], ["woman", 410, 285]]]].forEach(function (g) {
  g[1].forEach(function (p) {
    svg.append("circle").attr("cx", p[1]).attr("cy", p[2]).attr("r", 6).attr("fill", g[0]);
    svg.append("text").attr("x", p[1] + 9).attr("y", p[2] + 4).attr("font-size", 13).text(p[0]);
  });
});
```

**Cosine similarity** measures how close two vectors point:

$$
\cos(u, v) = \frac{u \cdot v}{\lVert u \rVert \, \lVert v \rVert} \in [-1, 1]
$$

## 2.4 🔵 Positional information

Attention by itself does not know word order, so position must be added. "Dog bites man" and "man bites dog" contain the same tokens.

| Method | Idea | Used in |
|:--|:--|:--|
| Sinusoidal | Add fixed sine/cosine waves to embeddings | Original Transformer |
| Learned | Learn one vector per position | GPT-2, BERT |
| **RoPE** | Rotate query and key vectors by an angle that grows with position | Llama and many modern models |
| ALiBi | Subtract a distance penalty from attention scores | BLOOM, MPT |

$$
PE_{(pos, 2i)} = \sin\!\left(\frac{pos}{10000^{2i/d}}\right), \qquad PE_{(pos, 2i+1)} = \cos\!\left(\frac{pos}{10000^{2i/d}}\right)
$$

```d3
var W = 660, H = 300, d = 32, N = 50;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", W / 2).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Sinusoidal positional encoding (blue = −1, red = +1)");
var col = d3.scaleLinear().domain([-1, 0, 1]).range(["#2b6cb0", "#ffffff", "#c0392b"]);
for (var p = 0; p < N; p++) for (var k = 0; k < d; k++) {
  var i = Math.floor(k / 2), a = p / Math.pow(10000, 2 * i / d), v = k % 2 ? Math.cos(a) : Math.sin(a);
  svg.append("rect").attr("x", 60 + p * 11.5).attr("y", 40 + k * 7).attr("width", 11.5).attr("height", 7).attr("fill", col(v));
}
svg.append("text").attr("x", 347).attr("y", 285).attr("text-anchor", "middle").attr("font-size", 12).text("position in the sequence →");
svg.append("text").attr("transform", "translate(30,150) rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("embedding dimension");
```

---

# 3. Attention

Attention lets each token **look at other tokens and pull in the information it needs**. In "The animal didn't cross the street because **it** was tired", the model must link *it* to *animal*.

```d3
var W = 700, H = 230;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var words = ["The", "animal", "didn't", "cross", "the", "street", "because", "it"];
var w = [0.04, 0.55, 0.03, 0.06, 0.02, 0.14, 0.04, 0.12];
function X(i) { return 50 + i * 85; }
words.forEach(function (t, i) {
  if (i < 7) svg.append("path").attr("d", "M" + X(7) + ",150 Q" + (X(7) + X(i)) / 2 + "," + (150 - (7 - i) * 36) + " " + X(i) + ",150").attr("fill", "none").attr("stroke", "#d9453f").attr("stroke-width", 1 + w[i] * 14).attr("opacity", 0.3 + w[i]);
  svg.append("text").attr("x", X(i)).attr("y", 172).attr("text-anchor", "middle").attr("font-size", 15).attr("font-weight", i === 7 ? "bold" : "normal").text(t);
  svg.append("text").attr("x", X(i)).attr("y", 192).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#666").text(w[i].toFixed(2));
});
svg.append("text").attr("x", 350).attr("y", 220).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("attention weights from \"it\" (illustrative): thicker = more attention");
```

## 3.1 🔵 Query, Key, Value

Each token vector $x$ is projected three ways: $q = W_Q x$, $k = W_K x$, $v = W_V x$.

| Vector | Question it answers |
|:--|:--|
| **Query** | What am I looking for? |
| **Key** | What do I contain, so others can find me? |
| **Value** | What do I pass on if someone attends to me? |

## 3.2 🔴 Scaled dot-product attention

$$
\boxed{\text{Attention}(Q, K, V) = \text{softmax}\!\left(\frac{QK^T}{\sqrt{d_k}} + M\right) V}
$$

$M$ is the mask. Dividing by $\sqrt{d_k}$ keeps the scores from growing with dimension, which would push softmax into a region with tiny gradients.

```d3
var W = 820, H = 150;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "l3").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
[["Q · Kᵀ", "compare", "#e3eefa"], ["÷ √dₖ", "scale", "#e8f3e6"], ["+ mask", "hide future", "#fdeaea"], ["softmax", "weights sum to 1", "#fff4d9"], ["× V", "mix values", "#f3d0e4"]].forEach(function (s, i) {
  var x = 20 + i * 162;
  svg.append("rect").attr("x", x).attr("y", 40).attr("width", 130).attr("height", 62).attr("rx", 9).attr("fill", s[2]).attr("stroke", "#444");
  svg.append("text").attr("x", x + 65).attr("y", 68).attr("text-anchor", "middle").attr("font-size", 16).text(s[0]);
  svg.append("text").attr("x", x + 65).attr("y", 89).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text(s[1]);
  if (i < 4) svg.append("line").attr("x1", x + 132).attr("x2", x + 160).attr("y1", 71).attr("y2", 71).attr("stroke", "#444").attr("marker-end", "url(#l3)");
});
```

🧮 **Worked example.** $d_k = 2$, query $q = [1, 0]$, three tokens:

| Token | Key | Value | $q \cdot k$ | $\div\sqrt2$ | Weight |
|:-:|:-:|:-:|:-:|:-:|:-:|
| 1 | [1, 0] | [1, 0] | 1 | 0.707 | 0.401 |
| 2 | [0, 1] | [0, 1] | 0 | 0 | 0.198 |
| 3 | [1, 1] | [2, 2] | 1 | 0.707 | 0.401 |

Output $= 0.401\,[1,0] + 0.198\,[0,1] + 0.401\,[2,2] = [1.203,\ 1.000]$.

## 3.3 🔴 Causal mask

A language model must not see the future while predicting it. Scores for later positions are set to $-\infty$, so their softmax weight is exactly 0.

```d3
var W = 420, H = 360, s = 50;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var t = ["I", "love", "deep", "neural", "nets"];
svg.append("text").attr("x", W / 2).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Who can attend to whom");
t.forEach(function (r, i) {
  svg.append("text").attr("x", 90).attr("y", 90 + i * s + 30).attr("text-anchor", "end").attr("font-size", 13).text(r);
  svg.append("text").attr("x", 100 + i * s + 25).attr("y", 78).attr("text-anchor", "middle").attr("font-size", 13).text(r);
  t.forEach(function (c, j) {
    var ok = j <= i;
    svg.append("rect").attr("x", 100 + j * s).attr("y", 90 + i * s).attr("width", s).attr("height", s).attr("fill", ok ? "#8fb8e0" : "#eee").attr("stroke", "#fff").attr("stroke-width", 2);
    svg.append("text").attr("x", 100 + j * s + 25).attr("y", 90 + i * s + 30).attr("text-anchor", "middle").attr("font-size", 13).text(ok ? "✓" : "−∞");
  });
});
svg.append("text").attr("x", 225).attr("y", 355).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("row = query token, column = key token");
```

## 3.4 🔴 Multi-head attention

One head can only express one kind of relationship at a time. The model runs $h$ heads in parallel, each with $d_k = d/h$, then concatenates and projects:

$$
\text{MultiHead}(x) = \text{Concat}(\text{head}_1, \dots, \text{head}_h)\, W_O
$$

```d3
var W = 640, H = 300;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function box(x, y, w, t, c) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", 36).attr("rx", 8).attr("fill", c).attr("stroke", "#444");
  svg.append("text").attr("x", x + w / 2).attr("y", y + 23).attr("text-anchor", "middle").attr("font-size", 13).text(t);
}
function line(a, b, c, d) { svg.append("line").attr("x1", a).attr("y1", b).attr("x2", c).attr("y2", d).attr("stroke", "#888"); }
["#cfe3f7", "#d7efd0", "#fde0c8", "#f3d0e4"].forEach(function (c, i) {
  var x = 40 + i * 145;
  line(320, 256, x + 60, 176); line(x + 60, 140, 320, 100);
  box(x, 140, 120, "Head " + (i + 1), c);
});
box(230, 256, 180, "token vectors x", "#e8f3e6");
box(230, 64, 180, "Concatenate", "#eee");
box(230, 12, 180, "Linear W_O", "#fff4d9");
line(320, 64, 320, 48);
```

## 3.5 💡 Attention variants

| Variant | Change | Trade-off |
|:--|:--|:--|
| Multi-query (MQA) | All heads share one key/value head | Much smaller cache, some quality loss |
| Grouped-query (GQA) | Heads share key/value in groups | Middle ground, very common |
| Sliding window | Attend only to nearby tokens | Cheaper, weaker long-range links |
| FlashAttention | Same math, memory-efficient GPU kernel | Faster with no approximation |

---

# 4. The Transformer

## 4.1 🔴 One block

A modern decoder block has two sub-layers, each with **normalization first** and a **residual (skip) connection**:

$$
h = x + \text{Attention}(\text{Norm}(x)), \qquad y = h + \text{FFN}(\text{Norm}(h))
$$

```d3
var W = 420, H = 520;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "l4").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
var st = [["input x", "#e8f3e6"], ["Norm", "#eee"], ["Masked multi-head attention", "#e3eefa"], ["⊕ add", "#fff4d9"], ["Norm", "#eee"], ["Feed-forward network", "#f3d0e4"], ["⊕ add", "#fff4d9"], ["output y", "#e8f3e6"]];
st.forEach(function (s, i) {
  var y = 470 - i * 64;
  svg.append("rect").attr("x", 100).attr("y", y).attr("width", 220).attr("height", 38).attr("rx", 8).attr("fill", s[1]).attr("stroke", "#444");
  svg.append("text").attr("x", 210).attr("y", y + 24).attr("text-anchor", "middle").attr("font-size", 14).text(s[0]);
  if (i < 7) svg.append("line").attr("x1", 210).attr("x2", 210).attr("y1", y).attr("y2", y - 24).attr("stroke", "#444").attr("marker-end", "url(#l4)");
});
function skip(a, b) { svg.append("path").attr("d", "M210," + a + " H55 V" + b + " H98").attr("fill", "none").attr("stroke", "#d9453f").attr("stroke-width", 2).attr("marker-end", "url(#l4)"); }
skip(458, 297); skip(266, 105);
svg.append("text").attr("transform", "translate(40,290) rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#b03030").text("residual connections");
```

A full model is: **embedding → $N$ identical blocks → final norm → linear layer over the vocabulary → softmax**.

| Part | Job |
|:--|:--|
| Attention | Moves information **between** tokens |
| Feed-forward | Processes each token **on its own** |
| Residual | Lets gradients flow through very deep stacks |
| Norm (LayerNorm / RMSNorm) | Keeps activation scale stable |

## 4.2 🔵 Feed-forward network

$$
\text{FFN}(x) = W_2\, g(W_1 x), \qquad \text{SwiGLU}(x) = W_2\big(\text{SiLU}(W_1 x) \odot W_3 x\big)
$$

The classic hidden width is $4d$. **GELU** is used in GPT-2; **SwiGLU** is common in newer models.

```d3
var W = 520, H = 320;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([-4, 4]).range([40, 500]), sy = d3.scaleLinear().domain([-0.6, 4]).range([290, 30]);
svg.append("line").attr("x1", sx(-4)).attr("x2", sx(4)).attr("y1", sy(0)).attr("y2", sy(0)).attr("stroke", "#333");
svg.append("line").attr("x1", sx(0)).attr("x2", sx(0)).attr("y1", sy(-0.6)).attr("y2", sy(4)).attr("stroke", "#333");
function erf(x) { var t = 1 / (1 + 0.3275911 * Math.abs(x)); var y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-x * x); return x >= 0 ? y : -y; }
[["ReLU", "#f2a20c", function (z) { return Math.max(0, z); }], ["GELU", "#4e93cf", function (z) { return z * 0.5 * (1 + erf(z / Math.SQRT2)); }], ["SiLU", "#d9558e", function (z) { return z / (1 + Math.exp(-z)); }]].forEach(function (f, i) {
  var pts = d3.range(-4, 4.01, 0.05).map(function (z) { return [z, f[2](z)]; });
  svg.append("path").datum(pts).attr("d", d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); })).attr("fill", "none").attr("stroke", f[1]).attr("stroke-width", 2.5);
  svg.append("text").attr("x", 60).attr("y", 50 + i * 20).attr("font-size", 14).attr("fill", f[1]).text("— " + f[0]);
});
```

## 4.3 🟢 Mixture of Experts (MoE)

The single FFN is replaced by many **expert** FFNs. A small **router** sends each token to only the top few. Total parameters grow a lot while compute per token stays much lower.

```d3
var W = 620, H = 270;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function box(x, y, w, t, c) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", 40).attr("rx", 8).attr("fill", c).attr("stroke", "#444");
  svg.append("text").attr("x", x + w / 2).attr("y", y + 25).attr("text-anchor", "middle").attr("font-size", 13).text(t);
}
for (var i = 0; i < 6; i++) {
  var x = 20 + i * 100, on = i === 1 || i === 4;
  svg.append("line").attr("x1", 310).attr("y1", 80).attr("x2", x + 40).attr("y2", 140).attr("stroke", on ? "#d9453f" : "#ccc").attr("stroke-width", on ? 3 : 1);
  svg.append("line").attr("x1", x + 40).attr("y1", 180).attr("x2", 310).attr("y2", 220).attr("stroke", on ? "#d9453f" : "#ccc").attr("stroke-width", on ? 3 : 1);
  box(x, 140, 80, "Expert " + (i + 1), on ? "#fdeaea" : "#f4f6f8");
}
box(230, 40, 160, "Router (top-2)", "#fff4d9");
box(230, 220, 160, "Weighted sum", "#e8f3e6");
svg.append("text").attr("x", 310).attr("y", 24).attr("text-anchor", "middle").attr("font-size", 13).text("one token vector");
```

## 4.4 🟢 Three families

| Family | Attention | Trained to | Good for | Examples |
|:--|:--|:--|:--|:--|
| Encoder-only | Both directions | Fill masked words | Classification, search embeddings | BERT |
| Decoder-only | Causal | Predict next token | Generation, chat | GPT, Llama |
| Encoder–decoder | Both + cross-attention | Map input to output | Translation, summarising | T5, BART |

## 4.5 🧮 Counting parameters: GPT-2 small

$V = 50{,}257$, $d = 768$, 12 layers, 12 heads, context 1,024.

| Component | Formula | Parameters |
|:--|:--|--:|
| Token embedding | $V \times d$ | 38,597,376 |
| Position embedding | $1024 \times d$ | 786,432 |
| Attention, per block | $4d^2 + 4d$ | 2,362,368 |
| FFN, per block | $8d^2 + 5d$ | 4,722,432 |
| Two norms, per block | $4d$ | 3,072 |
| **12 blocks** | | 85,054,464 |
| Final norm | $2d$ | 1,536 |
| **Total** (output layer shares embedding weights) | | **124,439,808** |

---

# 5. Pretraining

## 5.1 🔵 The loss

$$
\boxed{L = -\frac{1}{T}\sum_{t=1}^{T} \log P_\theta(x_t \mid x_{<t})}, \qquad \text{Perplexity} = e^{L}
$$

🧮 If the model gives the correct token probability 0.6, that token's loss is $-\ln 0.6 = 0.511$. An average loss of 2.0 means perplexity $e^2 \approx 7.39$: roughly as unsure as choosing among 7 equally likely tokens.

## 5.2 🟢 The data pipeline

```d3
var W = 760, H = 330;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
[["Raw web, books, code", "#eee"], ["Extract text, filter by language", "#e3eefa"], ["Remove duplicates", "#e8f3e6"], ["Quality and safety filters", "#fff4d9"], ["Mix, shuffle, tokenize", "#f3d0e4"]].forEach(function (s, i) {
  var w = 700 - i * 100, x = (760 - w) / 2;
  svg.append("rect").attr("x", x).attr("y", 15 + i * 62).attr("width", w).attr("height", 46).attr("rx", 8).attr("fill", s[1]).attr("stroke", "#444");
  svg.append("text").attr("x", 380).attr("y", 43 + i * 62).attr("text-anchor", "middle").attr("font-size", 14).text(s[0]);
});
```

## 5.3 🔵 Scaling laws

Loss falls predictably, roughly as a power law, as parameters ($N$), training tokens ($D$) and compute grow. The **Chinchilla** study found that, for a fixed compute budget, $N$ and $D$ should grow together, at about **20 tokens per parameter**. Many current models train far past that point so they are cheaper to run.

$$
\text{Training FLOPs} \approx 6\,N\,D
$$

🧮 $N = 7 \times 10^9$, $D = 1.4 \times 10^{11}$ gives $\approx 5.9 \times 10^{21}$ FLOPs. At a sustained $4 \times 10^{14}$ FLOP/s per GPU that is about 4,100 GPU-hours.

```d3
var W = 560, H = 320;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLog().domain([1, 1000]).range([60, 540]), sy = d3.scaleLinear().domain([1.5, 4]).range([270, 40]);
svg.append("text").attr("x", 300).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Loss vs. compute (schematic)");
svg.append("line").attr("x1", 60).attr("x2", 540).attr("y1", 270).attr("y2", 270).attr("stroke", "#333");
svg.append("line").attr("x1", 60).attr("x2", 60).attr("y1", 40).attr("y2", 270).attr("stroke", "#333");
var pts = d3.range(0, 3.01, 0.05).map(function (e) { var c = Math.pow(10, e); return [c, 1.7 + 2 * Math.pow(c, -0.25)]; });
svg.append("path").datum(pts).attr("d", d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); })).attr("fill", "none").attr("stroke", "#4e93cf").attr("stroke-width", 3.5);
[1, 10, 100, 1000].forEach(function (t) { svg.append("text").attr("x", sx(t)).attr("y", 288).attr("text-anchor", "middle").attr("font-size", 11).text(t + "×"); });
svg.append("text").attr("x", 300).attr("y", 312).attr("text-anchor", "middle").attr("font-size", 12).text("relative compute (log scale)");
svg.append("text").attr("transform", "translate(24,155) rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("loss");
```

## 5.4 🔵 Training recipe

| Ingredient | Typical choice | Why |
|:--|:--|:--|
| Optimizer | AdamW | Adam with separate weight decay |
| Schedule | Warm-up, then cosine decay | Stable start, fine finish |
| Gradient clipping | Norm ≈ 1.0 | Stops spikes |
| Precision | BF16 mixed precision | Faster, half the memory of FP32 |
| Parallelism | Data, tensor, pipeline | Model does not fit on one GPU |
| Memory sharding | ZeRO / FSDP | Splits optimizer state and weights |

```d3
var W = 560, H = 300;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
var sx = d3.scaleLinear().domain([0, 100]).range([50, 540]), sy = d3.scaleLinear().domain([0, 1.1]).range([250, 40]);
svg.append("text").attr("x", 295).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Warm-up + cosine decay");
svg.append("line").attr("x1", 50).attr("x2", 540).attr("y1", 250).attr("y2", 250).attr("stroke", "#333");
svg.append("line").attr("x1", 50).attr("x2", 50).attr("y1", 40).attr("y2", 250).attr("stroke", "#333");
var pts = d3.range(0, 101).map(function (s) { return [s, s < 10 ? s / 10 : 0.1 + 0.9 * 0.5 * (1 + Math.cos(Math.PI * (s - 10) / 90))]; });
svg.append("path").datum(pts).attr("d", d3.line().x(function (d) { return sx(d[0]); }).y(function (d) { return sy(d[1]); })).attr("fill", "none").attr("stroke", "#2e9e5b").attr("stroke-width", 3.5);
svg.append("text").attr("x", 295).attr("y", 280).attr("text-anchor", "middle").attr("font-size", 12).text("training progress (%)");
svg.append("text").attr("transform", "translate(22,145) rotate(-90)").attr("text-anchor", "middle").attr("font-size", 12).text("learning rate (relative)");
```

---

# 6. Fine-tuning and alignment

A **base model** only continues text. To make it a helpful assistant it goes through further training.

```d3
var W = 800, H = 160;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "l6").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
[["1. Pretraining", "predict next token", "→ base model", "#e3eefa"], ["2. SFT", "copy good answers", "→ follows instructions", "#e8f3e6"], ["3. Preference tuning", "RLHF / DPO", "→ preferred style", "#fff4d9"], ["4. Reasoning RL", "reward correct results", "→ longer thinking", "#f3d0e4"]].forEach(function (s, i) {
  var x = 15 + i * 200;
  svg.append("rect").attr("x", x).attr("y", 30).attr("width", 165).attr("height", 90).attr("rx", 10).attr("fill", s[3]).attr("stroke", "#444");
  [s[0], s[1], s[2]].forEach(function (t, k) { svg.append("text").attr("x", x + 82).attr("y", 57 + k * 23).attr("text-anchor", "middle").attr("font-size", k ? 12 : 14).attr("font-weight", k ? "normal" : "bold").text(t); });
  if (i < 3) svg.append("line").attr("x1", x + 167).attr("x2", x + 198).attr("y1", 75).attr("y2", 75).attr("stroke", "#444").attr("marker-end", "url(#l6)");
});
```

## 6.1 🟢 Supervised fine-tuning (SFT)

Train on (instruction, good answer) pairs with the same next-token loss, usually counting only the answer tokens. **Data quality matters more than quantity.**

## 6.2 🔴 RLHF

```d3
var W = 700, H = 250;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "l7").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
function box(x, y, t, c) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", 180).attr("height", 46).attr("rx", 9).attr("fill", c).attr("stroke", "#444");
  svg.append("text").attr("x", x + 90).attr("y", y + 28).attr("text-anchor", "middle").attr("font-size", 13).text(t);
}
function arrow(a, b, c, d) { svg.append("line").attr("x1", a).attr("y1", b).attr("x2", c).attr("y2", d).attr("stroke", "#444").attr("marker-end", "url(#l7)"); }
box(20, 30, "Model writes 2+ answers", "#e3eefa"); box(260, 30, "Humans rank them", "#e8f3e6"); box(500, 30, "Train reward model", "#fff4d9");
box(500, 170, "Reward model scores", "#fff4d9"); box(260, 170, "PPO updates policy", "#f3d0e4"); box(20, 170, "Aligned model", "#fdeaea");
arrow(202, 53, 258, 53); arrow(442, 53, 498, 53); arrow(590, 78, 590, 168); arrow(498, 193, 442, 193); arrow(258, 193, 202, 193);
svg.append("text").attr("x", 350).attr("y", 130).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("a KL penalty keeps the policy close to the starting model");
```

$$
\max_\theta\ \mathbb{E}\big[r(x, y)\big] - \beta\, \text{KL}\big(\pi_\theta \,\Vert\, \pi_{ref}\big)
$$

**DPO** (Direct Preference Optimization) skips the separate reward model and learns directly from (chosen $y_w$, rejected $y_l$) pairs:

$$
L = -\log \sigma\!\left(\beta \log\frac{\pi_\theta(y_w|x)}{\pi_{ref}(y_w|x)} - \beta \log\frac{\pi_\theta(y_l|x)}{\pi_{ref}(y_l|x)}\right)
$$

## 6.3 🔵 LoRA: cheap fine-tuning

Freeze the big matrix $W$ and learn a small low-rank update:

$$
\boxed{W' = W + \frac{\alpha}{r} BA}, \qquad B \in \mathbb{R}^{d \times r},\ A \in \mathbb{R}^{r \times d}
$$

```d3
var W = 640, H = 240;
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 " + W + " " + H).attr("width", "100%").style("max-width", W + "px").style("background", "#fff").attr("font-family", "sans-serif");
function mat(x, y, w, h, c, t, s) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", w).attr("height", h).attr("fill", c).attr("stroke", "#333");
  svg.append("text").attr("x", x + w / 2).attr("y", 200).attr("text-anchor", "middle").attr("font-size", 14).attr("font-weight", "bold").text(t);
  svg.append("text").attr("x", x + w / 2).attr("y", 220).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text(s);
}
mat(40, 30, 140, 140, "#ccc", "W (frozen)", "d × d");
mat(280, 30, 28, 140, "#f2b84b", "B (trained)", "d × r");
mat(420, 86, 140, 28, "#f2b84b", "A (trained)", "r × d");
[["+", 230], ["×", 364]].forEach(function (p) { svg.append("text").attr("x", p[1]).attr("y", 108).attr("text-anchor", "middle").attr("font-size", 30).text(p[0]); });
```

🧮 With $d = 4096$, $r = 8$: the full matrix has 16,777,216 weights, LoRA trains only 65,536 (**0.39%**). **QLoRA** also stores the frozen model in 4-bit.

## 6.4 💡 Prompt, RAG or fine-tune?

| Need | Try first |
|:--|:--|
| Different format or tone | Better prompt, a few examples |
| Fresh or private facts | RAG (§9.2) |
| Consistent behaviour at large scale | Fine-tuning |
| Smaller, cheaper model for one task | Distillation or fine-tuning |

---

# 7. Generating text

The model outputs logits $z$. A **decoding strategy** turns them into a token.

## 7.1 🔴 Temperature

$$
\boxed{p_i = \frac{e^{z_i / T}}{\sum_j e^{z_j / T}}}
$$

```d3
var z = [4, 3, 2, 1], names = ["blue", "clear", "grey", "green"];
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 720 260").attr("width", "100%").style("background", "#fff").attr("font-family", "sans-serif");
[[0.5, "T = 0.5 (focused)", "#4e93cf"], [1, "T = 1 (as trained)", "#2e9e5b"], [2, "T = 2 (random)", "#d9453f"]].forEach(function (c, k) {
  var e = z.map(function (v) { return Math.exp(v / c[0]); }), s = d3.sum(e), x0 = 20 + k * 240;
  svg.append("text").attr("x", x0 + 100).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text(c[1]);
  e.forEach(function (v, i) {
    var p = v / s, h = p * 170;
    svg.append("rect").attr("x", x0 + i * 50 + 6).attr("y", 220 - h).attr("width", 36).attr("height", h).attr("fill", c[2]);
    svg.append("text").attr("x", x0 + i * 50 + 24).attr("y", 214 - h).attr("text-anchor", "middle").attr("font-size", 11).text(p.toFixed(2));
    svg.append("text").attr("x", x0 + i * 50 + 24).attr("y", 238).attr("text-anchor", "middle").attr("font-size", 12).text(names[i]);
  });
});
```

## 7.2 🔵 Decoding methods

| Method | How it chooses | Use for |
|:--|:--|:--|
| Greedy | Always the most likely token | Extraction, simple facts |
| Beam search | Keeps several best partial sequences | Translation |
| Top-k | Samples from the $k$ most likely | Creative text |
| Top-p (nucleus) | Samples from the smallest set whose probability ≥ $p$ | General chat |
| Min-p | Drops tokens below a fraction of the top probability | Higher temperatures |

```d3
var p = [0.45, 0.25, 0.15, 0.08, 0.04, 0.02, 0.01];
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 520 270").attr("width", "100%").style("max-width", "520px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("text").attr("x", 260).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 15).text("Top-p = 0.9: keep tokens until the total reaches 0.9");
var cum = 0;
p.forEach(function (v, i) {
  var keep = cum < 0.9; cum += v;
  var x = 30 + i * 68, h = v * 370;
  svg.append("rect").attr("x", x).attr("y", 220 - h).attr("width", 48).attr("height", h).attr("fill", keep ? "#4e93cf" : "#ccc");
  svg.append("text").attr("x", x + 24).attr("y", 214 - h).attr("text-anchor", "middle").attr("font-size", 12).text(v.toFixed(2));
  svg.append("text").attr("x", x + 24).attr("y", 238).attr("text-anchor", "middle").attr("font-size", 11).attr("fill", "#555").text("Σ " + cum.toFixed(2));
});
svg.append("text").attr("x", 260).attr("y", 262).attr("text-anchor", "middle").attr("font-size", 12).attr("fill", "#555").text("blue = can be sampled · grey = removed");
```

---

# 8. Making inference efficient

## 8.1 🟢 Two phases

| Phase | Work | Limited by | Metric |
|:--|:--|:--|:--|
| **Prefill** | Reads the whole prompt in parallel | Compute | Time to first token |
| **Decode** | Generates one token at a time | Memory bandwidth | Tokens per second |

## 8.2 🔴 KV cache

Keys and values of earlier tokens never change under causal attention, so they are **stored and reused**.

```d3
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 600 250").attr("width", "100%").style("max-width", "600px").style("background", "#fff").attr("font-family", "sans-serif");
[4, 5, 6].forEach(function (n, r) {
  var y = 45 + r * 62;
  svg.append("text").attr("x", 20).attr("y", y + 25).attr("font-size", 13).text("step " + (r + 1));
  for (var i = 0; i < n; i++) {
    var fresh = i === n - 1;
    svg.append("rect").attr("x", 90 + i * 58).attr("y", y).attr("width", 50).attr("height", 40).attr("rx", 6).attr("fill", fresh ? "#f2b84b" : "#d7efd0").attr("stroke", "#444");
    svg.append("text").attr("x", 115 + i * 58).attr("y", y + 25).attr("text-anchor", "middle").attr("font-size", 12).text("t" + (i + 1));
  }
});
svg.append("text").attr("x", 300).attr("y", 24).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text("green = reused from cache · orange = newly computed");
```

$$
\text{Cache bytes} = 2 \times L \times n_{kv} \times d_{head} \times \text{bytes per value} \times \text{tokens}
$$

🧮 Llama 3 8B: $L = 32$, $n_{kv} = 8$, $d_{head} = 128$, 16-bit values gives 128 KiB per token, so **1 GiB** for 8,192 tokens.

## 8.3 🔵 Quantization

Store weights with fewer bits. 🧮 Memory for a 7-billion-parameter model (weights only):

```d3
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 560 210").attr("width", "100%").style("max-width", "560px").style("background", "#fff").attr("font-family", "sans-serif");
[["FP32", 28, "#d9453f"], ["FP16 / BF16", 14, "#f2a20c"], ["INT8", 7, "#4e93cf"], ["INT4", 3.5, "#2e9e5b"]].forEach(function (d, i) {
  var y = 20 + i * 45;
  svg.append("text").attr("x", 110).attr("y", y + 21).attr("text-anchor", "end").attr("font-size", 13).text(d[0]);
  svg.append("rect").attr("x", 120).attr("y", y).attr("width", d[1] * 13).attr("height", 32).attr("fill", d[2]);
  svg.append("text").attr("x", 128 + d[1] * 13).attr("y", y + 21).attr("font-size", 13).text(d[1] + " GB");
});
```

## 8.4 🟢 More speed-ups

| Technique | Idea |
|:--|:--|
| Continuous batching | New requests join the batch as others finish |
| Speculative decoding | A small model drafts tokens, the large one checks them together |
| Prompt caching | Reuse the prefill of a repeated prefix |
| PagedAttention | Manage the KV cache in pages to reduce waste |
| Distillation | Train a small model to imitate a large one |
| Pruning | Remove weights or heads that matter little |

---

# 9. Using LLMs: prompting, RAG, agents

## 9.1 🟢 Prompting

| Technique | What you do |
|:--|:--|
| Zero-shot | Ask directly |
| Few-shot | Show a few input → output examples |
| Chain-of-thought | Ask it to reason step by step (reasoning models often do this unprompted) |
| Role and context | Say who the answer is for and why |
| Structured output | Specify JSON or a schema |
| Self-check | Ask it to verify against stated criteria |

💡 **A good prompt has:** task, context, constraints, format, and an example if the format is unusual.

> ❌ `Explain attention.`
>
> ✅ `Explain self-attention to a developer who knows matrix multiplication but not Transformers. Use one numeric example and stay under 200 words.`

## 9.2 🔴 Retrieval-Augmented Generation (RAG)

Look up relevant documents first, then let the model answer **from them**.

```d3
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 760 270").attr("width", "100%").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "l9").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
function box(x, y, t, c) {
  svg.append("rect").attr("x", x).attr("y", y).attr("width", 140).attr("height", 44).attr("rx", 9).attr("fill", c).attr("stroke", "#444");
  svg.append("text").attr("x", x + 70).attr("y", y + 27).attr("text-anchor", "middle").attr("font-size", 13).text(t);
}
function arrow(a, b, c, d) { svg.append("line").attr("x1", a).attr("y1", b).attr("x2", c).attr("y2", d).attr("stroke", "#444").attr("marker-end", "url(#l9)"); }
box(20, 40, "Documents", "#eee"); box(210, 40, "Split in chunks", "#e3eefa"); box(400, 40, "Embed", "#e3eefa"); box(590, 40, "Vector database", "#fff4d9");
box(20, 180, "User question", "#e8f3e6"); box(210, 180, "Embed", "#e3eefa"); box(400, 180, "Prompt + top chunks", "#f3d0e4"); box(590, 180, "LLM answer", "#fdeaea");
arrow(162, 62, 208, 62); arrow(352, 62, 398, 62); arrow(542, 62, 588, 62); arrow(162, 202, 208, 202); arrow(542, 202, 588, 202);
arrow(300, 180, 610, 86); arrow(640, 86, 500, 178);
svg.append("text").attr("x", 20).attr("y", 24).attr("font-size", 13).attr("font-weight", "bold").text("Indexing (done once)");
svg.append("text").attr("x", 20).attr("y", 254).attr("font-size", 13).attr("font-weight", "bold").text("Query time");
```

**Improvements:** hybrid search (keywords + vectors), a reranker, sensible chunk size with overlap, and asking the model to cite its chunks.

## 9.3 🔴 Agents and tool use

An **agent** is a model in a loop that can call tools (search, code, APIs), read the results and decide the next step.

```d3
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 520 320").attr("width", "100%").style("max-width", "520px").style("background", "#fff").attr("font-family", "sans-serif");
svg.append("defs").append("marker").attr("id", "l10").attr("viewBox", "0 0 10 10").attr("refX", 9).attr("refY", 5).attr("markerWidth", 7).attr("markerHeight", 7).attr("orient", "auto").append("path").attr("d", "M0,0 L10,5 L0,10 z").attr("fill", "#444");
var n = [["Think / plan", 260, 50, "#e3eefa"], ["Call a tool", 420, 160, "#fff4d9"], ["Read result", 260, 270, "#e8f3e6"], ["Goal met?", 100, 160, "#f3d0e4"]];
n.forEach(function (d, i) {
  var b = n[(i + 1) % 4], dx = b[1] - d[1], dy = b[2] - d[2];
  svg.append("line").attr("x1", d[1] + dx * 0.3).attr("y1", d[2] + dy * 0.3).attr("x2", d[1] + dx * 0.72).attr("y2", d[2] + dy * 0.72).attr("stroke", "#444").attr("stroke-width", 2).attr("marker-end", "url(#l10)");
  svg.append("ellipse").attr("cx", d[1]).attr("cy", d[2]).attr("rx", 72).attr("ry", 32).attr("fill", d[3]).attr("stroke", "#444");
  svg.append("text").attr("x", d[1]).attr("y", d[2] + 5).attr("text-anchor", "middle").attr("font-size", 14).text(d[0]);
});
svg.append("text").attr("x", 260).attr("y", 165).attr("text-anchor", "middle").attr("font-size", 13).attr("fill", "#555").text("repeat until done");
```

---

# 10. Evaluation, limits and safety

## 10.1 🔵 How to measure

| What | Metric or benchmark | Caveat |
|:--|:--|:--|
| Language modelling | Perplexity | Not the same as usefulness |
| Knowledge | MMLU | Can leak into training data |
| Math | GSM8K, MATH | Small ones are saturated |
| Code | HumanEval, SWE-bench | Test quality matters |
| Chat preference | Human votes (Arena) | Favours style and length |
| Your product | **Your own test set** | The most relevant one |

## 10.2 🔴 Limitations

| Problem | Why it happens | Mitigation |
|:--|:--|:--|
| Hallucination | Trained to produce plausible text | RAG, citations, verification |
| Knowledge cutoff | Training data ends at a date | Search tools, RAG |
| Arithmetic slips | Predicts digits, does not execute | Code tool |
| Character counting | Sees tokens, not letters | Code tool |
| Bias | Learned from human data | Evaluation, data curation |
| Lost in long context | Attention to middle parts can weaken | Put key facts near start or end |

## 10.3 🔴 Safety and security

- **Prompt injection:** text in a web page or file pretends to be instructions. Treat retrieved content as data, limit tool permissions, and confirm risky actions.
- **Jailbreaks:** prompts that try to bypass safety training. Use layered filters and red-teaming.
- **Data leakage:** do not put secrets in prompts or training data.
- **Unsafe output:** never run generated code or SQL without checks or a sandbox.

```d3
var svg = d3.select(container).append("svg").attr("viewBox", "0 0 700 130").attr("width", "100%").style("max-width", "700px").style("background", "#fff").attr("font-family", "sans-serif");
[["Input filter", "#e3eefa"], ["Aligned model", "#e8f3e6"], ["Output filter", "#fff4d9"], ["Tool permissions", "#f3d0e4"], ["Human review", "#fdeaea"]].forEach(function (d, i) {
  svg.append("rect").attr("x", 15 + i * 137).attr("y", 40).attr("width", 122).attr("height", 55).attr("rx", 9).attr("fill", d[1]).attr("stroke", "#444");
  svg.append("text").attr("x", 76 + i * 137).attr("y", 73).attr("text-anchor", "middle").attr("font-size", 13).text(d[0]);
});
svg.append("text").attr("x", 350).attr("y", 22).attr("text-anchor", "middle").attr("font-weight", "bold").attr("font-size", 14).text("Defence in depth: no single layer is enough");
```

---

# 11. Quick reference

## All the formulas at a glance

| Topic | Formula |
|:--|:--|
| Language model | $P(x_{1:T}) = \prod_t P(x_t \mid x_{<t})$ |
| Attention | $\text{softmax}(QK^T/\sqrt{d_k} + M)\,V$ |
| Transformer block | $h = x + \text{Attn}(\text{Norm}(x)),\ y = h + \text{FFN}(\text{Norm}(h))$ |
| Loss / perplexity | $L = -\frac1T\sum \log p(x_t),\ e^{L}$ |
| Training compute | $\approx 6ND$ |
| Temperature | $p_i \propto e^{z_i/T}$ |
| LoRA | $W' = W + \frac{\alpha}{r}BA$ |
| Cosine similarity | $u\cdot v / (\lVert u\rVert\lVert v\rVert)$ |

## Glossary

| Term | Meaning |
|:--|:--|
| Token | Unit of text the model reads and writes |
| Context window | Maximum tokens the model can use at once |
| Parameters | Learned weights |
| Base model | Pretrained only |
| Instruct / chat model | Tuned to follow instructions |
| Inference | Running the trained model |
| Embedding | Vector that represents a token or text |
| Hallucination | Confident but false output |
| Grounding | Basing answers on supplied sources |
| Open-weight | Weights can be downloaded |

## Self-test

1. Why divide by $\sqrt{d_k}$ in attention?
2. What does the causal mask prevent?
3. Why does the KV cache speed up decoding?
4. When would you choose RAG over fine-tuning?

<details><summary>Answers</summary>

1. To stop large scores from saturating softmax. 2. Seeing future tokens. 3. Old keys and values are not recomputed. 4. When facts are private or change often.

</details>
