// Validate only data required to render a skinned person.
// Textures and meshopt compression are optional in glTF 2.0.
export function validatePersonDescriptor(descriptor) {
  const meshes = Array.isArray(descriptor?.meshes) ? descriptor.meshes : []
  const skins = Array.isArray(descriptor?.skins) ? descriptor.skins : []
  const nodes = Array.isArray(descriptor?.nodes) ? descriptor.nodes : []

  const hasValidSkinnedMesh = nodes.some(node => {
    if (!Number.isInteger(node?.mesh) || !Number.isInteger(node?.skin)) return false
    if (node.mesh < 0 || node.mesh >= meshes.length) return false
    if (node.skin < 0 || node.skin >= skins.length) return false

    const primitives = meshes[node.mesh]?.primitives
    return Array.isArray(primitives) && primitives.length > 0 &&
      primitives.every(primitive =>
        Number.isInteger(primitive?.attributes?.JOINTS_0) &&
        Number.isInteger(primitive?.attributes?.WEIGHTS_0)
      )
  })

  const skin = skins[0]
  const validJoints = Array.isArray(skin?.joints) && skin.joints.length > 0 &&
    skin.joints.every(index => Number.isInteger(index) && index >= 0 && index < nodes.length)

  const errors = []
  if (meshes.length === 0) errors.push('missing meshes')
  if (skins.length !== 1) errors.push('expected exactly one skin')
  if (!hasValidSkinnedMesh) errors.push('missing valid mesh/skin binding or JOINTS_0/WEIGHTS_0')
  if (!validJoints) errors.push('invalid skin joints')
  if ((descriptor?.animations ?? []).length !== 0) errors.push('person pack must not contain animations')

  return { valid: errors.length === 0, errors }
}
