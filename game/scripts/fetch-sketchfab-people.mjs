import {access,mkdtemp,mkdir,readdir,rm,writeFile} from 'node:fs/promises'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {execFileSync} from 'node:child_process'
import {NodeIO} from '@gltf-transform/core'
import {ALL_EXTENSIONS} from '@gltf-transform/extensions'

const models = [
  {id:'spider-gwen',uid:'e4eed2c10e7d4a3ab511b50a870f5fec',author:'GekWyd'},
  {id:'spider-man-2099',uid:'ea60ca0885574fa8a6d85046dd884a60',author:'CVRxEarth'},
  {id:'spider-punk',uid:'31b9e56833d34121a9a0012985c6bc09',author:'CVRxEarth'},
  {id:'spider-noir',uid:'cac447ee44e9464e971c297f69334bcc',author:'sentientshoebox'}
]

const destination = 'models/people'
await mkdir(destination,{recursive:true})
const missing = []
for (const model of models) {
  try { await access(join(destination,model.id+'.glb')) }
  catch { missing.push(model) }
}
if (!missing.length) {
  console.log('Os quatro GLBs adicionais já estão versionados; nenhum token Sketchfab é necessário.')
  process.exit(0)
}
const token = process.env.SKETCHFAB_ACCESS_TOKEN?.trim()
if (!token) {
  console.warn('SKETCHFAB_ACCESS_TOKEN não configurado. Modelos já versionados serão usados; personagens ainda sem GLB (por enquanto, Spider-Punk) continuarão ocultos no seletor.')
  process.exit(0)
}

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
const temporary = await mkdtemp(join(tmpdir(),'spideruniverse-models-'))

async function walk(folder) {
  const found = []
  for (const entry of await readdir(folder,{withFileTypes:true})) {
    const path = join(folder,entry.name)
    if (entry.isDirectory()) found.push(...await walk(path))
    else found.push(path)
  }
  return found
}

try {
  for (const model of missing) {
    console.log('Obtendo modelo Sketchfab:',model.id,'— autor:',model.author)
    const response = await fetch('https://api.sketchfab.com/v3/models/'+model.uid+'/download',{
      headers:{Authorization:'Bearer '+token}
    })
    if (!response.ok) throw new Error('Sketchfab respondeu HTTP '+response.status+' para '+model.id)
    const downloads = await response.json()
    const archiveUrl = downloads.glb?.url || downloads.gltf?.url
    if (!archiveUrl) throw new Error('A API não forneceu arquivo GLB/GLTF para '+model.id)

    const archiveResponse = await fetch(archiveUrl)
    if (!archiveResponse.ok) throw new Error('Falha ao baixar '+model.id+': HTTP '+archiveResponse.status)
    const archive = join(temporary,model.id+'.zip')
    await writeFile(archive,Buffer.from(await archiveResponse.arrayBuffer()))
    const extracted = join(temporary,model.id)
    await mkdir(extracted,{recursive:true})
    execFileSync('unzip',['-q',archive,'-d',extracted])

    const candidates = await walk(extracted)
    const source = candidates.find(path=>path.toLowerCase().endsWith('.glb')) ||
      candidates.find(path=>path.toLowerCase().endsWith('.gltf'))
    if (!source) throw new Error('O arquivo de '+model.id+' não contém GLB ou glTF')
    const document = await io.read(source)
    const root = document.getRoot()
    const skins = root.listSkins()
    const skinned = root.listNodes().some(node=>{
      const mesh = node.getMesh()
      return !!node.getSkin() && !!mesh && mesh.listPrimitives().length>0 &&
        mesh.listPrimitives().every(primitive=>
          !!primitive.getAttribute('JOINTS_0') && !!primitive.getAttribute('WEIGHTS_0'))
    })
    if (skins.length !== 1 || !skinned) {
      throw new Error(model.id+' não contém exatamente um skin e uma malha com JOINTS_0/WEIGHTS_0; não foi empacotado como personagem jogável.')
    }
    const bytes = Buffer.from(await io.writeBinary(document))
    if (bytes.toString('ascii',0,4)!=='glTF') throw new Error('A conversão para GLB falhou: '+model.id)
    await writeFile(join(destination,model.id+'.glb'),bytes)
    console.log('Modelo preparado:',model.id,Math.round(bytes.length/1024)+' KiB')
  }
} finally {
  await rm(temporary,{recursive:true,force:true})
}
