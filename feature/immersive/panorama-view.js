const DEG = Math.PI / 180

function normalizeYaw(value) {
  const yaw = ((Number(value) || 0) + 180) % 360
  return (yaw < 0 ? yaw + 360 : yaw) - 180
}

function direction(yawDeg, pitchDeg) {
  const yaw = (Number(yawDeg) || 0) * DEG
  const pitch = (Number(pitchDeg) || 0) * DEG
  return {
    x: Math.cos(pitch) * Math.sin(yaw),
    y: Math.sin(pitch),
    z: -Math.cos(pitch) * Math.cos(yaw)
  }
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function projectHotspot(hotspot, view, viewport) {
  const yaw = (Number(view.yaw) || 0) * DEG
  const pitch = (Number(view.pitch) || 0) * DEG
  const fov = clamp(Number(view.fov) || 72, 35, 100) * DEG
  const width = Math.max(1, Number(viewport.width) || 1)
  const height = Math.max(1, Number(viewport.height) || 1)
  const aspect = width / height
  const focal = (height / 2) / Math.tan(fov / 2)
  const point = direction(hotspot.yaw, hotspot.pitch)

  const cy = Math.cos(yaw)
  const sy = Math.sin(yaw)
  const cp = Math.cos(pitch)
  const sp = Math.sin(pitch)

  const right = { x: cy, y: 0, z: sy }
  const up = { x: -sy * sp, y: cp, z: cy * sp }
  const forward = { x: cp * sy, y: sp, z: -cp * cy }

  const cx = point.x * right.x + point.y * right.y + point.z * right.z
  const cyv = point.x * up.x + point.y * up.y + point.z * up.z
  const depth = point.x * forward.x + point.y * forward.y + point.z * forward.z
  if (depth <= 0.12) {
    return { x: -9999, y: -9999, visible: false, depth }
  }
  const x = width / 2 + focal * cx / depth
  const y = height / 2 - focal * cyv / depth
  const margin = 46
  const visible = x >= -margin && x <= width + margin && y >= -margin && y <= height + margin
  return {
    x: Math.round(x * 10) / 10,
    y: Math.round(y * 10) / 10,
    visible,
    depth: Math.round(depth * 1000) / 1000
  }
}

function projectHotspots(hotspots, view, viewport) {
  return (hotspots || []).map(item => {
    const projected = projectHotspot(item, view, viewport)
    return Object.assign({}, item, { x: projected.x, y: projected.y, visible: projected.visible })
  })
}

function headingDegrees(yaw) {
  return Math.round(((Number(yaw) || 0) % 360 + 360) % 360) % 360
}

module.exports = {
  DEG,
  normalizeYaw,
  direction,
  clamp,
  projectHotspot,
  projectHotspots,
  headingDegrees
}