---
title: 高等数学笔记：不定积分第一类换元法（凑微分法）
date: 2026-12-26 23:08:00
top_img: transparent
cover: /img/posts/14-7595aaad.webp
description: 系统梳理高等数学不定积分第一类换元法（凑微分法）的核心思想、12 个高频凑微分公式、5 大经典例题与易错点总结。
copyright_info: 此文章版权归Ethereal所有，如有转载，请注明来自原作者
mathjax: true
tags:
  - 数学
  - 高等数学
  - 不定积分
categories:
  - 数学
---

## 一、核心思想：什么是第一类换元法？

第一类换元法，俗称**凑微分法**，本质上是**复合函数求导（链式法则）的逆运算**。

设 $f(u)$ 具有原函数 $F(u)$，即 $\int f(u)\,du = F(u) + C$，且 $u = \varphi(x)$ 可微，则有：

$$\int f[\varphi(x)]\varphi'(x)\,dx = \int f[\varphi(x)]\,d\varphi(x) = \int f(u)\,du = F(u) + C = F[\varphi(x)] + C$$

用一句大白话总结就是：

> **看到“谁的导数”在外面，就把谁凑进 $d(\cdot)$ 里；凑完把它当成一个整体 $u$ 套基本积分公式；算完别忘把 $u$ 换回 $x$。**

---

## 二、必背高频凑微分公式表

做题快不快，全看对下面这 12 个常用凑微分形式的敏感度：

| 常见式子 | 凑微分结果 | 典型联想 |
| :--- | :--- | :--- |
| $a\,dx$ | $d(ax+b)$ | 任何一次线性复合 |
| $x\,dx$ | $\frac{1}{2}\,d(x^2)$ | 见到 $x^2$ 与 $x$ 同框 |
| $x^n\,dx$ | $\frac{1}{n+1}\,d(x^{n+1})$ | 高次幂配低一次幂 |
| $\frac{1}{x}\,dx$ | $d(\ln\|x\|)$ | 见到 $\ln x$ 与 $\frac{1}{x}$ 同框 |
| $\frac{1}{\sqrt{x}}\,dx$ | $2\,d(\sqrt{x})$ | 见到 $\sqrt{x}$ 在分母 |
| $\frac{1}{x^2}\,dx$ | $-d\left(\frac{1}{x}\right)$ | 见到 $\frac{1}{x}$ 在指数或三角里 |
| $e^x\,dx$ | $d(e^x)$ | 见到 $e^x$ 配 $e^{2x}$ 或 $1+e^x$ |
| $\cos x\,dx$ | $d(\sin x)$ | 三角函数凑 $\sin x$ |
| $\sin x\,dx$ | $-d(\cos x)$ | 三角函数凑 $\cos x$（注意负号！） |
| $\sec^2 x\,dx$ | $d(\tan x)$ | 见到 $\tan x$ 配 $\sec^2 x$ |
| $\frac{1}{1+x^2}\,dx$ | $d(\arctan x)$ | 见到 $\arctan x$ 与 $\frac{1}{1+x^2}$ |
| $\frac{1}{\sqrt{1-x^2}}\,dx$ | $d(\arcsin x)$ | 见到 $\arcsin x$ 与 $\frac{1}{\sqrt{1-x^2}}$ |

---

## 三、五大经典题型与例题精讲

### 题型 1：一次线性凑微分

**例 1**：求 $\int \cos(2x + 1)\,dx$。

**思路**：把 $2x + 1$ 看成整体，利用 $dx = \frac{1}{2}\,d(2x+1)$。

**解**：

$$\int \cos(2x + 1)\,dx = \frac{1}{2}\int \cos(2x + 1)\,d(2x + 1) = \frac{1}{2}\sin(2x + 1) + C$$

---

### 题型 2：幂函数与根式凑微分

**例 2**：求 $\int x\sqrt{1 + x^2}\,dx$。

**思路**：根号里面是 $1 + x^2$，它的导数是 $2x$，外面刚好有一个 $x$，直接凑 $d(1 + x^2)$！

**解**：

$$\int x\sqrt{1 + x^2}\,dx = \frac{1}{2}\int (1 + x^2)^{\frac{1}{2}}\,d(1 + x^2) = \frac{1}{2} \cdot \frac{2}{3}(1 + x^2)^{\frac{3}{2}} + C = \frac{1}{3}(1 + x^2)^{\frac{3}{2}} + C$$

---

### 题型 3：对数型凑微分（“分子是分母的导数”）

有一个极高频的二级结论：

$$\int \frac{\varphi'(x)}{\varphi(x)}\,dx = \ln|\varphi(x)| + C$$

**例 3**：求 $\int \tan x\,dx$。

**解**：

$$\int \tan x\,dx = \int \frac{\sin x}{\cos x}\,dx = -\int \frac{1}{\cos x}\,d(\cos x) = -\ln|\cos x| + C$$

**例 4**：求 $\int \frac{1}{x \ln x}\,dx$。

**思路**：看到 $\frac{1}{x}$ 和 $\ln x$ 同框，立刻反应 $\frac{1}{x}\,dx = d(\ln x)$。

**解**：

$$\int \frac{1}{x \ln x}\,dx = \int \frac{1}{\ln x}\,d(\ln x) = \ln|\ln x| + C$$

---

### 题型 4：指数型凑微分

**例 5**：求 $\int \frac{e^x}{1 + e^{2x}}\,dx$。

**思路**：$e^{2x} = (e^x)^2$，分子刚好有 $e^x\,dx = d(e^x)$，套用 $\int \frac{1}{1+u^2}\,du = \arctan u + C$。

**解**：

$$\int \frac{e^x}{1 + e^{2x}}\,dx = \int \frac{1}{1 + (e^x)^2}\,d(e^x) = \arctan(e^x) + C$$

---

### 题型 5：三角函数奇次幂——“拆一个凑微分”

**例 6**：求 $\int \sin^3 x\,dx$。

**思路**：看到 $\sin x$ 的**奇数次幂**，拆出一个 $\sin x$ 用来凑 $-d(\cos x)$，剩下的偶数次幂用 $\sin^2 x = 1 - \cos^2 x$ 全部化成 $\cos x$。

**解**：

$$\int \sin^3 x\,dx = \int \sin^2 x \cdot \sin x\,dx = -\int (1 - \cos^2 x)\,d(\cos x) = -\cos x + \frac{1}{3}\cos^3 x + C$$

---

## 四、新手最容易踩的 3 个坑

1. **漏掉常数系数或负号**
   - 比如 $dx = \frac{1}{a}\,d(ax+b)$、$\sin x\,dx = -d(\cos x)$，每次凑完微分建议心里默求一次导验算回去。
2. **算完忘记把 $u$ 换回 $x$**
   - 如果习惯显式写出“令 $u = \varphi(x)$”，最后一步一定要把 $u$ 代回原变量 $x$。
3. **忘记加任意常数 $+C$**
   - 不定积分求的是一族原函数，考试里漏写 $+C$ 往往直接扣分。

---

## 五、课后小练习

试着用今天的凑微分法自己算一算下面 3 题：

1. $\int e^{3x-2}\,dx$
2. $\int \frac{\arctan x}{1 + x^2}\,dx$
3. $\int \frac{x}{1 + x^4}\,dx$

<details>
<summary>点击查看参考答案</summary>

1. $\frac{1}{3}e^{3x-2} + C$
2. $\frac{1}{2}(\arctan x)^2 + C$
3. $\frac{1}{2}\arctan(x^2) + C$（提示：$x^4 = (x^2)^2$，$x\,dx = \frac{1}{2}\,d(x^2)$）

</details>
