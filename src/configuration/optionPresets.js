const option = (key, label, values, initial = values[0][0]) => ({
  key,
  label,
  values: values.map(([id, name]) => ({ id, name })),
  initial,
});

export const MOUNTING = option("mount", "安装方式", [
  ["running", "运行式"],
  ["fixed", "固定式"],
]);
export const BEAM = option("beam", "主梁形式", [
  ["box", "箱梁"],
  ["truss", "桁架"],
]);
export const TRUSS_BEAM = { ...BEAM, initial: "truss" };
export const OVERHANG = option("overhang", "悬臂配置", [
  ["none", "无悬臂"],
  ["one", "单悬臂"],
  ["both", "双悬臂"],
]);
export const ONE_SIDE_OVERHANG = { ...OVERHANG, initial: "one" };
export const LEGS = option("legs", "支腿构型", [
  ["standard", "标准支腿"],
  ["u", "U 型支腿"],
]);
export const TOOL = option("tool", "吊具配置", [
  ["hook", "吊钩"],
  ["grab", "抓斗"],
]);
