import * as T from 'three'
import { spideruniverseRigName } from './rig.js'

export const V = (x, y, z) => new T.Vector3(x, y, z)
export const Y = V(0, 1, 0), X = V(1, 0, 0), Z = V(0, 0, 1)
export const {sin, cos, PI, abs, max, min, pow, sqrt} = Math
export const TAU = 2 * PI
export const mix = (a, b, u) => a + (b - a)*u
export const sat = x => max(0, min(1, x))
export function smooth(a, b, x) {
  const u = sat((x - a)/(b - a))
  return u*u*(3 - 2*u)
}
export const signed = (a, power) => Math.sign(a)*pow(abs(a), power)
export const point = a => a.isVector3 ? a : V(...a)
export function rng(seed) {
  return () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0)/4294967296)
}

// Paint groups, shared by the tailoring tools and the stage lighting.
export const CLOTH = 0, INK = 1, METAL = 2, RIB = 3, COIL = 4, STROKE = 5
export const FACE = 6, HAND = 7, DENIM = 8, JACKET = 9, HOOD = 10, PRINT = 11, LEATHER = 12
export const ribbon = (a,b,t) => [a,1-sat(t),b,sat(t)]


// Combina atributos e índices sem depender das restrições de
// compatibilidade interna de BufferGeometryUtils.mergeGeometries().
export function mergeSpideruniverseParts(geometries) {
  if (!geometries.length) {
    throw new Error('Nenhuma geometria foi fornecida para combinação.')
  }

  const names = Object.keys(geometries[0].attributes).sort()
  const indexed = geometries.map(g => Boolean(g.index))

  if (indexed.some(Boolean) && !indexed.every(Boolean)) {
    throw new Error('As partes do modelo misturam geometrias indexadas e não indexadas.')
  }

  const merged = new T.BufferGeometry()
  const vertexCounts = geometries.map(g => g.attributes.position.count)
  const totalVertices = vertexCounts.reduce((a,b) => a+b, 0)

  for (const name of names) {
    const first = geometries[0].attributes[name]
    const itemSize = first.itemSize
    const normalized = first.normalized
    const ArrayType = first.array.constructor

    for (const [i, geometry] of geometries.entries()) {
      const attr = geometry.attributes[name]
      if (!attr || attr.itemSize !== itemSize ||
          attr.normalized !== normalized) {
        throw new Error(
          `Atributo ${name} incompatível na parte ${i + 1} do modelo.`
        )
      }
    }

    const output = new ArrayType(totalVertices * itemSize)
    let offset = 0

    for (const geometry of geometries) {
      const attr = geometry.attributes[name]
      const count = attr.count

      for (let i = 0; i < count; i++) {
        for (let c = 0; c < itemSize; c++) {
          const value = attr.isInterleavedBufferAttribute
            ? attr.data.array[i * attr.data.stride + attr.offset + c]
            : attr.array[i * itemSize + c]
          output[offset++] = value
        }
      }
    }

    const attribute = new T.BufferAttribute(output, itemSize, normalized)
    if (first.gpuType !== undefined) attribute.gpuType = first.gpuType
    merged.setAttribute(name, attribute)
  }

  if (indexed.every(Boolean)) {
    const totalIndices = geometries.reduce(
      (sum, g) => sum + g.index.count, 0
    )
    const indices = new Uint32Array(totalIndices)
    let offset = 0
    let vertexOffset = 0

    for (let i = 0; i < geometries.length; i++) {
      const index = geometries[i].index
      for (let j = 0; j < index.count; j++) {
        indices[offset++] = index.getX(j) + vertexOffset
      }
      vertexOffset += vertexCounts[i]
    }

    merged.setIndex(new T.BufferAttribute(indices, 1))
  }

  merged.computeBoundingBox()
  merged.computeBoundingSphere()
  return merged
}

// The imported Miles Morales file uses a Mixamo skeleton and six skinned mesh parts.
// Combine the parts before the procedural tailoring pass and map the Mixamo joints
// to the stable names used by Spideruniverse's movement, rope and outfit systems.
function prepareSpideruniverseScan(asset) {
  asset.scene.updateMatrixWorld(true)
  const meshes = []
  asset.scene.traverse(object => {
    if (object.isSkinnedMesh) meshes.push(object)
  })
  if (!meshes.length) throw new Error('O modelo Spideruniverse precisa conter malhas com esqueleto (SkinnedMesh).')

  // The large body mesh carries the embedded 1024×1024 base-colour texture.
  const source = meshes.find(mesh => mesh.material?.map) ??
    [...meshes].sort((a,b) => b.geometry.getAttribute('position').count - a.geometry.getAttribute('position').count)[0]
  const bones = source.skeleton.bones
  const rawBoneNames = bones.map(bone => bone.name)
  for (const [i, bone] of bones.entries()) {
    bone.name = spideruniverseRigName(rawBoneNames[i])
  }

  const required = [
    'root','hip','spine_01','spine_02','spine_03','neck','head',
    'shoulder_l','upperarm_l','lowerarm_l','hand_l',
    'shoulder_r','upperarm_r','lowerarm_r','hand_r',
    'upperleg_l','lowerleg_l','foot_l','ball_l',
    'upperleg_r','lowerleg_r','foot_r','ball_r',
    ...['thumb','index','middle','ring','pinky'].flatMap(name =>
      ['l','r'].flatMap(side => [1,2,3].map(n => `${name}_0${n}_${side}`)))
  ]
  const names = new Set(bones.map(bone => bone.name))
  const missing = required.filter(name => !names.has(name))
  if (missing.length) {
    const sample = rawBoneNames.slice(0, 40).join(' | ')
    throw new Error(
      'Rig Mixamo incompatível; juntas ausentes: ' + missing.join(', ') +
      '; nomes originais encontrados: ' + sample
    )
  }

  const sceneInverse = asset.scene.matrixWorld.clone().invert()
  const geometries = meshes.map(mesh => {
    const geometry = mesh.geometry.clone()
    const relative = sceneInverse.clone().multiply(mesh.matrixWorld)
    geometry.applyMatrix4(relative)
    return geometry
  })
  const geometry = mergeSpideruniverseParts(geometries)
  for (const item of geometries) item.dispose()
  if (!geometry) throw new Error('Não foi possível combinar as seis partes do modelo 3D.')

  const merged = new T.SkinnedMesh(geometry, source.material)
  merged.name = 'SpideruniversePlayerMesh'
  merged.bind(source.skeleton, source.bindMatrix)
  for (const mesh of meshes) mesh.removeFromParent()
  asset.scene.add(merged)
  asset.scene.updateMatrixWorld(true)
  return merged
}

// Recover the artist's metric cutting table from either the archived or the packed rig.
// All the patterns below use millimetres in bind space. Only this boundary knows about
// Draco-style position normalisation, mesh scale and the rig's native bone order.
export function cuttingTable(asset) {
  const source = prepareSpideruniverseScan(asset)
  const {bones, boneInverses} = source.skeleton
  const index = Object.fromEntries(bones.map((b,i) => [b.name, i]))
  const packed = boneInverses[index.root].clone().invert()
  const s = V().setFromMatrixScale(packed).x
  const offset = V().setFromMatrixPosition(packed)
  const position = new T.Matrix4().makeScale(s,s,s).setPosition(offset)
  const inverses = boneInverses.map(m => m.clone().multiply(position))
  const bind = inverses.map(m => m.clone().invert())
  const joint = name => V().setFromMatrixPosition(bind[index[name]]).multiplyScalar(1000)
  const table = position.clone().invert()
  function vertex(i) {
    const attrs = source.geometry.attributes
    return V().fromBufferAttribute(attrs.position,i).applyMatrix4(source.bindMatrix).applyMatrix4(table).multiplyScalar(1000)
  }

  const pos = [], norm = [], idx = [], ir = [], wt = [], pigment = [], uv = [], brush = []
  const hasNormal = []
  const seams = []
  // The part of the figure each vertex belongs to, for recolouring (wardrobe.js).
  const parts = []
  let part = 0
  const wear = which => { part = which }
  function put(p, bindTo, colour, group = CLOTH, st = [0,0], extra = [0,0], normal = null) {
    p = point(p)
    const id = pos.length/3
    pos.push(.001*p.x,.001*p.y,.001*p.z)
    if(typeof bindTo === 'string' || typeof bindTo === 'number') {
      ir.push(index[bindTo] ?? bindTo,0,0,0)
      wt.push(1,0,0,0)
    } else {
      for(let k=0; k<8; k+=2) {
        ir.push(index[bindTo[k]] ?? bindTo[k] ?? 0)
        wt.push(bindTo[k+1] ?? 0)
      }
    }
    pigment.push((colour>>16)/255, (colour>>8 & 255)/255, (colour & 255)/255, group)
    parts.push(part)
    uv.push(...st)
    brush.push(extra[0], extra[1], extra[2]??0, extra[3]??0)
    if(normal) hasNormal.push([id,normal])
    return id
  }
  const tri = (a,b,c) => idx.push(a,b,c)

  // Rows run bottom to top. A cylindrical panel starts at the centre front,
  // rounds the left side and passes the centre back at u = 1/2.
  function panel(cols, rows, sample, {reverse = false, closed = false} = {}) {
    let last = []
    for(let j=0; j<=rows; j++) {
      const row = []
      for(let i=0; i<=cols; i++) {
        row[i] = sample(i/cols,j/rows,i,j)
        if(!i || !j) continue
        const a = last[i-1], b = last[i], c = row[i], d = row[i-1]
        if(reverse) idx.push(a,d,b, b,d,c)
        else idx.push(a,b,d, b,c,d)
      }
      if(closed) seams.push(row[0],row[cols])
      last = row
    }
  }

  function ellipsoid(center,radii,weights,col,group = CLOTH,{n=18,m=12,shape,q,extra}={}) {
    center = point(center)
    radii = point(radii)
    panel(n,m,(u,v,i,j) => {
      const a = u*TAU, b = PI*(v-.5)
      const p = V(cos(b)*sin(a),sin(b),cos(b)*cos(a)).multiply(radii)
      if(q) p.applyQuaternion(q)
      if(shape) shape(p,a,b,i,j)
      p.add(center)
      return put(p,weights,col,group,[u,v],typeof extra === 'function'?extra(p,a,b):extra)
    },{closed:true})
  }

  // Parallel-transported strips keep cords, piping and flyaway hairs from
  // flipping where the path crosses the zenith. The colour may change along
  // the cord: `col(p, v, j)`, with v from 0 at its start to 1 at its end.
  function cord(points,width,weights,col,group = CLOTH,{n=6,axis,flat=1,extra}={}) {
    const path = points.map(point)
    let right = axis ? axis.clone() : null
    let front, w
    panel(n,path.length-1,(u,v,i,j) => {
      if(!i) {
        const t = path[min(path.length-1,j+1)].clone().sub(path[max(0,j-1)]).normalize()
        if(!right) right = abs(t.x) < .7 ? X.clone() : Y.clone()
        front = right.clone().cross(t).normalize()
        right = t.clone().cross(front).normalize()
        w = Array.isArray(width) ? width[j] : width
      }
      const p = path[j].clone().addScaledVector(right,w*sin(TAU*u)).addScaledVector(front,w*flat*cos(TAU*u))
      const skin = typeof weights==='function' ? weights(p,v,j) : weights
      const tint = typeof col==='function' ? col(p,v,j) : col
      return put(p,skin,tint,group,[u,v],typeof extra==='function'?extra(p,v,j):extra)
    },{closed:true})
  }

  // Everything cut so far as one geometry, its normals joined across each
  // closed seam, with the part each vertex belongs to.
  function sew() {
    const geometry = new T.BufferGeometry()
    const floats = (key,data,size) => geometry.setAttribute(key,new T.Float32BufferAttribute(data,size))
    floats('position',pos,3)
    floats('pigment',pigment,4)
    floats('brush',brush,4)
    floats('uv',uv,2)
    floats('skinWeight',wt,4)
    geometry.setAttribute('skinIndex',new T.Uint16BufferAttribute(ir,4))
    geometry.setIndex(idx)
    geometry.computeVertexNormals()
    const normal = geometry.getAttribute('normal')
    const a = V(), b = V()
    for(let i=0; i<seams.length; i+=2) {
      const l = seams[i], r = seams[i+1]
      a.fromBufferAttribute(normal,l).add(b.fromBufferAttribute(normal,r)).normalize()
      normal.setXYZ(l,a.x,a.y,a.z)
      normal.setXYZ(r,a.x,a.y,a.z)
    }
    for(const [id,p] of hasNormal) normal.setXYZ(id,p.x,p.y,p.z)
    return {geometry, parts:Uint8Array.from(parts)}
  }

  // The figure, in place of the scan: what was sewn here, or elsewhere
  // from the same model (player/cut.js).
  function finish(material, {geometry, parts} = sew()) {
    const skin = new T.SkinnedMesh(geometry,material)
    skin.name = 'Rook'
    skin.userData.parts = parts
    skin.frustumCulled = false
    skin.bind(new T.Skeleton(bones,inverses),new T.Matrix4())
    source.removeFromParent()
    asset.scene.add(skin)
    return skin
  }

  // Every point cut so far, in millimetres: what later pieces must clear.
  const cut = () => Array.from({length:pos.length/3},(_,i) => V(pos[3*i],pos[3*i+1],pos[3*i+2]).multiplyScalar(1000))

  return {source,bones,index,bind,joint,vertex,put,tri,panel,ellipsoid,cord,wear,sew,finish,cut}
}
