// Material lab: the rocket in all seven styles, for look development.
import { STYLES, getIcon } from '../../packages/core/src'
import { buildIcon, createMats } from './icon3d'
import { createStage } from './stage3d'

const stage = createStage(document.getElementById('gl') as HTMLCanvasElement)
const mats = createMats()
const q = new URLSearchParams(location.search)
const name = q.get('icon') ?? 'rocket'
const icon = getIcon(name)!
const solo = q.get('solo')
const list = solo ? STYLES.filter((s) => s === solo) : STYLES
list.forEach((st, i) => {
  const { group } = buildIcon(icon, st, mats)
  group.position.x = (i - (list.length - 1) / 2) * 30
  group.rotation.y = Number(q.get('ry') ?? -0.45)
  group.rotation.x = 0.12
  stage.scene.add(group)
})
stage.camera.position.set(0, 4, solo ? 62 : 240)
stage.camera.lookAt(0, 0, 0)

declare global {
  interface Window {
    __seek: (t: number) => void
    __ready: boolean
    __duration: number
  }
}
window.__seek = (t) => stage.render(t)
window.__duration = 1
stage.render(0)
window.__ready = true
