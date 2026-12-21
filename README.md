# 起重机 3D 在线选型

基于 Vue 3、Vite 和 Three.js 的浏览器端选型原型。界面参考 `img/参考界面.jpg`。模型由参数化几何体构建，不需要外部 3D 资源或后端服务。

## 运行

需要 Node.js 20.19+（20.x）或 22.12+，以及支持 WebGL 2 的现代浏览器。

```bash
npm ci
npm run dev
npm test        # 目录、配置与三维机构测试
npm run build   # 构建到 dist/
npm run preview # 预览构建产物
```

开发地址默认是 `http://localhost:5173`。

## Android 客户端

Android 版使用 Capacitor 将页面和模型打包进 APK，无需联网或启动开发服务器。最低 Android 7.0（API 24），并需要支持 WebGL 2 的 Android System WebView。JSON、PNG 和 GIF 通过 Android 系统「另存为」保存；取消不会写文件。不含 Windows 的 MAC 安装限制。

打包需要 Node.js 22.12+、JDK 21、Android SDK Platform 36 和 Build Tools 35.0.0。配置好 `JAVA_HOME` 和 `ANDROID_HOME` 后，在 Windows 的 PowerShell 中执行：

```powershell
npm ci
npm run test:android
npm run android:sync
Set-Location android
.\gradlew.bat assembleDebug
```

调试 APK 输出到 `android/app/build/outputs/apk/debug/app-debug.apk`。用 Android Studio 时，在同步后也可以打开 `android/` 目录构建。调试 APK 由 Android 调试密钥自动签名，仅用于侧载测试；上架或长期分发需要单独配置正式签名。首次构建需要下载 SDK 和 Gradle 依赖。

## 使用

- 「产品系列」与「选型配置」浮在三维预览两侧，各自右上角的箭头可收起面板；收起后，场景边缘仍保留重新展开的图标。窄屏一次打开一个面板，手机上从底部展开。长目录在列表中独立滚动。
- 在「产品系列」依次选择 **产品类别 → 结构系列 → 具体型号**，或直接按型号、名称、别名搜索。例如「桥式起重机 → 单梁桥式起重机 → LD / HD / LX」，也可用 `RMG` 找到 `GJM`。
- 额定起重量以 **t** 输入，跨度类参数与起升高度以 **m** 输入。三个核心参数均可选常用值或手输，最多保留 1 位小数。「跨度」提供 7.5、10.5、13.5、16.5、19.5、22.5、25.5 m 七档；手输仍支持预览范围内的其他数值。固定式葫芦不显示轨道长度；岸桥显示外伸距、门座机显示最大工作幅度。
- 部分型号支持固定式／运行式、箱梁／桁架、悬臂配置和吊具选配。更改选配会更新三维构型及可演示的动作。
- 使用预设色（包括工业红 `#D55143`）、取色器或 `#RRGGBB` 色码修改涂装。品牌默认文字为「中国制造 Made In China」，可修改（最多 24 个字符），也可上传不超过 4 MB 的 PNG、JPG、WebP Logo。图片只在本地处理。
- 在「演示机构」选择整机循环或单个动作。桥式大车沿固定高架轨道运行，轨道门机沿固定地面轨道运行；小车和吊具随其上级结构运动。门座机可回转、变幅，岸桥的臂架俯仰单独演示，造船门机可分别演示上下小车与吊钩。支持拖动、缩放、平移、四个标准视角和结构标注。动作演示、导出和全屏工具位于三维场景内的上缘；视角、缩放、自动旋转和结构标注位于场景正下方。普通页面与全屏使用同一块三维预览；模型会为打开的面板留出空间。进入或退出全屏不清空配置、不改变面板开关状态；可点击「退出全屏」或按 `Esc` 返回。
- KBK 单轨、单梁、双梁以 [车间参考照片](img/444.png) 和[自立式支撑钢架](https://www.demagcranes.com/en/demag-fss-kbk)为安装示例，展示深灰钢架、红色悬挂轨道、蓝色环链葫芦、随行电缆和手柄。单轨只移动葫芦小车；单梁／双梁展示同一对轨道上的三个工位，演示时仅前方桥架与小车、吊钩运动，其余两个工位停放。
- 钢丝绳和环链葫芦使用不同构型与吊具；支持固定式、悬挂运行式与双轨运行式。桥、门式的葫芦参考构型在额定起重量超过 **25 t** 时改为双梁卷扬起重小车，目录型号不变；原生卷扬小车不受此阈值影响。独立葫芦目录的预览上限为 **25 t**，不是制造商额定规格。
- 「导出配置」保存当前型号的参数、构型、涂装和品牌为 JSON；「导出图片」将当前模型角度、动作姿态和配置排版为一张 **3656 × 2108** 的 PNG，模型和文字均以导出分辨率绘制。
- 选择「演示机构」后，点旁边的「导出 GIF」即可下载当前动作的完整循环，不必先点播放。GIF 为 **1280 × 800**，使用当前观察角度、涂装、文字和 Logo，仅包含三维动画，不含配置面板；生成进度显示在按钮上。高清导出可能需要更长时间，尤其是整机循环。
- PNG 和 GIF 导出需要 WebGL 2，输出仅供展示，不是工程图纸。不同型号的配置在当前页面会话内分别保留，刷新不会永久保存；暂不支持导入。

## 型号来源与范围

`img/型号表.xlsx` 为主要来源，原表未修改。保留原表 88 条（含替换的两条），并补充 KBK 单轨／单梁／双梁、MQ 单臂架／四连杆、STS 单小车／双小车、造船上下小车共 8 条，合计 96 项。原表的 WHL、WH164 在目录中以公开的 [STAHL SH](https://www.stahlcranes.com/fileadmin/user_upload/Dokumente/Drucke/Broschueren/br_sz_sh_en_2107_web.pdf) 和 [Demag DVR](https://www.demagcranes.com/en-us/products/hoist-units/dvr-rope-hoist) 替换。桥式和葫芦的 `YH` 分属不同类别，均保留。

**参数范围、尺寸、轨迹和模型均为选型示意，并非厂商规格、生产图纸或承载能力校核。** 型号资料有限的条目在界面标有「参考构型」。正式选型需接入厂商数据，校验参数组合及工况，并审核模型。

## 项目结构

| 路径 | 职责 |
| --- | --- |
| `src/App.vue` | 工作台布局，协调目录、配置、预览和导出 |
| `src/catalog/` | 产品目录、型号别名、分类搜索与卡片示意图 |
| `src/configuration/` | 参数校验、每型号独立配置、选配、涂装与 Logo |
| `src/preview/` | 三维场景生命周期、相机、结构标注、全屏与录帧 |
| `src/export/` | JSON、PNG 排版、GIF 编码与文件下载 |
| `src/three/models/` | 每个目录型号一个 3D 定义文件，按产品类别归档 |
| `src/three/builders/`、`src/three/parts/` | 共用构型装配和零件，例如桥架、轨道、小车、吊具 |
| `src/three/crane.js`、`src/three/motion.js`、`src/three/framing.js` | 模型装配入口、动作时序与相机取景范围 |
| `src/style.css`、`src/styles/` | 样式入口与基础主题，各功能样式放在对应目录 |
| `test/catalog/`、`test/three/`、`test/export/` | 目录、配置、型号注册、机构与导出测试 |

新增型号时，在 `src/catalog/products.js` 登记目录条目，在 `src/three/models/` 对应分类下新增型号文件，并在 `src/three/models/index.js` 注册。目录 ID 必须唯一，即使显示代码相同（例如 `bridge-yh` 和 `hoist-yh`）。型号文件只定义采用的构型、选配与型号差异；共用的结构和零件放在 `src/three/builders/` 和 `src/three/parts/`。
