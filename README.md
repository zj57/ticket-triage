<p align="center"><a href="https://zj57.github.io/ticket-triage/"><img src="assets/mark.svg" width="72" height="72" alt="分流"></a></p>

<h1 align="center">分流 · 智能工单台</h1>

<p align="center">批量分拣中文工单，查看分类依据，把人工纠正的结果教给模型。</p>
<p align="center">
  <strong><a href="https://zj57.github.io/ticket-triage/">在线体验 · 处理示例工单 ↗</a></strong>
  &nbsp; · &nbsp; <a href="src/model.js">分类器源码</a>
  &nbsp; · &nbsp; <a href="#本地运行">本地运行</a>
</p>

[![六条示例工单的分流结果。选中发票导出闪退的工单后，可以看到四类得分和判断依据。](docs/overview.png)](https://zj57.github.io/ticket-triage/)

## “开票后导出发票时闪退了”该交给谁？

这条工单既提到发票，也描述了闪退。点开示例中的最后一条，模型把「产品故障」排在首位，得分 **87.0%**。右边的「导出」「闪退」等特征说明了它为什么更倾向于这个分类。

| 人工复核阈值 | 这条工单的去向 | 整批待复核 |
| --- | --- | --- |
| 90% | 留给人工判断 | 2 / 6 |
| 85% | 分到产品故障 | 1 / 6 |

调低阈值只改变分流规则。想让模型学到新判断，选择「人工分类」，再点「加入训练并重新分类」。重复纠正同一句话时，以最近一次标签为准。

## 看看模型错在了哪里

![模型评估实拍。混淆矩阵列出了四类工单的分布，右侧列出四条错分样本和预测方向。](docs/evaluation.png)

展开「查看混淆矩阵与错分样本」。按行读取人工标签，沿列检查模型预测。默认 48 条虚构工单做四折交叉验证，44 条分类正确。这个样本量很小，无法据此推算真实客服场景的准确率。

## 可以动手试什么

- **批量分类。** 每行粘贴一条工单，每批最多 100 条，每条最多 300 字。支持账号权限、订单计费、产品故障和功能建议四类。
- **集中复核。** 筛出低分或缺少有效特征的工单，核对前两类的差异，随时撤销人工纠正。
- **带走结果。** CSV 包含整批工单和分类依据。JSON 只保存人工样本，最多 200 条。载入时会替换现有变更。两种文件都可能含有原文，分享前请检查。

[分类器](src/model.js) 用伯努利朴素贝叶斯统计单字、相邻双字和英文词是否出现。[复核界面](src/app.js) 展示各类别的相对得分，这些分数未经概率校准。

## 本地运行

所有计算都在浏览器里完成，无需 API 密钥或第三方依赖。用 Python 3 在本机启动静态服务器。

```sh
git clone https://github.com/zj57/ticket-triage.git
cd ticket-triage
python3 -m http.server 8000 --bind 127.0.0.1
```

打开 <http://127.0.0.1:8000/>。刷新前请导出需要保留的数据。用 Node.js 22 或更高版本在仓库根目录执行 `npm test`，可验证[中文特征、复核阈值、纠正训练、四折验证和 CSV 导出](test/model.test.mjs)。

<details>
<summary>算法来源与改动</summary>

文档频次、平滑与分类逻辑移植自 naive-bayes 的 `script.py`，版本 `9923c54d7f2607033754273ce0c5f1f4deb46cef`，适用 [Unlicense](licenses/upstream.txt)。本版采用中文特征和多分类，新增批量复核、纠正、交叉验证和导入导出，没有引入原项目的外部评论数据。

</details>

---

[在线体验 ↗](https://zj57.github.io/ticket-triage/)　·　[更多 AI 实验](https://zj57.github.io/#projects)　·　[ZJ57](https://github.com/zj57)
