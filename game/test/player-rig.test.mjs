import test from 'node:test'
import assert from 'node:assert/strict'
import { spideruniverseRigName as map } from '../src/player/rig.js'

const cases = [
  ['GLTF_created_0_rootJoint', 'root'],
  ['mixamorig:Hips_98', 'hip'],
  ['mixamorig_Hips_98', 'hip'],
  ['mixamorigHips_98', 'hip'],
  ['mixamorig:Spine_87', 'spine_01'],
  ['mixamorig:Spine1_86', 'spine_02'],
  ['mixamorig:Spine2_85', 'spine_03'],
  ['mixamorig:Neck_6', 'neck'],
  ['mixamorig:Head_5', 'head'],
  ['mixamorig:LeftShoulder_45', 'shoulder_l'],
  ['mixamorig:LeftArm_44', 'upperarm_l'],
  ['mixamorig:LeftForeArm_43', 'lowerarm_l'],
  ['mixamorig:LeftHand_42', 'hand_l'],
  ['mixamorig:RightShoulder_84', 'shoulder_r'],
  ['mixamorig:RightArm_83', 'upperarm_r'],
  ['mixamorig:RightForeArm_82', 'lowerarm_r'],
  ['mixamorig:RightHand_81', 'hand_r'],
  ['mixamorig:LeftUpLeg_92', 'upperleg_l'],
  ['mixamorig:LeftLeg_91', 'lowerleg_l'],
  ['mixamorig:LeftFoot_90', 'foot_l'],
  ['mixamorig:LeftToeBase_89', 'ball_l'],
  ['mixamorig:RightUpLeg_97', 'upperleg_r'],
  ['mixamorig:RightLeg_96', 'lowerleg_r'],
  ['mixamorig:RightFoot_95', 'foot_r'],
  ['mixamorig:RightToeBase_94', 'ball_r'],
  ['mixamorig:LeftHandThumb1_10', 'thumb_01_l'],
  ['mixamorig:LeftHandIndex2_13', 'index_02_l'],
  ['mixamorig:LeftHandMiddle3_16', 'middle_03_l'],
  ['mixamorig:LeftHandRing1_22', 'ring_01_l'],
  ['mixamorig:LeftHandPinky3_24', 'pinky_03_l'],
  ['mixamorig:RightHandThumb2_48', 'thumb_02_r'],
  ['mixamorig:RightHandIndex1_53', 'index_01_r'],
  ['mixamorig:RightHandMiddle2_56', 'middle_02_r'],
  ['mixamorig:RightHandRing3_59', 'ring_03_r'],
  ['mixamorig:RightHandPinky1_65', 'pinky_01_r']
]

test('maps the Miles Morales Mixamo skeleton to Spideruniverse names', () => {
  for (const [source, expected] of cases) {
    assert.equal(map(source), expected, source)
  }
})

test('preserves unrelated helper/control bones', () => {
  assert.equal(map('Ctrl_Thumb1_Left_29'), 'Ctrl_Thumb1_Left_29')
  assert.equal(map('GLTF_SceneRootNode'), 'GLTF_SceneRootNode')
})
