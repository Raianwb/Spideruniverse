// Assemble the scene pack: the sky and mural paintings plus the player's
// compressed player mesh and color map, in a single binary resource. Each
// other person (out/scans/people/<id>.glb) gets a pack of their own, read
// only when that person is chosen.
import {writeFile,mkdir,readdir,rm} from 'node:fs/promises'
import {NodeIO,Logger} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'
import {dedup,meshopt,prune,resample} from '@gltf-transform/functions'
import {MeshoptEncoder,MeshoptDecoder} from 'meshoptimizer'
import sharp from 'sharp'

await Promise.all([MeshoptEncoder.ready,MeshoptDecoder.ready])
const io=new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({'meshopt.encoder':MeshoptEncoder,'meshopt.decoder':MeshoptDecoder})

function spideruniverseRigName(name){
  if(name==='GLTF_created_0_rootJoint')return 'root'
  const raw=name.replace(/^mixamorig:/,'').replace(/_\d+$/,'')
  const fixed={
    Hips:'hip',Spine:'spine_01',Spine1:'spine_02',Spine2:'spine_03',Neck:'neck',Head:'head',
    LeftShoulder:'shoulder_l',LeftArm:'upperarm_l',LeftForeArm:'lowerarm_l',LeftHand:'hand_l',
    RightShoulder:'shoulder_r',RightArm:'upperarm_r',RightForeArm:'lowerarm_r',RightHand:'hand_r',
    LeftUpLeg:'upperleg_l',LeftLeg:'lowerleg_l',LeftFoot:'foot_l',LeftToeBase:'ball_l',
    RightUpLeg:'upperleg_r',RightLeg:'lowerleg_r',RightFoot:'foot_r',RightToeBase:'ball_r'
  }
  if(fixed[raw])return fixed[raw]
  const finger=raw.match(/^(Left|Right)Hand(Thumb|Index|Middle|Ring|Pinky)([123])$/)
  return finger?`${finger[2].toLowerCase()}_0${finger[3]}_${finger[1]==='Left'?'l':'r'}`:name
}

async function encode(doc){
  doc.setLogger(new Logger(Logger.Verbosity.ERROR))
  await doc.transform(prune(),dedup(),resample(),
    meshopt({encoder:MeshoptEncoder,level:'high',quantizePosition:16,quantizeNormal:12,quantizeTexcoord:15}))
  return Buffer.from(await io.writeBinary(doc))
}

// The scene index contains the glTF description. Only the embedded buffer
// follows the paintings, without a model container or any external URIs.
function split(bytes){
  const end=20+bytes.readUInt32LE(12)
  const descriptor=JSON.parse(bytes.subarray(20,end))
  if(bytes.toString('ascii',end+4,end+7)!=='BIN'||
    bytes.readUInt32LE(end)+end+8!==bytes.length||
    [...descriptor.buffers,...descriptor.images].some(x=>x.uri))throw Error('Invalid scene block')
  return {descriptor,bytes:bytes.subarray(end+8)}
}

async function pack(){
  // Only the hands and denim sample the scan's color. Tailoring supplies
  // its own normals. Keep the full-resolution model untouched.
  const doc=await io.read('out/scans/SpideruniversePlayer.glb').catch(()=>{
    throw Error('Missing out/scans/SpideruniversePlayer.glb. See game/models/README.md.')
  })
  const materials=doc.getRoot().listMaterials()
  for(const material of materials)material.setNormalTexture(null)
  // The uploaded Miles Morales GLB has three materials and one embedded
  // 1024×1024 base-colour PNG. Keep its original pixels; do not upscale or
  // introduce another lossy encode because upscaling cannot add detail beyond the supplied texture.
  if(!materials.some(material=>material.getBaseColorTexture())||
    doc.getRoot().listSkins().length!==1)throw Error('Expected one textured Mixamo player rig')
  const {descriptor,bytes}=split(await encode(doc))
  const skinned=descriptor.nodes.some(n=>Number.isInteger(n.mesh)&&Number.isInteger(n.skin))
  const skin=descriptor.skins?.[0]
  const jointNames=new Set((skin?.joints??[]).map(index=>spideruniverseRigName(descriptor.nodes[index]?.name??'')))
  const required=[
    'root','hip','spine_01','spine_02','spine_03','neck','head',
    'shoulder_l','upperarm_l','lowerarm_l','hand_l','shoulder_r','upperarm_r','lowerarm_r','hand_r',
    'upperleg_l','lowerleg_l','foot_l','ball_l','upperleg_r','lowerleg_r','foot_r','ball_r',
    ...['thumb','index','middle','ring','pinky'].flatMap(name=>
      ['l','r'].flatMap(side=>[1,2,3].map(n=>`${name}_0${n}_${side}`)))
  ]
  const missing=required.filter(name=>!jointNames.has(name))
  if(!descriptor.meshes.length||!skinned||descriptor.images.length!==1||
    !descriptor.extensionsRequired.includes('EXT_meshopt_compression')||missing.length)
    throw Error('Unexpected Spideruniverse player rig'+(missing.length?'; missing joints: '+missing.join(', '):''))
  const paintings=[],images=[]
  async function add(name,path){
    if(paintings.some(([key])=>key===name))throw Error('Duplicate painting '+name)
    const image=await sharp(path).webp({quality:96,alphaQuality:100,smartSubsample:true}).toBuffer()
    paintings.push([name,image.length])
    images.push(image)
    console.log(name,Math.round(image.length/1024)+' KiB')
  }
  await add('sundown','art/sundown.webp')
  await add('east','art/east.webp')
  await add('flight','art/flight.webp')
  const index=Buffer.from(JSON.stringify({paintings,descriptor}))
  const header=Buffer.alloc(4)
  header.writeUInt32LE(index.length)
  const pack=Buffer.concat([header,index,...images,bytes])
  await mkdir('out',{recursive:true})
  await writeFile('out/pack.bin',pack)
  console.log('Scene',Math.round(pack.length/1024)+' KiB')
}

// A person: their mesh, skin weights and small color map on the player's
// skeleton. No paintings and no walk: those stay in the scene pack.
async function people(){
  const names=(await readdir('out/scans/people').catch(()=>[])).filter(f=>/^[a-z]+\.glb$/.test(f)).sort()
  await rm('out/people',{recursive:true,force:true})
  await mkdir('out/people',{recursive:true})
  for(const file of names){
    const doc=await io.read('out/scans/people/'+file)
    for(const animation of doc.getRoot().listAnimations())animation.dispose()
    const {descriptor,bytes}=split(await encode(doc))
    if(descriptor.meshes.length!==1||descriptor.skins?.length!==1||descriptor.images.length!==1||
      descriptor.animations?.length||
      !descriptor.extensionsRequired.includes('EXT_meshopt_compression'))throw Error('Unexpected person '+file)
    const index=Buffer.from(JSON.stringify({paintings:[],descriptor}))
    const header=Buffer.alloc(4)
    header.writeUInt32LE(index.length)
    const pack=Buffer.concat([header,index,bytes])
    await writeFile('out/people/'+file.replace('.glb','.bin'),pack)
    console.log(file.replace('.glb',''),Math.round(pack.length/1024)+' KiB')
  }
}

await pack()
await people()
