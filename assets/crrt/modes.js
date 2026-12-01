window.CRRT_MODES = Object.freeze({
  SCUF: { name: '缓慢连续超滤', replacement: false, dialysate: false, summary: '重点观察水分经滤膜进入废液支路。置换液和透析液支路均停用。' },
  CVVH: { name: '连续性静脉－静脉血液滤过', replacement: true, dialysate: false, summary: '水分跨膜时携带部分溶质。置换液补入血路，废液从膜外侧流出。' },
  CVVHD: { name: '连续性静脉－静脉血液透析', replacement: false, dialysate: true, summary: '透析液沿膜外侧流动，小分子溶质沿浓度梯度扩散。' },
  CVVHDF: { name: '连续性静脉－静脉血液透析滤过', replacement: true, dialysate: true, summary: '同时启用置换液和透析液支路，结合对流与扩散。' }
});
