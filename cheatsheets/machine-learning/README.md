# Machine Learning Cheatsheet: Detailed Edition

> Figures are `d3` blocks drawn into `container`. Math uses LaTeX.
> Legend: 🟢 concept · 🔵 formula · 🔴 key mechanism · 💡 tip · 🧮 worked example

**Contents:** [Basics](#1-what-is-machine-learning) · [Data](#2-data-and-features) · [Training](#3-how-models-learn) · [Supervised](#4-supervised-models) · [Unsupervised](#5-unsupervised-learning) · [Neural networks](#6-neural-networks) · [Generalisation](#7-generalisation) · [Evaluation](#8-evaluation) · [Quick reference](#9-quick-reference)

# 1. What is machine learning?

A model **learns a rule from data** instead of being given the rule by a programmer.

$$\boxed{\hat{y} = f_\theta(x)}$$

Here $x$ is the input, $\theta$ the learned parameters and $\hat y$ the prediction.

| Type | Data | Goal | Example |
|:--|:--|:--|:--|
| Supervised | Inputs with labels | Predict the label | Spam detection |
| Unsupervised | Inputs only | Find structure | Customer groups |
| Self-supervised | Labels made from the data | Learn representations | Next-word prediction |
| Reinforcement | States and rewards | Maximise total reward | Game playing |

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 760 90").attr("width","100%").attr("font-family","sans-serif");
["Collect data","Clean & split","Train","Evaluate","Deploy","Monitor"].forEach(function(t,i){
var x=5+i*127;
s.append("rect").attr("x",x).attr("y",20).attr("width",108).attr("height",46).attr("rx",9).attr("fill",["#e8f3e6","#e3eefa","#fff4d9","#f3d0e4","#fdeaea","#eee"][i]).attr("stroke","#444");
s.append("text").attr("x",x+54).attr("y",48).attr("text-anchor","middle").attr("font-size",13).text(t);
if(i<5)s.append("text").attr("x",x+117).attr("y",48).attr("text-anchor","middle").text("→");});
```

# 2. Data and features

| Split | Typical share | Used for |
|:--|:-:|:--|
| Training | 70% | Fitting parameters |
| Validation | 15% | Choosing settings |
| Test | 15% | One final, honest score |

🔵 **Scaling:** standardise with $z = (x-\mu)/\sigma$, or min-max with $(x-x_{min})/(x_{max}-x_{min})$.

**Encoding:** one-hot for unordered categories, integers for ordered ones.

💡 **Data leakage:** compute $\mu$, $\sigma$ and other statistics on the training set only. Split time series by time.

# 3. How models learn

## 3.1 🔵 Loss functions

| Task | Loss |
|:--|:--|
| Regression | $\text{MSE} = \frac1n\sum(y-\hat y)^2$ |
| Regression with outliers | $\text{MAE} = \frac1n\sum \lvert y-\hat y\rvert$ |
| Binary classification | $-\frac1n\sum[y\log p + (1-y)\log(1-p)]$ |
| Multi-class | $-\frac1n\sum\log p_{\text{true}}$ |

## 3.2 🔴 Gradient descent

$$\boxed{\theta \leftarrow \theta - \eta \nabla_\theta L(\theta)}$$

🧮 $L(w)=(w-3)^2$, start at $w=0$, $\eta=0.1$. The gradient is $2(w-3)$, so $w$ goes $0 \to 0.6 \to 1.08 \to 1.464$, approaching 3.

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 520 260").attr("width","100%").style("max-width","520px").attr("font-family","sans-serif");
var x=d3.scaleLinear([-1,7],[30,500]),y=d3.scaleLinear([0,16],[230,20]),f=function(w){return (w-3)*(w-3)};
s.append("path").attr("d",d3.line().x(function(w){return x(w)}).y(function(w){return y(f(w))})(d3.range(-1,7.01,0.1))).attr("fill","none").attr("stroke","#4e93cf").attr("stroke-width",3);
var w=0;for(var i=0;i<8;i++){s.append("circle").attr("cx",x(w)).attr("cy",y(f(w))).attr("r",5).attr("fill","#d9453f");w-=0.2*(w-3);}
s.append("text").attr("x",260).attr("y",252).attr("text-anchor","middle").attr("font-size",12).text("weight w: each dot is one step downhill");
```

| Variant | Examples per update | Note |
|:--|:--|:--|
| Batch | All | Stable but slow |
| Stochastic | 1 | Noisy |
| Mini-batch | Often 32 to 512 | Usual choice |

**Adam** adds momentum and a per-parameter step size.

# 4. Supervised models

## 4.1 🔵 Linear regression

$$\hat y = w^Tx + b, \qquad w = (X^TX)^{-1}X^Ty$$

(For the matrix form, $b$ is folded into $w$ with a column of ones.)

🧮 Points (1,2), (2,4), (3,5) give the best line $\hat y = 1.5x + 0.667$.

## 4.2 🔵 Logistic regression

$$p = \sigma(z) = \frac{1}{1+e^{-z}}, \qquad z = w^Tx+b$$

🧮 $z=0.8$ gives $p \approx 0.69$, so predict the positive class at a 0.5 threshold.

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 520 220").attr("width","100%").style("max-width","520px").attr("font-family","sans-serif");
var x=d3.scaleLinear([-6,6],[40,500]),y=d3.scaleLinear([0,1],[180,20]);
[0,0.5,1].forEach(function(v){s.append("line").attr("x1",40).attr("x2",500).attr("y1",y(v)).attr("y2",y(v)).attr("stroke","#ccc");s.append("text").attr("x",8).attr("y",y(v)+4).attr("font-size",12).text(v);});
s.append("path").attr("d",d3.line().x(function(z){return x(z)}).y(function(z){return y(1/(1+Math.exp(-z)))})(d3.range(-6,6.01,0.1))).attr("fill","none").attr("stroke","#d9558e").attr("stroke-width",3);
s.append("text").attr("x",270).attr("y",210).attr("text-anchor","middle").attr("font-size",12).text("sigmoid: score z → probability");
```

## 4.3 🔴 Trees, neighbours, margins

A **decision tree** picks the split that most reduces impurity: $\text{Gini} = 1-\sum_k p_k^2$.

🧮 A node with 6 positives and 4 negatives has Gini $1-0.6^2-0.4^2 = 0.48$.

| Model | Idea | Strength | Weakness |
|:--|:--|:--|:--|
| k-NN | Vote of the $k$ closest points | No training step | Slow prediction, needs scaling |
| Naive Bayes | Bayes' rule, independent features | Fast, good for text | Assumption rarely holds |
| SVM | Widest margin between classes | Kernels give curved boundaries | Poor on very large data |
| Decision tree | If-then splits | Easy to read | Overfits |
| Random forest | Average many trees on random samples | Robust | Harder to interpret |
| Gradient boosting | Each tree corrects earlier errors | Strong on tables | Needs tuning |

# 5. Unsupervised learning

## 5.1 🔴 k-means

Pick $k$ centres, assign each point to the nearest, move each centre to the mean of its points, repeat.

$$J = \sum_{j=1}^{k}\sum_{x\in C_j}\lVert x-\mu_j\rVert^2$$

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 520 240").attr("width","100%").style("max-width","520px").attr("font-family","sans-serif");
[["#4e93cf",110,80],["#2e9e5b",380,70],["#f2a20c",250,180]].forEach(function(c){
[[-35,-10],[-15,25],[5,-30],[30,10],[15,30],[-20,-28],[38,-18]].forEach(function(p){s.append("circle").attr("cx",c[1]+p[0]).attr("cy",c[2]+p[1]).attr("r",6).attr("fill",c[0]);});
s.append("text").attr("x",c[1]).attr("y",c[2]+8).attr("text-anchor","middle").attr("font-size",26).attr("font-weight","bold").text("×");});
s.append("text").attr("x",260).attr("y",234).attr("text-anchor","middle").attr("font-size",12).text("× marks a cluster centre (illustrative)");
```

💡 Choose $k$ with the elbow method or silhouette score.

## 5.2 🔵 Other tools

| Method | Use |
|:--|:--|
| Hierarchical clustering | Nested groups shown as a tree |
| DBSCAN | Odd-shaped clusters and outliers |
| PCA | Project onto directions of greatest variance |
| t-SNE / UMAP | 2-D visualisation |

# 6. Neural networks

Each layer computes $h = g(Wx+b)$. The non-linear function $g$ lets stacked layers model curves.

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 520 250").attr("width","100%").style("max-width","520px").attr("font-family","sans-serif");
var L=[3,4,4,2],X=function(i){return 70+i*125},Y=function(n,j){return 110+(j-(n-1)/2)*50};
L.slice(1).forEach(function(n,i){d3.range(L[i]).forEach(function(a){d3.range(n).forEach(function(b){s.append("line").attr("x1",X(i)).attr("y1",Y(L[i],a)).attr("x2",X(i+1)).attr("y2",Y(n,b)).attr("stroke","#bbb");});});});
L.forEach(function(n,i){d3.range(n).forEach(function(j){s.append("circle").attr("cx",X(i)).attr("cy",Y(n,j)).attr("r",15).attr("fill",["#e8f3e6","#e3eefa","#e3eefa","#fdeaea"][i]).attr("stroke","#444");});
s.append("text").attr("x",X(i)).attr("y",235).attr("text-anchor","middle").attr("font-size",12).text(["input","hidden","hidden","output"][i]);});
```

🔴 **Backpropagation** applies the chain rule from the loss back to every weight:

$$\frac{\partial L}{\partial w} = \frac{\partial L}{\partial \hat y}\cdot\frac{\partial \hat y}{\partial h}\cdot\frac{\partial h}{\partial w}$$

| Architecture | Best for |
|:--|:--|
| MLP | Fixed-size features |
| CNN | Images |
| RNN / LSTM | Sequences |
| Transformer | Text, and increasingly images and audio |

**Activations:** ReLU for hidden layers, sigmoid for binary output, softmax for multi-class.

# 7. Generalisation

🔴 **Underfitting** means high error everywhere. **Overfitting** means low training error but high validation error.

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 520 250").attr("width","100%").style("max-width","520px").attr("font-family","sans-serif");
var x=d3.scaleLinear([1,10],[30,480]),y=d3.scaleLinear([0,1],[210,20]);
[["training error","#4e93cf",function(c){return 0.8*Math.exp(-c/3)}],["validation error","#d9453f",function(c){return 0.8*Math.exp(-c/3)+0.006*c*c}]].forEach(function(f,i){
s.append("path").attr("d",d3.line().x(function(c){return x(c)}).y(function(c){return y(f[2](c))})(d3.range(1,10.01,0.1))).attr("fill","none").attr("stroke",f[1]).attr("stroke-width",3);
s.append("text").attr("x",300).attr("y",25+i*18).attr("fill",f[1]).attr("font-size",13).text(f[0]);});
s.append("text").attr("x",255).attr("y",238).attr("text-anchor","middle").attr("font-size",12).text("model complexity →");
```

$$\text{Expected squared error} = \text{Bias}^2 + \text{Variance} + \text{Noise}$$

| Fix for overfitting | How |
|:--|:--|
| More data | Collect or augment |
| L2 (ridge) | Add $\lambda\sum w^2$, shrinks weights |
| L1 (lasso) | Add $\lambda\sum \lvert w\rvert$, can zero weights |
| Dropout | Randomly disable units in training |
| Early stopping | Stop when validation error rises |

**k-fold cross-validation:** train $k$ times, each time holding out a different fold, then average. Tune settings this way or with a validation set, never with the test set.

# 8. Evaluation

🧮 With TP = 40, FP = 10, FN = 20, TN = 130:

| Metric | Formula | Value |
|:--|:--|--:|
| Accuracy | $(TP+TN)/\text{all}$ | 0.850 |
| Precision | $TP/(TP+FP)$ | 0.800 |
| Recall | $TP/(TP+FN)$ | 0.667 |
| F1 | $2PR/(P+R)$ | 0.727 |

💡 On imbalanced data, accuracy misleads. Look at precision, recall and the PR curve. **ROC-AUC** measures how well positives rank above negatives. For regression use MAE, RMSE or $R^2$.

# 9. Quick reference

| Problem | Try first |
|:--|:--|
| Predict a number | Linear regression, then boosting |
| Predict a class | Logistic regression, then boosting |
| Find groups | k-means |
| Too many features | PCA or L1 |
| Images or text | A pretrained neural network |

## Self-test

1. Why keep a separate test set?
2. What happens if the learning rate is too high?
3. When is recall more important than precision?

<details><summary>Answers</summary>

1. To estimate performance on unseen data. 2. The loss can oscillate or diverge. 3. When missing a positive is costly, as in disease screening.

</details>