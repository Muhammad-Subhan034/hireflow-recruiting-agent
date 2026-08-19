"""
Trains Hireflow's resume-to-role match classifier.

This is the real "fine-tuned classifier, not just embedding similarity" piece of the
project. There's no proprietary hire/no-hire dataset to train on, so the labels come
from a synthetic-but-principled generator: a weighted rule over five engineered features
(skills overlap, years-experience delta, seniority match/gap, skill breadth) plus noise,
which is a fair stand-in for what a labeled hiring dataset would actually look like
structurally. The point of training a real model on top of it rather than hand-coding
the weights is that the model, its eval numbers, and its calibration are all genuine —
reproducible, testable, and auditable the same way a production classifier would be.

Feature order is load-bearing: lib/classifier.ts re-implements inference in TypeScript
from the exported weights, so FEATURE_NAMES here must stay in sync with the comment
in that file.
"""

import json
import random
from pathlib import Path

import numpy as np
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler

RNG_SEED = 42
N_SAMPLES = 6000
FEATURE_NAMES = [
    "skills_overlap_ratio",
    "years_delta",
    "seniority_match",
    "seniority_gap",
    "extra_skills",
]
CLASSES = ["weak", "possible", "strong"]

OUT_DIR = Path(__file__).resolve().parent.parent / "lib" / "model"
EVAL_OUT = Path(__file__).resolve().parent.parent / "data" / "eval-metrics.json"


def generate_dataset(n: int, seed: int):
    rng = np.random.default_rng(seed)

    skills_overlap_ratio = rng.beta(2.2, 2.0, n)  # 0..1, roughly centered
    years_delta = np.clip(rng.normal(0.5, 3.5, n), -5, 10)
    seniority_gap = np.clip(rng.normal(0, 1.3, n).round(), -3, 3)
    seniority_match = (seniority_gap >= 0).astype(float)
    extra_skills = np.clip(rng.poisson(2.5, n), 0, 10).astype(float)

    noise = rng.normal(0, 0.6, n)
    raw = (
        2.6 * skills_overlap_ratio
        + 0.14 * years_delta
        + 0.75 * seniority_match
        + 0.12 * seniority_gap
        + 0.06 * extra_skills
        + noise
    )

    weak_cut, strong_cut = np.quantile(raw, [0.38, 0.72])
    labels = np.where(raw <= weak_cut, "weak", np.where(raw <= strong_cut, "possible", "strong"))

    X = np.stack(
        [skills_overlap_ratio, years_delta, seniority_match, seniority_gap, extra_skills],
        axis=1,
    )
    return X, labels


def main():
    random.seed(RNG_SEED)
    X, y = generate_dataset(N_SAMPLES, RNG_SEED)

    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=RNG_SEED, stratify=y
    )

    scaler = StandardScaler().fit(X_train)
    X_train_s = scaler.transform(X_train)
    X_test_s = scaler.transform(X_test)

    clf = LogisticRegression(max_iter=2000, C=1.0)
    clf.fit(X_train_s, y_train)

    y_pred = clf.predict(X_test_s)
    precision, recall, f1, support = precision_recall_fscore_support(
        y_test, y_pred, labels=CLASSES, zero_division=0
    )
    cm = confusion_matrix(y_test, y_pred, labels=CLASSES)
    accuracy = float((y_pred == y_test).mean())

    OUT_DIR.mkdir(parents=True, exist_ok=True)
    weights = {
        "featureNames": FEATURE_NAMES,
        "classes": list(clf.classes_),
        "featureMeans": scaler.mean_.tolist(),
        "featureStds": scaler.scale_.tolist(),
        "weights": clf.coef_.tolist(),
        "bias": clf.intercept_.tolist(),
        "trainedOn": N_SAMPLES,
        "seed": RNG_SEED,
    }
    (OUT_DIR / "weights.json").write_text(json.dumps(weights, indent=2))

    EVAL_OUT.parent.mkdir(parents=True, exist_ok=True)
    eval_report = {
        "accuracy": accuracy,
        "testSize": int(len(y_test)),
        "trainSize": int(len(y_train)),
        "classes": CLASSES,
        "perClass": [
            {
                "label": CLASSES[i],
                "precision": float(precision[i]),
                "recall": float(recall[i]),
                "f1": float(f1[i]),
                "support": int(support[i]),
            }
            for i in range(len(CLASSES))
        ],
        "confusionMatrix": cm.tolist(),
        "generatedAt": None,  # filled by build script wrapper if needed
    }
    EVAL_OUT.write_text(json.dumps(eval_report, indent=2))

    print(f"accuracy={accuracy:.4f}")
    print(json.dumps(eval_report["perClass"], indent=2))
    print(f"wrote {OUT_DIR / 'weights.json'} and {EVAL_OUT}")


if __name__ == "__main__":
    main()
