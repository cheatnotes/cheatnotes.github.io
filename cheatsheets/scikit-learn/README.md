# scikit-learn Cheat Sheet

Build a classification pipeline, evaluate held-out predictions and compare cross-validation scores.

Classify iris species from four measurements using the included dataset. Keep a test set untouched while measuring variation across training folds. Fitting a scaler on all rows before splitting would leak information about the held-out distribution.

## scikit-learn commands

These commands use bundled datasets and local estimators. No model download or account is needed. Preserve a separate holdout for the final model assessment.

Start in the examples folder from Starter ZIP. Follow the setup steps once, then choose individual Bash commands by task. Check covers diagnostics. Change includes local writes, service actions and inference requests. Remove marks cleanup. Review file paths, permissions and usage costs before running a command.

[Official reference](https://scikit-learn.org/stable/api/index.html) · 30 commands

### Prepare the workspace

**Check** · Use Python 3.12 for the included fixtures. Confirm the interpreter before installing dependencies.

```bash
python --version
```

**Change** · Create a clean environment in the extracted examples folder to avoid dependency conflicts.

```bash
python -m venv .venv
```

**Change** · Select the environment in Bash. Run the remaining Python commands in this shell.

```bash
source .venv/bin/activate
```

**Check** · Verify that the shell resolves Python to the intended virtual environment.

```bash
python -c 'import sys; print(sys.executable)'
```

**Change** · Install the direct dependency versions supplied with the examples. Resolve any platform-specific wheel differences before continuing.

```bash
python -m pip install -r requirements.txt
```

**Check** · Inspect the main distribution version, installation path and dependencies.

```bash
python -m pip show scikit-learn
```

**Check** · Detect inconsistent installed package requirements before importing the library.

```bash
python -m pip check
```

**Check** · Smoke-test the import without making an inference request.

```bash
python -c 'import sklearn; print("Import OK")'
```

**Change** · Record the full resolved environment in a new file. Review private package URLs before sharing.

```bash
python -m pip freeze > lab-lock.txt
```

**Check** · Compare installed packages with the environment used to reproduce an issue.

```bash
python -m pip list --format=columns
```

### Run the three included examples

**Change** · Check syntax before running the pipeline.py example. This does not execute application logic.

```bash
python -m py_compile pipeline.py
```

**Change** · Prevent preprocessing leakage. The score is a fraction between zero and one.

```bash
python pipeline.py
```

**Change** · Check syntax before running the validate.py example. This does not execute application logic.

```bash
python -m py_compile validate.py
```

**Change** · Compare folds using macro F1. Three validation scores and their mean appear.

```bash
python validate.py
```

**Change** · Check syntax before running the threshold.py example. This does not execute application logic.

```bash
python -m py_compile threshold.py
```

**Change** · Measure a decision threshold. The stricter threshold misses one positive example.

```bash
python threshold.py
```

### Data and preprocessing

**Check** · Print numeric dependencies and threadpool libraries when reproducing a result.

```bash
python -c 'import sklearn; sklearn.show_versions()'
```

**Check** · Read the temporary working-memory budget for supported algorithms.

```bash
python -c 'import sklearn; print(sklearn.get_config()["working_memory"])'
```

**Check** · Verify the number of samples and features.

```bash
python -c 'import sklearn; from sklearn.datasets import load_iris; print(load_iris().data.shape)'
```

**Check** · Map class IDs to readable names.

```bash
python -c 'import sklearn; from sklearn.datasets import load_iris; print(load_iris().target_names)'
```

**Check** · Center and scale a two-row feature for inspection.

```bash
python -c 'import sklearn; from sklearn.preprocessing import StandardScaler; print(StandardScaler().fit_transform([[1.],[3.]]))'
```

**Check** · Replace a missing observation with the training mean.

```bash
python -c 'import sklearn; from sklearn.impute import SimpleImputer; print(SimpleImputer().fit_transform([[2.],[float("nan")],[4.]]))'
```

**Check** · Inspect a dense indicator matrix for two categories.

```bash
python -c 'import sklearn; from sklearn.preprocessing import OneHotEncoder; print(OneHotEncoder(sparse_output=False).fit_transform([["A"],["B"]]))'
```

### Selection and evaluation

**Check** · Examine train and validation indices for accidental overlap.

```bash
python -c 'import sklearn; from sklearn.model_selection import KFold; print(list(KFold(2).split(range(4))))'
```

**Check** · Enumerate candidates before budgeting search time.

```bash
python -c 'import sklearn; from sklearn.model_selection import ParameterGrid; print(list(ParameterGrid({"C":[.1,1,10]})))'
```

**Check** · Compute the fraction of correctly predicted labels.

```bash
python -c 'import sklearn; from sklearn.metrics import accuracy_score; print(accuracy_score([0,1,1],[0,0,1]))'
```

**Check** · Combine precision and recall for the positive class.

```bash
python -c 'import sklearn; from sklearn.metrics import f1_score; print(f1_score([0,1,1],[0,0,1]))'
```

**Check** · Measure regression error in original target units.

```bash
python -c 'import sklearn; from sklearn.metrics import mean_absolute_error; print(mean_absolute_error([1,3],[2,5]))'
```

**Check** · Review tunable settings before defining a search.

```bash
python -c 'import sklearn; from sklearn.tree import DecisionTreeClassifier; print(DecisionTreeClassifier().get_params())'
```

**Check** · Inspect cluster centers without treating their ordering as meaningful.

```bash
python -c 'import sklearn; from sklearn.cluster import KMeans; print(KMeans(2,n_init=2,random_state=1).fit([[0],[1],[9],[10]]).cluster_centers_)'
```

## Working examples

Extract Starter ZIP and open the examples directory in a terminal. Each file runs independently with the dependencies described here. Use a fresh folder for scripts that write files. Leave RUN_LIVE and RUN_UI unset for the local tests.

Install in an isolated Python 3.12 environment

```bash
python -m pip install scikit-learn==1.10.0 numpy==2.2.6
```

### 1. Prevent preprocessing leakage

Split before fitting. The scaler and classifier train on the same training subset inside one pipeline. Stratification maintains class proportions for a small holdout.

Save as pipeline.py and run python pipeline.py.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression

X, y = load_iris(return_X_y=True)
a, b, c, d = train_test_split(X, y, test_size=.2, stratify=y, random_state=3)
m = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500))
m.fit(a, c)
print("Holdout accuracy", m.score(b, d))
```

> **Expected result** · The score is a fraction between zero and one.

### 2. Compare folds using macro F1

Averaging F1 over classes gives each species equal weight. Print all fold scores so a low-performing split is visible alongside the mean.

Save as validate.py and run python validate.py.

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import cross_val_score
from sklearn.tree import DecisionTreeClassifier

X, y = load_iris(return_X_y=True)
scores = cross_val_score(DecisionTreeClassifier(max_depth=3, random_state=2),
                         X, y, cv=3, scoring="f1_macro")
assert len(scores) == 3
print(scores.round(3), round(scores.mean(), 3))
```

> **Expected result** · Three validation scores and their mean appear.

### 3. Measure a decision threshold

Turn probabilities into decisions before building the confusion matrix. Supplying labels fixes the row and column order, even if one class disappears.

Save as threshold.py and run python threshold.py.

```python
from sklearn.metrics import confusion_matrix

truth = [0, 1, 0, 1]
scores = [.1, .65, .3, .92]
for cutoff in (.5, .8):
    pred = [int(s >= cutoff) for s in scores]
    tn, fp, fn, tp = confusion_matrix(truth, pred, labels=[0, 1]).ravel()
    print(cutoff, "missed", fn, "false alarms", fp)
```

> **Expected result** · The stricter threshold misses one positive example.

## Quick reference

| API or concept | Purpose |
| --- | --- |
| `train_test_split` | Hold out an evaluation set |
| `StandardScaler` | Center and scale features |
| `Pipeline` | Fit transformations inside each split |
| `LogisticRegression` | Linear probabilistic classifier |
| `cross_val_score` | Score individual folds |

## Set up the example

Extract the Starter ZIP into a new folder. It contains the files shown below and GUIDE.md. Use Python 3.12 and a separate virtual environment. The activation command below uses a POSIX shell. On Windows PowerShell use `.\.venv\Scripts\Activate.ps1`.

```bash
python -m venv .venv
. .venv/bin/activate
python -m pip install -r requirements.txt
```

### requirements.txt

```text
scikit-learn>=1.5,<2
```

## Worked example

### `classify.py`

```python
from sklearn.datasets import load_iris
from sklearn.model_selection import train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix

x, y = load_iris(return_X_y=True)
x_train, x_test, y_train, y_test = train_test_split(
    x, y, test_size=0.2, stratify=y, random_state=42)
model = make_pipeline(StandardScaler(), LogisticRegression(max_iter=500))

if __name__ == "__main__":
    model.fit(x_train, y_train)
    predicted = model.predict(x_test)
    print("Accuracy", model.score(x_test, y_test))
    print(confusion_matrix(y_test, predicted))
```

```bash
python classify.py
```

The confusion matrix contains 30 observations. Each row represents ten actual examples of a species. Off-diagonal entries show which species were confused.

## Verify the result

### `check.py`

```python
from sklearn.model_selection import cross_val_score
from classify import model, x_train, y_train

scores = cross_val_score(model, x_train, y_train, cv=5, scoring="f1_macro")
print("Fold scores", scores.round(3))
print("Mean", scores.mean().round(3))
assert len(scores) == 5 and min(scores) > 0.6
```

```bash
python check.py
```

Each fold uses its own fitted scaler. Macro F1 weights classes equally. Select settings using these folds, then evaluate the chosen pipeline once on the held-out rows.

## Practice exercise

Compare C values of 0.1, 1 and 10 using model.set_params(logisticregression__C=value). Record mean and standard deviation for each before choosing.

## Troubleshooting

**Wrong feature count** — Pass all four features in training order. Use a two-dimensional array even for one row.

**Unstable scores** — Keep the split fixed when comparing model settings. For repeated subjects, split by subject ID.

## Official documentation

[scikit-learn reference](https://scikit-learn.org/stable/modules/generated/sklearn.pipeline.Pipeline.html)


## Practice lab

### Cross-validation looks too good

Look for rows derived from the same subject in both train and validation folds. Fit transformations inside a pipeline and repeat with a group-aware split. Measure the score difference before drawing conclusions about a more complex estimator.

## scikit-learn reference

The following sections adapt project documentation. Examples are independent excerpts and may require the surrounding setup in their linked sources.

## Clustering

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/clustering.rst)

Clustering of unlabeled data can be performed with the module sklearn.cluster.

Each clustering algorithm comes in two variants: a class, that implements the `fit` method to learn the clusters on train data, and a function, that, given train data, returns an array of integer labels corresponding to the different clusters. For the class, the labels over the training data can be found in the `labels_` attribute.

One important thing to note is that the algorithms implemented in this module can take different kinds of matrix as input. All the methods accept standard data matrices of shape `(n_samples, n_features)`. These can be obtained from the classes in the sklearn.feature_extraction module. For AffinityPropagation, SpectralClustering and DBSCAN one can also input similarity matrices of shape `(n_samples, n_samples)`. These can be obtained from the functions in the sklearn.metrics.pairwise module.

### Overview of clustering methods

A comparison of the clustering algorithms in scikit-learn

Very large `n_samples`, medium `n_clusters` with MiniBatch code

General-purpose, even cluster size, flat geometry, not too many clusters, inductive

Many clusters, uneven cluster size, non-flat geometry, inductive

Graph distance (e.g. nearest-neighbor graph)

Few clusters, even cluster size, non-flat geometry, transductive

number of clusters or distance threshold

Many clusters, possibly connectivity constraints, transductive

number of clusters or distance threshold, linkage type, distance

Many clusters, possibly connectivity constraints, non Euclidean distances, transductive

Non-flat geometry, uneven cluster sizes, outlier removal, transductive

Distances between nearest points

minimum cluster membership, minimum point neighbors

Non-flat geometry, uneven cluster sizes, outlier removal, transductive, hierarchical, variable cluster density

Non-flat geometry, uneven cluster sizes, variable cluster density, outlier removal, transductive

Flat geometry, good for density estimation, inductive

Mahalanobis distances to centers

branching factor, threshold, optional global clusterer.

Large dataset, outlier removal, data reduction, inductive

Euclidean distance between points

General-purpose, even cluster size, flat geometry, no empty clusters, inductive, hierarchical

Non-flat geometry clustering is useful when the clusters have a specific shape, i.e. a non-flat manifold, and the standard euclidean distance is not the right metric. This case arises in the two top rows of the figure above.

Gaussian mixture models, useful for clustering, are described in another chapter of the documentation dedicated to mixture models. KMeans can be seen as a special case of Gaussian mixture model with equal covariance per component.

Transductive clustering methods (in contrast to inductive clustering methods) are not designed to be applied to new, unseen data.

sphx_glr_auto_examples_cluster_plot_inductive_clustering.py: An example of an inductive clustering model for handling new data.

### K-means

Inertia makes the assumption that clusters are convex and isotropic, which is not always the case. It responds poorly to elongated clusters, or manifolds with irregular shapes.

Inertia is not a normalized metric: we just know that lower values are better and zero is optimal. But in very high-dimensional spaces, Euclidean distances tend to become inflated (this is an instance of the so-called "curse of dimensionality"). Running a dimensionality reduction algorithm such as PCA prior to k-means clustering can alleviate this problem and speed up the computations.

For more detailed descriptions of the issues shown above and how to address them, refer to the examples sphx_glr_auto_examples_cluster_plot_kmeans_assumptions.py and sphx_glr_auto_examples_cluster_plot_kmeans_silhouette_analysis.py.

K-means is often referred to as Lloyd's algorithm. In basic terms, the algorithm has three steps. The first step chooses the initial centroids, with the most basic method being to choose k samples from the dataset X. After initialization, K-means consists of looping between the two other steps. The first step assigns each sample to its nearest centroid. The second step creates new centroids by taking the mean value of all of the samples assigned to each previous centroid. The difference between the old and the new centroids are computed and the algorithm repeats these last two steps until this value is less than a threshold. In other words, it repeats until the centroids do not move significantly.

K-means is equivalent to the expectation-maximization algorithm with a small, all-equal, diagonal covariance matrix.

The algorithm can also be understood through the concept of Voronoi diagrams. First the Voronoi diagram of the points is calculated using the current centroids. Each segment in the Voronoi diagram becomes a separate cluster. Secondly, the centroids are updated to the mean of each segment. The algorithm then repeats this until a stopping criterion is fulfilled. Usually, the algorithm stops when the relative decrease in the objective function between iterations is less than the given tolerance value. This is not the case in this implementation: iteration stops when centroids move less than the tolerance.

Given enough time, K-means will always converge, however this may be to a local minimum. This is highly dependent on the initialization of the centroids. As a result, the computation is often done several times, with different initializations of the centroids. One method to help address this issue is the k-means++ initialization scheme, which has been implemented in scikit-learn (use the `init='k-means++'` parameter). This initializes the centroids to be (generally) distant from each other, leading to probably better results than random initialization, as shown in the reference. For detailed examples of comparing different initialization schemes, refer to sphx_glr_auto_examples_cluster_plot_kmeans_digits.py and sphx_glr_auto_examples_cluster_plot_kmeans_stability_low_dim_dense.py.

K-means++ can also be called independently to select seeds for other clustering algorithms, see sklearn.cluster.kmeans_plusplus for details and example usage.

The algorithm supports sample weights, which can be given by a parameter `sample_weight`. This allows assigning more weight to some samples when computing cluster centers and values of inertia. For example, assigning a weight of 2 to a sample is equivalent to adding a duplicate of that sample to the dataset X.

## Cross validation

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/cross_validation.rst)

Learning the parameters of a prediction function and testing it on the same data is a methodological mistake: a model that would just repeat the labels of the samples that it has just seen would have a perfect score but would fail to predict anything useful on yet-unseen data. This situation is called overfitting. To avoid it, it is common practice when performing a (supervised) machine learning experiment to hold out part of the available data as a test set `X_test, y_test`. Note that the word "experiment" is not intended to denote academic use only, because even in commercial settings machine learning usually starts out experimentally. Here is a flowchart of typical cross validation workflow in model training. The best parameters can be determined by grid search techniques.

Here, "parameters" are the parameters passed to an estimator's constructor. They include what are often called hyperparameters, such as the `max_depth` of a decision tree, as well as other configuration choices, such as which estimator to use in a pipeline step. They are not the values learned from the data during fit.

When evaluating different settings ("hyperparameters") for estimators, such as the `C` setting that must be manually set for an SVM, there is still a risk of overfitting *on the test set* because the parameters can be tweaked until the estimator performs optimally. This way, knowledge about the test set can "leak" into the model and evaluation metrics no longer report on generalization performance. To solve this problem, yet another part of the dataset can be held out as a so-called "validation set": training proceeds on the training set, after which evaluation is done on the validation set, and when the experiment seems to be successful, final evaluation can be done on the test set.

However, by partitioning the available data into three sets, we drastically reduce the number of samples which can be used for learning the model, and the results can depend on a particular random choice for the pair of (train, validation) sets.

the resulting model is validated on the remaining part of the data (i.e., it is used as a test set to compute a performance measure such as accuracy).

The performance measure reported by *k*-fold cross-validation is then the average of the values computed in the loop. This approach can be computationally expensive, but does not waste too much data (as is the case when fixing an arbitrary validation set), which is a major advantage in problems such as inverse inference where the number of samples is very small.

### Computing cross-validated metrics

The simplest way to use cross-validation is to call the cross_val_score helper function on the estimator and the dataset.

0.98 accuracy with a standard deviation of 0.02

When the `cv` argument is an integer, cross_val_score uses the KFold or StratifiedKFold strategies by default, the latter being used if the estimator derives from ClassifierMixin.

### The cross_validate function and multiple metric evaluation

It allows specifying multiple metrics for evaluation.

It returns a dict containing fit-times, score-times (and optionally training scores, fitted estimators, train-test split indices) in addition to the test score.

For single metric evaluation, where the scoring parameter is a string, callable or None, the keys will be - `['test_score', 'fit_time', 'score_time']`

And for multiple metric evaluation, the return value is a dict with the following keys - `['test_', 'test_', 'test_', 'fit_time', 'score_time']`

`return_train_score` is set to `False` by default to save computation time. To evaluate the scores on the training set as well you need to set it to `True`. You may also retain the estimator fitted on each training set by setting `return_estimator=True`. Similarly, you may set `return_indices=True` to retain the training and testing indices used to split the dataset into train and test sets for each cv split.

### Obtaining predictions by cross-validation

The function cross_val_predict has a similar interface to cross_val_score, but returns, for each element in the input, the prediction that was obtained for that element when it was in the test set. Only cross-validation strategies that assign all elements to a test set exactly once can be used (otherwise, an exception is raised).

The result of cross_val_predict may be different from those obtained using cross_val_score as the elements are grouped in different ways. The function cross_val_score takes an average over cross-validation folds, whereas cross_val_predict simply returns the labels (or probabilities) from several distinct models undistinguished. Thus, cross_val_predict is not an appropriate measure of generalization error.

Visualization of predictions obtained from different models.

Model blending: When predictions of one supervised estimator are used to train another estimator in ensemble methods.

The available cross validation iterators are introduced in the following section.

### Cross-validation iterators for i.i.d. data

Assuming that some data is Independent and Identically Distributed (i.i.d.) is making the assumption that all samples stem from the same generative process and that the generative process is assumed to have no memory of past generated samples.

The following cross-validators can be used in such cases.

While i.i.d. data is a common assumption in machine learning theory, it rarely holds in practice. If one knows that the samples have been generated using a time-dependent process, it is safer to use a time-series aware cross-validation scheme. Similarly, if we know that the generative process has a group structure (samples collected from different subjects, experiments, measurement devices), it is safer to use group-wise cross-validation.

## Decomposition

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/decomposition.rst)

### Exact PCA and probabilistic interpretation

PCA is used to decompose a multivariate dataset in a set of successive orthogonal components that explain a maximum amount of the variance. In scikit-learn, PCA is implemented as a *transformer* object that learns n components in its `fit` method, and can be used on new data to project it on these components.

PCA centers but does not scale the input data for each feature before applying the SVD. The optional parameter `whiten=True` makes it possible to project the data onto the singular space while scaling each component to unit variance. This is often useful if the models down-stream make strong assumptions on the isotropy of the signal: this is for example the case for Support Vector Machines with the RBF kernel and the K-Means clustering algorithm.

### Incremental PCA

Using its `partial_fit` method on chunks of data fetched sequentially from the local hard drive or a network database.

Calling its fit method on a memory mapped file using `numpy.memmap`.

IncrementalPCA only stores estimates of component and noise variances, in order to update `explained_variance_ratio_` incrementally. This is why memory usage depends on the number of samples per batch, rather than the number of samples to be processed in the dataset.

As in PCA, IncrementalPCA centers but does not scale the input data for each feature before applying the SVD.

### PCA using randomized SVD

It is often interesting to project data to a lower-dimensional space that preserves most of the variance, by dropping the singular vector of components associated with lower singular values.

For instance, if we work with 64x64 pixel gray-level pictures for face recognition, the dimensionality of the data is 4096 and it is slow to train an RBF support vector machine on such wide data. Furthermore we know that the intrinsic dimensionality of the data is much lower than 4096 since all pictures of human faces look somewhat alike. The samples lie on a manifold of much lower dimension (say around 200 for instance). The PCA algorithm can be used to linearly transform the data while both reducing the dimensionality and preserving most of the explained variance at the same time.

The class PCA used with the optional parameter `svd_solver='randomized'` is very useful in that case: since we are going to drop most of the singular vectors it is much more efficient to limit the computation to an approximated estimate of the singular vectors we will keep to actually perform the transform.

the implementation of `inverse_transform` in PCA with `svd_solver='randomized'` is not the exact inverse transform of `transform` even when `whiten=False` (default).

Algorithm 4.3 in "Finding structure with randomness: Stochastic algorithms for constructing approximate matrix decompositions" Halko, et al., 2009

"An implementation of a randomized algorithm for principal component analysis" A. Szlam et al. 2014

### Sparse principal components analysis (SparsePCA and MiniBatchSparsePCA)

SparsePCA is a variant of PCA, with the goal of extracting the set of sparse components that best reconstruct the data.

Mini-batch sparse PCA (MiniBatchSparsePCA) is a variant of SparsePCA that is faster but less accurate. The increased speed is reached by iterating over small chunks of the set of features, for a given number of iterations.

Principal component analysis (PCA) has the disadvantage that the components extracted by this method have exclusively dense expressions, i.e. they have non-zero coefficients when expressed as linear combinations of the original variables. This can make interpretation difficult. In many cases, the real underlying components can be more naturally imagined as sparse vectors; for example in face recognition, components might naturally map to parts of faces.

Sparse principal components yield a more parsimonious, interpretable representation, clearly emphasizing which of the original features contribute to the differences between samples.

While in the spirit of an online algorithm, the class MiniBatchSparsePCA does not implement `partial_fit` because the algorithm is online along the features direction, not the samples direction.

### Exact Kernel PCA

KernelPCA is an extension of PCA which achieves non-linear dimensionality reduction through the use of kernels (see metrics) [Scholkopf1997]_. It has many applications including denoising, compression and structured prediction (kernel dependency estimation). KernelPCA supports both `transform` and `inverse_transform`.

"Kernel principal component analysis." International conference on artificial neural networks. Springer, Berlin, Heidelberg, 1997.

"Learning to find pre-images." Advances in neural information processing systems 16 (2003): 449-456.

### Choice of solver for Kernel PCA

While in PCA the number of components is bounded by the number of features, in KernelPCA the number of components is bounded by the number of samples. Many real-world datasets have large number of samples! In these cases finding *all* the components with a full kPCA is a waste of computation time, as data is mostly described by the first few components (e.g. `n_components&lt;=100`). In other words, the centered Gram matrix that is eigendecomposed in the Kernel PCA fitting process has an effective rank that is much smaller than its size. This is a situation where approximate eigensolvers can provide speedup with very low precision loss.

## Ensemble

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/ensemble.rst)

Ensemble methods combine the predictions of several base estimators built with a given learning algorithm in order to improve generalizability / robustness over a single estimator.

Two very famous examples of ensemble methods are gradient-boosted trees and random forests.

More generally, ensemble models can be applied to any base learner beyond trees, in averaging methods such as Bagging methods, model stacking, or Voting, or in boosting, as AdaBoost.

### Gradient-boosted trees

Gradient Tree Boosting or Gradient Boosted Decision Trees (GBDT) is a generalization of boosting to arbitrary differentiable loss functions, see the seminal work of [Friedman2001]_. GBDT is an excellent model for both regression and classification, in particular for tabular data.

Scikit-learn provides two implementations of gradient-boosted trees: HistGradientBoostingClassifier vs GradientBoostingClassifier for classification, and the corresponding classes for regression. The former can be orders of magnitude faster than the latter when the number of samples is larger than tens of thousands of samples.

Missing values and categorical data are natively supported by the Hist... version, removing the need for additional preprocessing such as imputation.

GradientBoostingClassifier and GradientBoostingRegressor might be preferred for small sample sizes since binning may lead to split points that are too approximate in this setting.

### Histogram-Based Gradient Boosting

Scikit-learn 0.21 introduced two new implementations of gradient boosted trees, namely HistGradientBoostingClassifier and HistGradientBoostingRegressor, inspired by LightGBM (See [LightGBM]_).

These histogram-based estimators can be orders of magnitude faster than GradientBoostingClassifier and GradientBoostingRegressor when the number of samples is larger than tens of thousands of samples.

They also have built-in support for missing values, which avoids the need for an imputer.

These fast estimators first bin the input samples `X` into integer-valued bins (typically 256 bins) which tremendously reduces the number of splitting points to consider, and allows the algorithm to leverage integer-based data structures (histograms) instead of relying on sorted continuous values when building the trees. The API of these estimators is slightly different, and some of the features from GradientBoostingClassifier and GradientBoostingRegressor are not yet supported, for instance some loss functions.

### Usage

'quantile', which allows for estimating a conditional quantile that can later be used to obtain prediction intervals.

For classification, 'log_loss' is the only option. For binary classification it uses the binary log loss, also known as binomial deviance or binary cross-entropy. For `n_classes &gt;= 3`, it uses the multi-class log loss function, with multinomial deviance and categorical cross-entropy as alternative names. The appropriate loss version is selected based on y passed to fit.

The size of the trees can be controlled through the `max_leaf_nodes`, `max_depth`, and `min_samples_leaf` parameters.

The number of bins used to bin the data is controlled with the `max_bins` parameter. Using less bins acts as a form of regularization. It is generally recommended to use as many bins as possible (255), which is the default.

If T_k denotes the number of leaves in the k-th tree, then w_k is a vector of length T_k, which contains the leaf values of the form `w = -sum_gradient / (sum_hessian + l2_regularization)` (see equation (5) in [XGBoost]_).

The leaf values w_k are derived by dividing the sum of the gradients of the loss function by the combined sum of hessians. Adding the regularization to the denominator penalizes the leaves with small hessians (flat regions), resulting in smaller updates. Those w_k values contribute then to the model's prediction for a given input that ends up in the corresponding leaf. The final prediction is the sum of the base prediction and the contributions from each tree. The result of that sum is then transformed by the inverse link function depending on the choice of the loss function (see gradient_boosting_formulation).

Note that early-stopping is enabled by default if the number of samples is larger than 10,000. The early-stopping behaviour is controlled via the `early_stopping`, `scoring`, `validation_fraction`, `n_iter_no_change`, and `tol` parameters. It is possible to early-stop using an arbitrary scorer, or just the training or validation loss. Note that for technical reasons, using a callable as a scorer is significantly slower than using the loss. By default, early-stopping is performed if there are at least 10,000 samples in the training set, using the validation loss.

### Missing values support

HistGradientBoostingClassifier and HistGradientBoostingRegressor have built-in support for missing values (NaNs).

If no missing values were encountered for a given feature during training, then samples with missing values are mapped to whichever child has the most samples.

### Sample weight support

HistGradientBoostingClassifier and HistGradientBoostingRegressor support sample weights during fit.

As you can see, the `[1, 0]` is comfortably classified as `1` since the first two samples are ignored due to their sample weights.

Implementation detail: taking sample weights into account amounts to multiplying the gradients (and the hessians) by the sample weights. Note that the binning stage (specifically the quantiles computation) does not take the weights into account.

`min_samples_leaf` is applied to the sample count (number of data rows) and ignores `sample_weight`. As a consequence, the repeated/weighted equivalence described in sample_weight only holds when `min_samples_leaf=1`.

### Categorical Features Support

HistGradientBoostingClassifier and HistGradientBoostingRegressor have native support for categorical features: they can consider splits on non-ordered, categorical data.

For datasets with categorical features, using the native categorical support is often better than relying on one-hot encoding (sklearn.preprocessing.OneHotEncoder), because one-hot encoding requires more tree depth to achieve equivalent splits. It is also usually better to rely on the native categorical support rather than to treat categorical features as continuous (ordinal), which happens for ordinal-encoded categorical data, since categories are nominal quantities where order does not matter.

Finally, when the input is a DataFrame we can use `categorical_features="from_dtype"` in which case all columns with a categorical `dtype` will be treated as categorical features.

The cardinality of each categorical feature must be less than the `max_bins` parameter. For an example using histogram-based gradient boosting on categorical features, see sphx_glr_auto_examples_ensemble_plot_gradient_boosting_categorical.py.

## Feature selection

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/feature_selection.rst)

The classes in the sklearn.feature_selection module can be used for feature selection/dimensionality reduction on sample sets, either to improve estimators' accuracy scores or to boost their performance on very high-dimensional datasets.

### Removing features with low variance

VarianceThreshold is a simple baseline approach to feature selection. It removes all features whose variance doesn't meet some threshold. By default, it removes all zero-variance features, i.e. features that have the same value in all samples.

As an example, suppose that we have a dataset with boolean features, and we want to remove all features that are either one or zero (on or off) in more than 80% of the samples. Boolean features are Bernoulli random variables, and the variance of such variables is given by

As expected, `VarianceThreshold` has removed the first column, which has a probability p = 5/6 &gt;.8 of containing a zero.

### Univariate feature selection

SelectKBest removes all but the k highest scoring features

SelectPercentile removes all but a user-specified highest scoring percentage of features

using common univariate statistical tests for each feature: false positive rate SelectFpr, false discovery rate SelectFdr, or family wise error SelectFwe.

GenericUnivariateSelect allows to perform univariate feature selection with a configurable strategy. This allows to select the best univariate selection strategy with hyper-parameter search estimator.

If you use sparse data (i.e. data represented as sparse matrices), chi2, mutual_info_regression, mutual_info_classif will deal with the data without making it dense.

Beware not to use a regression scoring function with a classification problem, you will get useless results.

The SelectPercentile and SelectKBest support unsupervised feature selection as well. One needs to provide a `score_func` where `y=None`. The `score_func` should use internally `X` to compute the scores.

### Recursive feature elimination

Given an external estimator that assigns weights to features (e.g., the coefficients of a linear model), the goal of recursive feature elimination (RFE) is to select features by recursively considering smaller and smaller sets of features. First, the estimator is trained on the initial set of features and the importance of each feature is obtained either through any specific attribute (such as `coef_`, `feature_importances_`) or callable. Then, the least important features are pruned from the current set of features. That procedure is recursively repeated on the pruned set until the desired number of features to select is eventually reached.

RFECV performs RFE in a cross-validation loop to find the optimal number of features. In more details, the number of features selected is tuned automatically by fitting an RFE selector on the different cross-validation splits (provided by the `cv` parameter). The performance of the RFE selector is evaluated using `scorer` for different numbers of selected features and aggregated together. Finally, the scores are averaged across folds and the number of features selected is set to the number of features that maximize the cross-validation score.

sphx_glr_auto_examples_feature_selection_plot_rfe_digits.py: A recursive feature elimination example showing the relevance of pixels in a digit classification task.

sphx_glr_auto_examples_feature_selection_plot_rfe_with_cross_validation.py: A recursive feature elimination example with automatic tuning of the number of features selected with cross-validation.

### Feature selection using SelectFromModel

SelectFromModel is a meta-transformer that can be used alongside any estimator that assigns importance to each feature through a specific attribute (such as `coef_`, `feature_importances_`) or via an `importance_getter` callable after fitting. The features are considered unimportant and removed if the corresponding importance of the feature values is below the provided `threshold` parameter. Apart from specifying the threshold numerically, there are built-in heuristics for finding a threshold using a string argument. Available heuristics are "mean", "median" and float multiples of these like "0.1*mean". In combination with the `threshold` criteria, one can use the `max_features` parameter to set a limit on the number of features to select.

For examples on how it is to be used refer to the sections below.

### L1-based feature selection

With SVMs, the parameter C controls the sparsity: the smaller C the fewer features selected. With logistic regression and Lasso, the higher the alpha parameter, the fewer features selected.

For a good choice of alpha, the lasso can fully recover the exact set of non-zero variables using only few observations, provided certain specific conditions are met. In particular, the number of samples should be "sufficiently large", or L1 models will perform at random, where "sufficiently large" depends on the number of non-zero coefficients, the logarithm of the number of features, the amount of noise, the smallest absolute value of non-zero coefficients, and the structure of the design matrix X. In addition, the design matrix must display certain specific properties, such as not being too correlated. On the use of Lasso for sparse signal recovery, see this example on compressive sensing: sphx_glr_auto_examples_applications_plot_tomography_l1_reconstruction.py.

There is no general rule to select an alpha parameter for recovery of non-zero coefficients. It can be set by cross-validation (sklearn.linear_model.LassoCV or sklearn.linear_model.LassoLarsCV), though this may lead to under-penalized models: including a small number of non-relevant variables is not detrimental to prediction score. BIC (sklearn.linear_model.LassoLarsIC) tends, on the opposite, to set high values of alpha.

Richard G. Baraniuk "Compressive Sensing", IEEE Signal Processing Magazine [120] July 2007

### Tree-based feature selection

sphx_glr_auto_examples_ensemble_plot_forest_importances.py: example on synthetic data showing the recovery of the actually meaningful features.

sphx_glr_auto_examples_inspection_plot_permutation_importance.py: example discussing the caveats of using impurity-based feature importances as a proxy for feature relevance.

## Grid search

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/grid_search.rst)

### Tuning the hyper-parameters of an estimator

Hyper-parameters are parameters that are not directly learnt within estimators. In scikit-learn they are passed as arguments to the constructor of the estimator classes. Typical examples include `C`, `kernel` and `gamma` for Support Vector Classifier, `alpha` for Lasso, etc.

It is possible and recommended to search the hyper-parameter space for the best cross validation score.

Two generic approaches to parameter search are provided in scikit-learn: for given values, GridSearchCV exhaustively considers all parameter combinations, while RandomizedSearchCV can sample a given number of candidates from a parameter space with a specified distribution. Both these tools have successive halving counterparts HalvingGridSearchCV and HalvingRandomSearchCV, which can be much faster at finding a good parameter combination.

After describing these tools we detail best practices applicable to these approaches. Some models allow for specialized, efficient parameter search strategies, outlined in alternative_cv.

Note that it is common that a small subset of those parameters can have a large impact on the predictive or computation performance of the model while others can be left to their default values. It is recommended to read the docstring of the estimator class to get a finer understanding of their expected behavior, possibly by reading the enclosed reference to the literature.

### Exhaustive Grid Search

specifies that two grids should be explored: one with a linear kernel and C values in [1, 10, 100, 1000], and the second one with an RBF kernel, and the cross-product of C values ranging in [1, 10, 100, 1000] and gamma values in [0.001, 0.0001].

The GridSearchCV instance implements the usual estimator API: when "fitting" it on a dataset all the possible combinations of parameter values are evaluated and the best combination is retained.

### Randomized Parameter Optimization

A budget can be chosen independent of the number of parameters and possible values.

Adding parameters that do not influence the performance does not decrease efficiency.

This example uses the `scipy.stats` module, which contains many useful distributions for sampling parameters, such as `expon`, `gamma`, `uniform`, `loguniform` or `randint`.

In principle, any function can be passed that provides a `rvs` (random variate sample) method to sample a value. A call to the `rvs` function should provide independent random samples from possible parameter values on consecutive calls.

The distributions in `scipy.stats` prior to version scipy 0.16 do not allow specifying a random state. Instead, they use the global numpy random state, that can be seeded via `np.random.seed` or set using `np.random.set_state`. However, beginning scikit-learn 0.18, the sklearn.model_selection module sets the random state provided by the user if scipy &gt;= 0.16 is also available.

For continuous parameters, such as `C` above, it is important to specify a continuous distribution to take full advantage of the randomization. This way, increasing `n_iter` will always lead to a finer search.

A continuous log-uniform random variable is the continuous version of a log-spaced parameter. For example to specify the equivalent of `C` from above, `loguniform(1, 100)` can be used instead of `[1, 10, 100]`.

from sklearn.utils.fixes import loguniform {'C': loguniform(1e0, 1e3), 'gamma': loguniform(1e-4, 1e-3), 'kernel': ['rbf'], 'class_weight':['balanced', None]}

sphx_glr_auto_examples_model_selection_plot_randomized_search.py compares the usage and efficiency of randomized search and grid search.

Bergstra, J. and Bengio, Y., Random search for hyper-parameter optimization, The Journal of Machine Learning Research (2012)

### Searching for optimal parameters with successive halving

Scikit-learn also provides the HalvingGridSearchCV and HalvingRandomSearchCV estimators that can be used to search a parameter space using successive halving [1]_ [2]_. Successive halving (SH) is like a tournament among candidate parameter combinations. SH is an iterative selection process where all candidates (the parameter combinations) are evaluated with a small amount of resources at the first iteration. Only some of these candidates are selected for the next iteration, which will be allocated more resources. For parameter tuning, the resource is typically the number of training samples, but it can also be an arbitrary numeric parameter such as `n_estimators` in a random forest.

The resource increase chosen should be large enough so that a large improvement in scores is obtained when taking into account statistical significance.

As illustrated in the figure below, only a subset of candidates 'survive' until the last iteration. These are the candidates that have consistently ranked among the top-scoring candidates across all iterations. Each iteration is allocated an increasing amount of resources per candidate, here the number of samples.

We here briefly describe the main parameters, but each parameter and their interactions are described more in detail in the dropdown section below. The `factor` (&gt; 1) parameter controls the rate at which the resources grow, and the rate at which the number of candidates decreases. In each iteration, the number of resources per candidate is multiplied by `factor` and the number of candidates is divided by the same factor. Along with `resource` and `min_resources`, `factor` is the most important parameter to control the search in our implementation, though a value of 3 usually works well. `factor` effectively controls the number of iterations in HalvingGridSearchCV and the number of candidates (by default) and iterations in HalvingRandomSearchCV. `aggressive_elimination=True` can also be used if the number of available resources is small. More control is available through tuning the `min_resources` parameter.

The sections below dive into technical aspects of successive halving.

Beside `factor`, the two main parameters that influence the behaviour of a successive halving search are the `min_resources` parameter, and the number of candidates (or parameter combinations) that are evaluated. `min_resources` is the amount of resources allocated at the first iteration for each candidate. The number of candidates is specified directly in HalvingRandomSearchCV, and is determined from the `param_grid` parameter of HalvingGridSearchCV.

## Linear model

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/linear_model.rst)

### Linear Models

A consequence of the common linear predictor for all linear models is that each feature in `X` as passed to `fit` contributes a separate additive linear term. Non-linear terms and interactions of features must be added in the preprocessing as shown further down in Polynomial regression. On top, it is considered good practice to standardize `X` before fitting a linear model.

To perform classification with generalized linear models, see Logistic_regression.

### Ordinary Least Squares

When features are correlated, e.g. some columns of the design matrix X have an approximately linear dependence, the design matrix becomes ill-conditioned (close to singular) and as a result, the least squares estimate becomes highly sensitive to random errors or small changes in the observed target y, leading to a large inflation of the variance of the estimated coefficients. This situation of *multicollinearity* can arise, for example, when data are collected without an experimental design like in an observational study.

One possible remedy is to add a penalty for the size of the coefficients as in Ridge regression.

For sparse `X`, the least squares problem is solved by the iterative solver SciPy lsqr.

### Non-Negative Least Squares

It is possible to constrain all the coefficients to be non-negative, which may be useful when they represent some physical or naturally non-negative quantities (e.g., frequency counts or prices of goods). LinearRegression accepts a boolean `positive` parameter: when set to `True`, Non-Negative Least Squares are then applied via SciPy nnls.

### Regression

The estimated coefficients become more robust to collinearity and ill-conditioning.

For an appropriate choice of `alpha`, the expected out-of-sample squared error (*risk*) is lower, i.e. the expected prediction accuracy is better.

Because Ridge penalizes coefficient magnitudes, feature scales matter: for a comparable effect on the target, a feature with larger values can have a smaller coefficient and be penalized less. Standardizing features makes the penalty more comparable across them.

If distances of cities of a country (in meters, typically several thousands) and travel times between cities (in hours, typically smaller 24) have similar effect on the target, Ridge will tend to shrink the travel time coefficient more when the features are unstandardized.

Note that the class Ridge implements different algorithms, all with different strengths and weaknesses, to solve the minimization problem. They are exposed as parameter `solver`. To ease this choice, the option `solver="auto"` automatically selects a suitable solver for the data and settings at hand. It will choose between the `"lbfgs"`, `"cholesky"`, and `"sparse_cg"` solvers. Ridge will begin checking the conditions shown in the following table from top to bottom. If the condition is true, the corresponding solver is chosen.

Here, I is the identity matrix of the appropriate size, c denotes the dual coefficients, and X and y denote the data after mean centering and sample-weight rescaling, when applicable.

### Classification

The Ridge regressor has the classifier variant RidgeClassifier. This classifier first converts binary targets to `{-1, 1}` and then treats the problem as a regression task, optimizing the same objective as above. The predicted class corresponds to the sign of the regressor's prediction. For multiclass classification, the problem is treated as multi-output regression, and the predicted class corresponds to the output with the highest value.

It might seem questionable to use a (penalized) Least Squares loss to fit a classification model instead of the more traditional logistic or hinge losses. However, in practice, all those models can lead to similar cross-validation scores in terms of accuracy or precision/recall on data with a good (and linear) class separation. The advantage with the penalized least squares loss used by the RidgeClassifier is that it allows for a very different choice of the numerical solvers with distinct computational performance profiles.

The RidgeClassifier can be significantly faster than e.g. LogisticRegression with a high number of classes because it needs to compute the projection matrix (X^T X)^{-1} X^T only once.

This classifier is sometimes referred to as a Least Squares Support Vector Machine with a linear kernel.

RidgeCV and RidgeClassifierCV implement ridge regression/classification with built-in cross-validation of the `alpha` parameter. They work in the same way as sklearn.model_selection.GridSearchCV except that they default to efficient Leave-One-Out cross-validation. When using the default cross-validation, `alpha` cannot be 0 due to the formulation used to calculate Leave-One-Out error. See [RL2007]_ for details.

RidgeCV(alphas=array([1.e-06, 1.e-05, 1.e-04, 1.e-03, 1.e-02, 1.e-01, 1.e+00, 1.e+01, 1.e+02, 1.e+03, 1.e+04, 1.e+05, 1.e+06]))

Specifying the value of the cv attribute will trigger the use of cross-validation with sklearn.model_selection.GridSearchCV, for example `cv=10` for 10-fold cross-validation, rather than Leave-One-Out Cross-Validation.

Estimation for Nonorthogonal Problems. Technometrics, 12(1), 55-67. &lt;10.2307/1267351&gt;

### Lasso

The Lasso is a linear model that estimates sparse coefficients, meaning that it is able to set coefficients exactly to zero. A feature with a zero coefficient could be excluded from the model. Lasso is useful in some contexts due to its tendency to prefer solutions with fewer non-zero coefficients, effectively reducing the number of features upon which the given solution is dependent. For this reason, Lasso and its variants are fundamental to the field of compressed sensing. Under certain conditions, it can recover the exact set of non-zero coefficients (see sphx_glr_auto_examples_applications_plot_tomography_l1_reconstruction.py).

## Model evaluation

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/model_evaluation.rst)

Which scoring function should I use?*

Which scoring function is a good one for my task?*

Predicting: Usually, the response variable Y is a random variable, in the sense that there is *no deterministic* function Y = g(X) of the features X. Instead, there is a probability distribution F of Y. One can aim to predict the whole distribution, known as *probabilistic prediction*, or---more the focus of scikit-learn---issue a *point prediction* (or point forecast) by choosing a property or functional of that distribution F. Typical examples are the mean (expected value), the median or a quantile of the response variable Y (conditionally on X).

Once a strictly consistent scoring function is chosen, it is best used for both: as loss function for model training and as metric/score in model evaluation and model comparison.

Note that for regressors, the prediction is done with predict while for classifiers it is usually predict_proba.

Decision Making: The most common decisions are done on binary classification tasks, where the result of predict_proba is turned into a single outcome, e.g., from the predicted probability of rain a decision is made on how to act (whether to take mitigating measures like an umbrella or not). For classifiers, this is what predict returns. See also threshold_tuning. There are many scoring functions which measure different aspects of such a decision, most of them are covered with or derived from the metrics.confusion_matrix.

List of strictly consistent scoring functions: Here, we list some of the most relevant statistical functionals and corresponding strictly consistent scoring functions for tasks in practice. Note that the list is not complete and that there are more of them. For further criteria on how to select a specific one, see [Fissler2022]_.

functional scoring or loss function response `y` prediction

Classification mean Brier score 1 multi-class `predict_proba` mean log loss multi-class `predict_proba` mode zero-one loss 2 multi-class `predict`, categorical Regression mean squared error 3 all reals `predict`, all reals mean Poisson deviance non-negative `predict`, strictly positive mean Gamma deviance strictly positive `predict`, strictly positive mean Tweedie deviance depends on `power` `predict`, depends on `power` median absolute error all reals `predict`, all reals quantile pinball loss all reals `predict`, all reals mode no consistent one exists reals

1 The Brier score is just a different name for the squared error in case of classification with one-hot encoded targets.

2 The zero-one loss is only consistent but not strictly consistent for the mode. The zero-one loss is equivalent to one minus the accuracy score, meaning it gives different score values but the same ranking.

3 R² gives the same ranking as squared error.

Scoring Rules, Prediction, and Estimation &lt;10.1198/016214506000001437&gt; In: Journal of the American Statistical Association 102 (2007), pp. 359– 378. link to pdf

Comparison and Calibration Assessment: User Guide for Consistent Scoring Functions in Machine Learning and Actuarial Practice. &lt;2202.12780&gt;

### Scoring API overview

Estimator score method: Estimators have a `score` method providing a default evaluation criterion for the problem they are designed to solve. Most commonly this is accuracy for classifiers and the coefficient of determination (R^2) for regressors. Details for each estimator can be found in its documentation.

Scoring parameter: Model-evaluation tools that use cross-validation (such as model_selection.GridSearchCV, model_selection.validation_curve and linear_model.LogisticRegressionCV) rely on an internal *scoring* strategy. This can be specified using the `scoring` parameter of that tool and is discussed in the section scoring_parameter.

Metric functions: The sklearn.metrics module implements functions assessing prediction error for specific purposes. These metrics are detailed in sections on classification_metrics, multilabel_ranking_metrics, regression_metrics and clustering_metrics.

Finally, dummy_estimators are useful to get a baseline value of those metrics for random predictions.

For "pairwise" metrics, between *samples* and not estimators or predictions, see the metrics section.

Model selection and evaluation tools that internally use cross-validation (such as model_selection.GridSearchCV, model_selection.validation_curve and linear_model.LogisticRegressionCV) take a `scoring` parameter that controls what metric they apply to the estimators evaluated.

`None`: the estimator's default evaluation criterion (i.e., the metric used in the estimator's `score` method) is used.

String name : common metrics can be passed via a string name.

Callable : more complex metrics can be passed via a custom metric callable (e.g., function).

Some tools do also accept multiple metric evaluation. See multimetric_scoring for details.

### String name scorers

For the most common use cases, you can designate a scorer object with the `scoring` parameter via a string name; the table below shows all possible values. All scorer objects follow the convention that higher return values are better than lower return values. Thus metrics which measure the distance between the model and the data, like metrics.mean_squared_error, are available as 'neg_mean_squared_error' which return the negated value of the metric.

Scoring string name Function Comment

Classification 'accuracy' metrics.accuracy_score 'balanced_accuracy' metrics.balanced_accuracy_score 'top_k_accuracy' metrics.top_k_accuracy_score 'average_precision' metrics.average_precision_score 'neg_brier_score' metrics.brier_score_loss requires `predict_proba` support 'f1' metrics.f1_score for binary targets 'f1_micro' metrics.f1_score micro-averaged 'f1_macro' metrics.f1_score macro-averaged 'f1_weighted' metrics.f1_score weighted average 'f1_samples' metrics.f1_score by multilabel sample 'neg_log_loss' metrics.log_loss requires `predict_proba` support 'precision' etc. metrics.precision_score suffixes apply as with 'f1' 'recall' etc. metrics.recall_score suffixes apply as with 'f1' 'jaccard' etc. metrics.jaccard_score suffixes apply as with 'f1' 'roc_auc' metrics.roc_auc_score 'roc_auc_ovr' metrics.roc_auc_score 'roc_auc_ovo' metrics.roc_auc_score 'roc_auc_ovr_weighted' metrics.roc_auc_score 'roc_auc_ovo_weighted' metrics.roc_auc_score 'd2_log_loss_score' metrics.d2_log_loss_score requires `predict_proba` support 'd2_brier_score' metrics.d2_brier_score requires `predict_proba` support

Clustering 'adjusted_mutual_info_score' metrics.adjusted_mutual_info_score 'adjusted_rand_score' metrics.adjusted_rand_score 'completeness_score' metrics.completeness_score 'fowlkes_mallows_score' metrics.fowlkes_mallows_score 'homogeneity_score' metrics.homogeneity_score 'mutual_info_score' metrics.mutual_info_score 'normalized_mutual_info_score' metrics.normalized_mutual_info_score 'rand_score' metrics.rand_score 'v_measure_score' metrics.v_measure_score

## Preprocessing

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/preprocessing.rst)

### Preprocessing data

The `sklearn.preprocessing` package provides several common utility functions and transformer classes to change raw feature vectors into a representation that is more suitable for the downstream estimators.

In general, many learning algorithms such as linear models benefit from standardization of the data set (see sphx_glr_auto_examples_preprocessing_plot_scaling_importance.py). If some outliers are present in the set, robust scalers or other transformers can be more appropriate. The behaviors of the different scalers, transformers, and normalizers on a dataset containing marginal outliers are highlighted in sphx_glr_auto_examples_preprocessing_plot_all_scaling.py.

### Standardization, or mean removal and variance scaling

Standardization of datasets is a common requirement for many machine learning estimators implemented in scikit-learn; they might behave badly if the individual features do not more or less look like standard normally distributed data: Gaussian with zero mean and unit variance.

In practice we often ignore the shape of the distribution and just transform the data to center it by removing the mean value of each feature, then scale it by dividing non-constant features by their standard deviation.

For instance, many elements used in the objective function of a learning algorithm (such as the RBF kernel of Support Vector Machines or the l1 and l2 regularizers of linear models) may assume that all features are centered around zero or have variance in the same order. If a feature has a variance that is orders of magnitude larger than others, it might dominate the objective function and make the estimator unable to learn from other features correctly as expected.

Pipeline(steps=[('standardscaler', StandardScaler()), ('logisticregression', LogisticRegression())])

It is possible to disable either centering or scaling by either passing `with_mean=False` or `with_std=False` to the constructor of StandardScaler.

### Scaling features to a range

An alternative standardization is scaling features to lie between a given minimum and maximum value, often between zero and one, or so that the maximum absolute value of each feature is scaled to unit size. This can be achieved using MinMaxScaler or MaxAbsScaler, respectively.

The motivation to use this scaling includes robustness to very small standard deviations of features and preserving zero entries in sparse data.

MaxAbsScaler works in a very similar fashion, but scales in a way that the training data lies within the range `[-1, 1]` by dividing through the largest maximum value in each feature. It is meant for data that is already centered at zero or sparse data.

### Scaling sparse data

Centering sparse data would destroy the sparseness structure in the data, and thus rarely is a sensible thing to do. However, it can make sense to scale sparse inputs, especially if features are on different scales.

MaxAbsScaler was specifically designed for scaling sparse data, and is the recommended way to go about this. However, StandardScaler can accept `scipy.sparse` matrices as input, as long as `with_mean=False` is explicitly passed to the constructor. Otherwise a `ValueError` will be raised as silently centering would break the sparsity and would often crash the execution by allocating excessive amounts of memory unintentionally. RobustScaler cannot be fitted to sparse inputs, but you can use the `transform` method on sparse inputs.

Note that the scalers accept both Compressed Sparse Rows and Compressed Sparse Columns format (see `scipy.sparse.csr_matrix` and `scipy.sparse.csc_matrix`). Any other sparse input will be converted to the Compressed Sparse Rows representation. To avoid unnecessary memory copies, it is recommended to choose the CSR or CSC representation upstream.

Finally, if the centered data is expected to be small enough, explicitly converting the input to an array using the `toarray` method of sparse matrices is another option.

### Scaling data with outliers

If your data contains many outliers, scaling using the mean and variance of the data is likely to not work very well. In these cases, you can use RobustScaler as a drop-in replacement instead. It uses more robust estimates for the center and range of your data.

Further discussion on the importance of centering and scaling data is available on this FAQ: Should I normalize/standardize/rescale the data?

It is sometimes not enough to center and scale the features independently, since a downstream model can further make some assumption on the linear independence of the features.

To address this issue you can use sklearn.decomposition.PCA with `whiten=True` to further remove the linear correlation across features.

### Centering kernel matrices

We can have a look at the mathematical formulation now that we have the intuition. Let K be a kernel matrix of shape `(n_samples, n_samples)` computed from X, a data matrix of shape `(n_samples, n_features)`, during the `fit` step. K is defined by

"Nonlinear component analysis as a kernel eigenvalue problem." Neural computation 10.5 (1998): 1299-1319.

### Non-linear transformation

Two types of transformations are available: quantile transforms and power transforms. Both quantile and power transforms are based on monotonic transformations of the features and thus preserve the rank of the values along each feature.

Power transforms are a family of parametric transformations that aim to map data from any distribution to as close to a Gaussian distribution.

### Mapping to a Gaussian distribution

In many modeling scenarios, normality of the features in a dataset is desirable. Power transforms are a family of parametric, monotonic transformations that aim to map data from any distribution to as close to a Gaussian distribution as possible in order to stabilize variance and minimize skewness.

PowerTransformer currently provides two such power transformations, the Yeo-Johnson transform and the Box-Cox transform.

Below are examples of Box-Cox and Yeo-Johnson applied to various probability distributions. Note that when applied to certain distributions, the power transforms achieve very Gaussian-like results, but with others, they are ineffective. This highlights the importance of visualizing the data before and after transformation.

Thus the median of the input becomes the mean of the output, centered at 0. The normal output is clipped so that the input's minimum and maximum --- corresponding to the 1e-7 and 1 - 1e-7 quantiles respectively --- do not become infinite under the transformation.

## Svm

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/svm.rst)

### Support Vector Machines

Support vector machines (SVMs) are a set of supervised learning methods used for classification, regression and outliers detection.

Effective in high dimensional spaces.

Still effective in cases where number of dimensions is greater than the number of samples.

Uses a subset of training points in the decision function (called support vectors), so it is also memory efficient.

Versatile: different svm_kernels can be specified for the decision function. Common kernels are provided, but it is also possible to specify custom kernels.

If the number of features is much greater than the number of samples, avoid over-fitting in choosing svm_kernels and regularization term is crucial.

SVMs do not directly provide probability estimates, these are calculated using an expensive five-fold cross-validation (see Scores and probabilities, below).

The support vector machines in scikit-learn support both dense (`numpy.ndarray` and convertible to that by `numpy.asarray`) and sparse (any `scipy.sparse`) sample vectors as input. However, to use an SVM to make predictions for sparse data, it must have been fit on such data. For optimal performance, use C-ordered `numpy.ndarray` (dense) or `scipy.sparse.csr_matrix` (sparse) with `dtype=float64`.

### Classification

SVC, NuSVC and LinearSVC are classes capable of performing binary and multi-class classification on a dataset.

SVC and NuSVC are similar methods, but accept slightly different sets of parameters and have different mathematical formulations (see section svm_mathematical_formulation). On the other hand, LinearSVC is another (faster) implementation of Support Vector Classification for the case of a linear kernel. It also lacks some of the attributes of SVC and NuSVC, like `support_`. LinearSVC uses `squared_hinge` loss and due to its implementation in `liblinear` it also regularizes the intercept, if considered. This effect can however be reduced by carefully fine tuning its `intercept_scaling` parameter, which allows the intercept term to have a different regularization behavior compared to the other features. The classification results and score can therefore differ from the other two classifiers.

### Multi-class classification

SVC and NuSVC implement the "one-versus-one" ("ovo") approach for multi-class classification, which constructs `n_classes * (n_classes - 1) / 2` classifiers, each trained on data from two classes. Internally, the solver always uses this "ovo" strategy to train the models. However, by default, the `decision_function_shape` parameter is set to `"ovr"` ("one-vs-rest"), to have a consistent interface with other classifiers by monotonically transforming the "ovo" decision function into an "ovr" decision function of shape `(n_samples, n_classes)`.

On the other hand, LinearSVC implements a "one-vs-rest" ("ovr") multi-class strategy, thus training `n_classes` models.

Note that the LinearSVC also implements an alternative multi-class strategy, the so-called multi-class SVM formulated by Crammer and Singer

one-vs-rest classification is usually preferred, since the results are mostly similar, but the runtime is significantly less.

For "one-vs-rest" LinearSVC the attributes `coef_` and `intercept_` have the shape `(n_classes, n_features)` and `(n_classes,)` respectively. Each row of the coefficients corresponds to one of the `n_classes` "one-vs-rest" classifiers and similar for the intercepts, in the order of the "one" class.

In the case of "one-vs-one" SVC and NuSVC, the layout of the attributes is a little more involved. In the case of a linear kernel, the attributes `coef_` and `intercept_` have the shape `(n_classes * (n_classes - 1) / 2, n_features)` and `(n_classes * (n_classes - 1) / 2)` respectively. This is similar to the layout for LinearSVC described above, with each row now corresponding to a binary classifier. The order for classes 0 to n is "0 vs 1", "0 vs 2",... "0 vs n", "1 vs 2", "1 vs 3", "1 vs n",... "n-1 vs n".

The shape of `dual_coef_` is `(n_classes-1, n_SV)` with a somewhat hard to grasp layout. The columns correspond to the support vectors involved in any of the `n_classes * (n_classes - 1) / 2` "one-vs-one" classifiers. Each support vector `v` has a dual coefficient in each of the `n_classes - 1` classifiers comparing the class of `v` against another class. Note that some, but not all, of these dual coefficients, may be zero. The `n_classes - 1` entries in each column are these dual coefficients, ordered by the opposing class.

### Scores and probabilities

The `decision_function` method of SVC and NuSVC gives per-class scores for each sample (or a single score per sample in the binary case). When the constructor option `probability` is set to `True`, class membership probability estimates (from the methods `predict_proba` and `predict_log_proba`) are enabled. In the binary case, the probabilities are calibrated using Platt scaling [#1]_: logistic regression on the SVM's scores, fit by an additional cross-validation on the training data. In the multiclass case, this is extended as per [#2]_.

The same probability calibration procedure is available for all estimators via the sklearn.calibration.CalibratedClassifierCV (see calibration). In the case of SVC and NuSVC, this procedure is builtin to `libsvm`_ which is used under the hood, so it does not rely on scikit-learn's sklearn.calibration.CalibratedClassifierCV.

the "argmax" of the scores may not be the argmax of the probabilities

in binary classification, a sample may be labeled by `predict` as belonging to the positive class even if the output of `predict_proba` is less than 0.5; and similarly, it could be labeled as negative even if the output of `predict_proba` is more than 0.5.

Platt's method is also known to have theoretical issues. If confidence scores are required, but these do not have to be probabilities, then it is advisable to set `probability=False` and use `decision_function` instead of `predict_proba`.

Please note that when `decision_function_shape='ovr'` and `n_classes &gt; 2`, unlike `decision_function`, the `predict` method does not try to break ties by default. You can set `break_ties=True` for the output of `predict` to be the same as `np.argmax(clf.decision_function(...), axis=1)`, otherwise the first class among the tied classes will always be returned; but have in mind that it comes with a computational cost. See sphx_glr_auto_examples_svm_plot_svm_tie_breaking.py

### Unbalanced problems

In problems where it is desired to give more importance to certain classes or certain individual samples, the parameters `class_weight` and `sample_weight` can be used.

## Tree

[Source · scikit-learn/scikit-learn](https://github.com/scikit-learn/scikit-learn/blob/main/doc/modules/tree.rst)

### Decision Trees

Decision Trees (DTs) are a non-parametric supervised learning method used for classification and regression. The goal is to create a model that predicts the value of a target variable by learning simple decision rules inferred from the data features. A tree can be seen as a piecewise constant approximation.

Simple to understand and to interpret. Trees can be visualized.

Requires little data preparation. Other techniques often require data normalization, dummy variables need to be created and blank values to be removed. Some tree and algorithm combinations support missing values.

The cost of using the tree (i.e., predicting data) is logarithmic in the number of data points used to train the tree.

Able to handle both numerical and categorical data. Other techniques are usually specialized in analyzing datasets that have only one type of variable. See algorithms for more information.

Able to handle multi-output problems.

Uses a white box model. If a given situation is observable in a model, the explanation for the condition is easily explained by boolean logic. By contrast, in a black box model (e.g., in an artificial neural network), results may be more difficult to interpret.

Possible to validate a model using statistical tests. That makes it possible to account for the reliability of the model.

Performs well even if its assumptions are somewhat violated by the true model from which the data were generated.

Decision-tree learners can create over-complex trees that do not generalize the data well. This is called overfitting. Mechanisms such as pruning, setting the minimum number of samples required at a leaf node or setting the maximum depth of the tree are necessary to avoid this problem.

Decision trees can be unstable because small variations in the data might result in a completely different tree being generated. This problem is mitigated by using decision trees within an ensemble.

Predictions of decision trees are neither smooth nor continuous, but piecewise constant approximations as seen in the above figure. Therefore, they are not good at extrapolation.

The problem of learning an optimal decision tree is known to be NP-complete under several aspects of optimality and even for simple concepts. Consequently, practical decision-tree learning algorithms are based on heuristic algorithms such as the greedy algorithm where locally optimal decisions are made at each node. Such algorithms cannot guarantee to return the globally optimal decision tree. This can be mitigated by training multiple trees in an ensemble learner, where the features and samples are randomly sampled with replacement.

There are concepts that are hard to learn because decision trees do not express them easily, such as XOR, parity or multiplexer problems.

Decision tree learners create biased trees if some classes dominate. It is therefore recommended to balance the dataset prior to fitting with the decision tree.

### Classification

DecisionTreeClassifier is a class capable of performing multi-class classification on a dataset.

In case that there are multiple classes with the same and highest probability, the classifier will predict the class with the lowest index amongst those classes.

DecisionTreeClassifier is capable of both binary (where the labels are [-1, 1]) classification and multiclass (where the labels are [0,..., K-1]) classification.

We can also export the tree in Graphviz format using the export_graphviz exporter. If you use the conda package manager, the graphviz binaries and the python package can be installed with `conda install python-graphviz`.

Alternatively binaries for graphviz can be downloaded from the graphviz project homepage, and the Python wrapper installed from pypi with `pip install graphviz`.

### Regression

Decision trees can also be applied to regression problems, using the DecisionTreeRegressor class.

### Multi-output problems

A multi-output problem is a supervised learning problem with several outputs to predict, that is when Y is a 2d array of shape `(n_samples, n_outputs)`.

When there is no correlation between the outputs, a very simple way to solve this kind of problem is to build n independent models, i.e. one for each output, and then to use those models to independently predict each one of the n outputs. However, because it is likely that the output values related to the same input are themselves correlated, an often better way is to build a single model capable of predicting simultaneously all n outputs. First, it requires lower training time since only a single estimator is built. Second, the generalization accuracy of the resulting estimator may often be increased.

Use splitting criteria that compute the average reduction across all n outputs.

Output a list of n_output arrays of class probabilities upon `predict_proba`.

The use of multi-output trees for regression is demonstrated in sphx_glr_auto_examples_tree_plot_tree_regression.py. In this example, the input X is a single real value and the outputs Y are the sine and cosine of X.

The use of multi-output trees for classification is demonstrated in sphx_glr_auto_examples_miscellaneous_plot_multioutput_face_completion.py. In this example, the inputs X are the pixels of the upper half of faces and the outputs Y are the pixels of the lower half of those faces.

## Sources and reuse

The extended reference contains selected passages from the projects below. The excerpts have been reorganized, shortened and reformatted for CheatNotes. Their original authors retain copyright. Each adapted portion follows the license listed for its source. The starter examples and practice exercise are separate from those excerpts.

- scikit-learn/scikit-learn contributors — BSD

[Source list](SOURCES.txt) · [License notices and source materials](reference-sources.zip)
