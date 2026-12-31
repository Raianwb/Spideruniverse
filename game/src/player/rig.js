const FIXED = {
  hips: 'hip',
  hip: 'hip',
  lefttoes: 'ball_l',
  righttoes: 'ball_r',
  bip001: 'root',
  bip001pelvis: 'hip',
  bip001spine: 'spine_01',
  bip001spine1: 'spine_02',
  bip001spine2: 'spine_03',
  bip001neck: 'neck',
  bip001head: 'head',
  bip001lclavicle: 'shoulder_l',
  bip001lupperarm: 'upperarm_l',
  bip001lforearm: 'lowerarm_l',
  bip001lhand: 'hand_l',
  bip001lthigh: 'upperleg_l',
  bip001lcalf: 'lowerleg_l',
  bip001lfoot: 'foot_l',
  bip001ltoe0: 'ball_l',
  bip001rclavicle: 'shoulder_r',
  bip001rupperarm: 'upperarm_r',
  bip001rforearm: 'lowerarm_r',
  bip001rhand: 'hand_r',
  bip001rthigh: 'upperleg_r',
  bip001rcalf: 'lowerleg_r',
  bip001rfoot: 'foot_r',
  bip001rtoe0: 'ball_r',
  charspidermannoirmeshprefab: 'root',
  spine: 'spine_01',
  spine1: 'spine_02',
  spine2: 'spine_03',
  neck: 'neck',
  head: 'head',
  headtopend: 'head_end',
  lefttoeend: 'foot_end_l',
  righttoeend: 'foot_end_r',
  leftshoulder: 'shoulder_l',
  leftarm: 'upperarm_l',
  leftforearm: 'lowerarm_l',
  lefthand: 'hand_l',
  rightshoulder: 'shoulder_r',
  rightarm: 'upperarm_r',
  rightforearm: 'lowerarm_r',
  righthand: 'hand_r',
  leftupleg: 'upperleg_l',
  leftleg: 'lowerleg_l',
  leftfoot: 'foot_l',
  lefttoebase: 'ball_l',
  rightupleg: 'upperleg_r',
  rightleg: 'lowerleg_r',
  rightfoot: 'foot_r',
  righttoebase: 'ball_r'
}

export function spideruniverseRigName(value) {
  const original = String(value ?? '').trim()

  if (original === 'GLTF_created_0_rootJoint') return 'root'
  if (original.toLowerCase() === 'root') return 'root'

  let raw = original
    .replace(/^.*[|/]/, '')
    .replace(/^.*mixamorig[:_.\s-]?/i, '')
    .replace(/(?:[_ .-]\d+)$/, '')

  // Spider-Woman ATSV export uses f_index.01.L / thumb.01.L and toe.L naming.
  const spiderVerseFinger = raw.match(/^(?:f_)?(thumb|index|middle|ring|pinky)\.0?([123])\.([LR])$/i)
  if (spiderVerseFinger) {
    const side = spiderVerseFinger[3].toLowerCase() === 'l' ? 'l' : 'r'
    return `${spiderVerseFinger[1].toLowerCase()}_0${spiderVerseFinger[2]}_${side}`
  }
  const toe = raw.match(/^toe\.([LR])$/i)
  if (toe) return `ball_${toe[1].toLowerCase()}`

  const key = raw.replace(/[^a-z0-9]/gi, '').toLowerCase()

  // Marvel Future Fight Bip001 skeletons use five numbered finger chains:
  // Finger0..Finger4 are the first phalanges, Finger01..Finger41 the second,
  // and Finger01_end..Finger41_end the distal joints.
  const bipFingerEnd = key.match(/^bip001([lr])finger([0-4])1end$/)
  if (bipFingerEnd) {
    const digit = ['thumb','index','middle','ring','pinky'][Number(bipFingerEnd[2])]
    return `${digit}_03_${bipFingerEnd[1]}`
  }
  const bipFinger = key.match(/^bip001([lr])finger([0-4])([1]?)$/)
  if (bipFinger) {
    const digit = ['thumb','index','middle','ring','pinky'][Number(bipFinger[2])]
    return `${digit}_0${bipFinger[3] ? '2' : '1'}_${bipFinger[1]}`
  }

  if (FIXED[key]) return FIXED[key]

  const finger = key.match(
    /^(left|right)hand(thumb|index|middle|ring|pinky)([1234])$/
  )

  if (finger) {
    const side = finger[1] === 'left' ? 'l' : 'r'
    return finger[3] === '4'
      ? `${finger[2]}_end_${side}`
      : `${finger[2]}_0${finger[3]}_${side}`
  }

  // Some exporters append a numeric node ID without a separator.
  const withoutId = key.replace(/\d+$/, '')
  if (FIXED[withoutId]) return FIXED[withoutId]

  return original
}
