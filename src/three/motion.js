const tau = Math.PI * 2
const segmentSeconds = 3.4
const singleCycleSeconds = action => action === 'boom' ? 8 : 5.3

export function mechanismCycleSeconds(action, available) {
  if (action !== 'all') return available.includes(action) ? singleCycleSeconds(action) : 0
  return segmentSeconds * available.filter(id => id !== 'boom').length
}

export function mechanismProgress(time, action, available) {
  const clock = Math.max(0, time)
  if (action !== 'all') {
    const p = (1 - Math.cos(tau * clock / singleCycleSeconds(action))) / 2
    return available.includes(action) ? { [action]: p } : {}
  }
  // 联动演示按顺序逐个播放动作；岸桥停放臂架不参与装卸循环。
  const sequence = available.filter(id => id !== 'boom')
  if (!sequence.length) return {}
  const active = sequence[Math.floor(clock / segmentSeconds) % sequence.length]
  const phase = (clock % segmentSeconds) / segmentSeconds
  return { [active]: (1 - Math.cos(tau * phase)) / 2 }
}
