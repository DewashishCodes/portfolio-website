import * as T from 'three'
import { block } from './block'
import { V } from './math'
import { BOARD_Z } from './theme'

/** The wall that catches shadows, and the board in both shapes: a strip for wide screens, a panel for tall ones. */
export function buildWall(root, { plastic, put }) {
  const wall = new T.Mesh(new T.PlaneGeometry(240, 140), new T.ShadowMaterial({ color: '#3a342a', opacity: 0.26 }))
  wall.position.z = -0.4
  wall.receiveShadow = true
  root.add(wall)
  const ivory = plastic('#f1f0f1', 0.5),
    rowBoard = new T.Group(),
    panelBoard = new T.Group()
  root.add(rowBoard, panelBoard)
  put(rowBoard, block(26.6, 2.7, 0.8, 0.42, 0.16), ivory)
  put(panelBoard, block(9.7, 12.8, 0.8, 0.9, 0.16), ivory)
  for (const [b, x, y] of [
    [rowBoard, 12.75, 0],
    [rowBoard, -12.75, 0],
    [panelBoard, 0, 5.9],
    [panelBoard, 0, -5.9],
  ]) {
    const s = new T.Group()
    s.position.set(x, y, BOARD_Z)
    s.rotation.z = 0.5
    b.add(s)
    put(s, block(0.36, 0.36, 0.06, 0.18, 0.02), plastic('#c8ccd0', 0.3, 0.8))
    put(s, new T.BoxGeometry(0.26, 0.05, 0.05), plastic('#55504a'), 0, 0, 0.02)
  }
  {
    const cord = new T.CatmullRomCurve3([V(-13.2, 0, 0), V(-14.3, 0, 0), V(-17, -0.9, 0), V(-23, -0.2, 0), V(-60, -1, 0)])
    put(rowBoard, new T.TubeGeometry(cord, 90, 0.24, 14), ivory)
    put(rowBoard, new T.CylinderGeometry(0.34, 0.42, 0.9, 24), ivory, -13.6).rotation.z = Math.PI / 2
  }
  return { wall, rowBoard, panelBoard }
}
