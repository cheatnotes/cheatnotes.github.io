# Computer Vision Cheatsheet: Detailed Edition

> Figures are `d3` blocks drawn into `container`. Math uses LaTeX.
> Legend: 🟢 concept · 🔵 formula · 🔴 key mechanism · 💡 tip · 🧮 worked example

**Contents:** [Basics](#1-what-is-computer-vision) · [Images](#2-images-and-preprocessing) · [Filtering](#3-filtering-and-convolution) · [Features](#4-classical-features) · [CNNs](#5-convolutional-neural-networks) · [Tasks](#6-detection-and-segmentation) · [Training](#7-training-and-augmentation) · [Evaluation](#8-evaluation) · [Quick reference](#9-quick-reference)

# 1. What is computer vision?

Computer vision **turns pixels into information**: what is in an image, where it is and how it moves.

$$\boxed{\hat{y} = f_\theta(I)}$$

Here $I$ is an image, $\theta$ the learned parameters and $\hat y$ a label, box, mask or other output.

| Task | Output | Example |
|:--|:--|:--|
| Classification | One label per image | Cat or dog |
| Detection | Boxes and labels | Finding cars |
| Semantic segmentation | A class per pixel | Road vs sky |
| Instance segmentation | A mask per object | Counting cells |
| Pose estimation | Keypoints | Body joints |
| OCR | Text | Reading receipts |

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 760 90").attr("width","100%").attr("font-family","sans-serif");
["Capture","Preprocess","Extract features","Predict","Post-process","Monitor"].forEach(function(t,i){
var x=5+i*127;
s.append("rect").attr("x",x).attr("y",20).attr("width",108).attr("height",46).attr("rx",9).attr("fill",["#e8f3e6","#e3eefa","#fff4d9","#f3d0e4","#fdeaea","#eee"][i]).attr("stroke","#444");
s.append("text").attr("x",x+54).attr("y",48).attr("text-anchor","middle").attr("font-size",13).text(t);
if(i<5)s.append("text").attr("x",x+117).attr("y",48).attr("text-anchor","middle").text("→");});
```

# 2. Images and preprocessing

An image is an array of shape height × width × channels. 8-bit pixels range from 0 to 255.

| Colour space | Channels | Useful for |
|:--|:-:|:--|
| Grayscale | 1 | Edges, shape |
| RGB | 3 | Display, most networks |
| HSV | 3 | Picking out colours |
| LAB | 3 | Perceptual colour differences |

🔵 **Grayscale:** $Y = 0.299R + 0.587G + 0.114B$

🧮 The pixel (200, 100, 50) gives $Y \approx 124$.

🔵 **Normalisation:** scale to $[0,1]$, then apply $(x-\mu)/\sigma$ per channel.

🔵 **Pinhole camera:** a 3-D point $(X,Y,Z)$ lands at $u = f_x X/Z + c_x$, $v = f_y Y/Z + c_y$.

🧮 With $f_x=800$, $c_x=320$, $X=0.5$ m and $Z=2$ m, $u = 520$.

💡 OpenCV loads images as **BGR**, not RGB. A pretrained model needs the same preprocessing it was trained with.

# 3. Filtering and convolution

🔴 A small **kernel** slides over the image and takes a weighted sum at each position.

$$\boxed{O(i,j) = \sum_{m}\sum_{n} K(m,n)\, I(i+m,\, j+n)}$$

(This is strictly cross-correlation. Deep learning libraries call it convolution.)

| Filter | Effect |
|:--|:--|
| Mean | Blur |
| Gaussian | Smooth blur, reduces noise |
| Median | Removes salt-and-pepper noise |
| Sobel | Horizontal or vertical gradients |
| Laplacian | Second derivative, highlights edges |

🔵 **Gradients:**

$$G_x = \begin{bmatrix}-1&0&1\\-2&0&2\\-1&0&1\end{bmatrix} * I, \quad |G| = \sqrt{G_x^2+G_y^2}, \quad \phi = \operatorname{atan2}(G_y, G_x)$$

🧮 If every row of a 3×3 patch is (10, 10, 50), then $G_x = 160$ and $G_y = 0$: a vertical edge.

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 520 210").attr("width","100%").style("max-width","520px").attr("font-family","sans-serif");
function grid(data,x0,title){data.forEach(function(r,i){r.forEach(function(v,j){
s.append("rect").attr("x",x0+j*30).attr("y",15+i*30).attr("width",30).attr("height",30).attr("fill","rgb("+v+","+v+","+v+")").attr("stroke","#888");});});
s.append("text").attr("x",x0+90).attr("y",202).attr("text-anchor","middle").attr("font-size",12).text(title);}
var a=d3.range(6).map(function(){return [40,40,40,220,220,220]}),b=d3.range(6).map(function(){return [0,0,255,255,0,0]});
grid(a,40,"input: dark | bright");grid(b,300,"|Gx|: edge lights up");
s.append("text").attr("x",260).attr("y",110).attr("text-anchor","middle").attr("font-size",22).text("→");
```

**Canny edge detection:** Gaussian blur → gradients → non-maximum suppression → two-level (hysteresis) threshold.

**Morphology** (binary images): erosion shrinks, dilation grows, opening removes specks, closing fills small holes.

**Thresholding:** Otsu's method picks the threshold that best separates two intensity groups.

# 4. Classical features

| Method | Idea | Use |
|:--|:--|:--|
| Harris | Intensity changes in two directions | Corners |
| SIFT | Gradient histograms at scale-space keypoints | Matching across scale and rotation |
| ORB | FAST keypoints with binary descriptors | Fast matching |
| HOG | Histograms of gradient directions | Pedestrian detection |
| Hough transform | Points vote for shapes | Lines and circles |
| RANSAC | Fit random samples, keep the most inliers | Rejecting bad matches |

🔵 **Harris response:** $R = \det M - k(\operatorname{tr} M)^2$. Large positive means a corner, negative an edge, near zero a flat area.

🔵 **Homography:** $x' \sim Hx$ maps one view of a plane to another. It needs at least 4 point pairs, no three in a line.

🔵 **Stereo depth** (rectified cameras): $Z = fB/d$, with baseline $B$ and disparity $d$.

🧮 $f=800$ px, $B=0.1$ m and $d=20$ px give $Z = 4$ m.

**Optical flow** estimates pixel motion between frames. Lucas-Kanade assumes constant brightness and small, locally uniform motion.

# 5. Convolutional neural networks

🔴 A CNN **learns its kernels**. Early layers tend to find edges, later layers parts and objects.

🔵 **Output size:**

$$\boxed{O = \left\lfloor \frac{W - K + 2P}{S} \right\rfloor + 1}$$

with input width $W$, kernel $K$, padding $P$ and stride $S$.

🧮 $W=224$, $K=7$, $P=3$, $S=2$ gives $O = 112$.

🔵 **Parameters:** $(K \times K \times C_{in} + 1) \times C_{out}$

🧮 A 3×3 layer from 3 to 64 channels has 1,792 parameters.

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 640 210").attr("width","100%").attr("font-family","sans-serif");
[["input",20,150,14,"#e8f3e6"],["conv",110,130,30,"#e3eefa"],["pool",210,90,30,"#fff4d9"],["conv",300,80,50,"#e3eefa"],["pool",410,50,50,"#fff4d9"],["dense",510,120,16,"#f3d0e4"],["classes",580,60,16,"#fdeaea"]].forEach(function(b){
s.append("rect").attr("x",b[1]).attr("y",95-b[2]/2).attr("width",b[3]).attr("height",b[2]).attr("fill",b[4]).attr("stroke","#444");
s.append("text").attr("x",b[1]+b[3]/2).attr("y",195).attr("text-anchor","middle").attr("font-size",12).text(b[0]);});
```

**Max pooling** keeps the largest value in each window.

🧮 A 2×2 pool with stride 2:

$$\begin{bmatrix}1&3&2&1\\4&6&5&0\\7&2&9&8\\1&0&3&4\end{bmatrix} \to \begin{bmatrix}6&5\\7&9\end{bmatrix}$$

💡 Three stacked 3×3 layers see a 7×7 area (at stride 1) with fewer weights than one 7×7 layer: $27C^2$ vs $49C^2$.

| Model | Key idea |
|:--|:--|
| LeNet | Early CNN for digits |
| AlexNet | Deep CNN with ReLU on GPUs |
| VGG | Stacks of 3×3 layers |
| ResNet | Skip connections, $y = F(x) + x$ |
| MobileNet | Depthwise separable convolutions |
| EfficientNet | Scales depth, width and resolution together |
| Vision Transformer (ViT) | Image patches treated as tokens |

🧮 A 224×224 image with 16×16 patches gives $14 \times 14 = 196$ tokens.

# 6. Detection and segmentation

| Family | Examples | Trade-off |
|:--|:--|:--|
| Two-stage detector | Faster R-CNN | Accurate, often slower |
| One-stage detector | YOLO, SSD, RetinaNet | Fast, good for real time |
| Set prediction | DETR | No NMS or anchors |
| Semantic segmentation | U-Net, DeepLab | No separate objects |
| Instance segmentation | Mask R-CNN | Box and mask per object |
| Promptable segmentation | SAM | Mask from a point or box |

🔵 **Intersection over union:**

$$\boxed{\text{IoU} = \frac{|A \cap B|}{|A \cup B|}}$$

🧮 Boxes from (0,0) to (4,4) and from (2,0) to (6,4) overlap by 8 out of a union of 24, so IoU = 0.333.

```d3
var s=d3.select(container).append("svg").attr("viewBox","0 0 520 210").attr("width","100%").style("max-width","520px").attr("font-family","sans-serif");
[[100,"#4e93cf","A"],[220,"#d9453f","B"]].forEach(function(b){
s.append("rect").attr("x",b[0]).attr("y",20).attr("width",240).attr("height",160).attr("fill",b[1]).attr("fill-opacity",0.3).attr("stroke",b[1]).attr("stroke-width",3);
s.append("text").attr("x",b[0]+(b[2]=="A"?20:210)).attr("y",45).attr("font-size",18).text(b[2]);});
s.append("text").attr("x",280).attr("y",105).attr("text-anchor","middle").attr("font-size",13).text("intersection");
s.append("text").attr("x",260).attr("y",202).attr("text-anchor","middle").attr("font-size",12).text("IoU = overlap / total covered area");
```

🔴 **Non-maximum suppression (NMS):** keep the highest-scoring box, drop boxes that overlap it beyond a threshold, repeat.

# 7. Training and augmentation

| Task | Common loss |
|:--|:--|
| Classification | Cross-entropy |
| Imbalanced detection | Focal loss, $-(1-p_t)^\gamma \log p_t$ |
| Box regression | Smooth L1, IoU or GIoU loss |
| Segmentation | Cross-entropy, Dice loss |

| Augmentation | Watch out for |
|:--|:--|
| Flip | Text and left-right labels |
| Rotate, crop, scale | Cutting out the object |
| Colour jitter | Tasks where colour is the clue |
| Mixup, CutMix | Labels must be mixed too |

🔴 **Transfer learning:** start from a pretrained backbone, replace the head, train the head, then fine-tune with a small learning rate.

**Self-supervised pretraining** (contrastive learning, masked autoencoders) learns from unlabelled images. **CLIP** learns matching image and text embeddings.

💡 Apply the same geometric change to images, boxes and masks. Keep near-duplicate frames or the same patient in one split only.

# 8. Evaluation

🧮 A detector makes TP = 8, FP = 2, FN = 4:

| Metric | Formula | Value |
|:--|:--|--:|
| Precision | $TP/(TP+FP)$ | 0.800 |
| Recall | $TP/(TP+FN)$ | 0.667 |
| F1 | $2PR/(P+R)$ | 0.727 |

| Metric | Used for |
|:--|:--|
| Top-1 / Top-5 accuracy | Classification |
| AP | Area under one class's precision-recall curve |
| mAP@0.5 | Mean AP, matches need IoU ≥ 0.5 |
| mAP@[.5:.95] | Stricter COCO average over IoU thresholds |
| Mean IoU | Semantic segmentation |
| Dice $= 2\lvert A\cap B\rvert/(\lvert A\rvert+\lvert B\rvert)$ | Medical segmentation |
| PSNR, SSIM | Image restoration |

💡 Pixel accuracy misleads when the background dominates. Check results by class, object size and lighting condition.

# 9. Quick reference

| Problem | Try first |
|:--|:--|
| Label an image | Fine-tune a ResNet or ViT |
| Find objects | A pretrained YOLO model |
| Outline regions | U-Net |
| Align or stitch photos | ORB or SIFT, then RANSAC homography |
| Controlled scene, clear contrast | Thresholding and morphology |
| Little labelled data | Transfer learning and augmentation |

## Self-test

1. Why do CNNs need fewer parameters than fully connected networks on images?
2. What goes wrong if the NMS IoU threshold is too low?
3. Why use a median filter on salt-and-pepper noise?

<details><summary>Answers</summary>

1. Each kernel is local and its weights are shared across positions. 2. Real objects that overlap can be removed. 3. It ignores extreme values, while averaging spreads them.

</details>