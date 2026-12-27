# 美食菜谱

https://aequorlimus.top/food/

按 1–4 人随机配一桌套餐，展示整桌搭配、成品照片、按人数换算的备料和 4–5 步简明做法。

## 套餐规则

- 1 人餐：1 道一人食主食 + 1 道素菜
- 2 人餐：米饭 + 1 道主菜 + 1 道素菜
- 3 人餐：米饭 + 1 道主菜 + 1 道素菜 + 1 道汤羹
- 4 人餐：米饭 + 1 道荤菜 + 1 道水产 + 1 道素菜 + 1 道汤羹 + 1 道甜品

主食、热菜和汤羹的食材用量会按所选人数自动换算。

## 数据来源

- 菜谱与成品图来自开源项目 [HowToCook 程序员做饭指南](https://github.com/Anduin2017/HowToCook)，采用 Unlicense 公有领域许可。
- `build_foods.py` 中的文案按原菜谱整理为更短的中文步骤，并保留每道菜到原始菜谱的链接。
- 图片下载后压缩为最长边 1100px 的本地 JPEG，页面不依赖第三方图片请求。

## 文件

- `index.html`：页面骨架
- `assets/food.css`、`assets/food.js`：版式、随机切换和动效
- `data/foods.json`：可读数据
- `data/foods.js`：页面直接加载的数据副本，避免首屏请求闪烁
- `images/`：本地压缩成品图
- `build_foods.py`：从 HowToCook 校验并生成本地知识库，包含每道菜的基础份量

## 更新

```bash
python3 food/build_foods.py
```

图片缺失时会自动从 HowToCook 下载；需要重新下载全部原图时：

```bash
python3 food/build_foods.py --refresh-images
```

本地预览：

```bash
python3 -m http.server 8000
```

打开 `http://127.0.0.1:8000/food/`。
