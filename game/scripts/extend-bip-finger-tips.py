import json, struct
from pathlib import Path
import numpy as np

FINGER_LENGTHS=[0.0471292,0.0280078,0.0357121,0.0326770,0.0212043]
FINGERS=['thumb','index','middle','ring','pinky']

def read_glb(path):
    raw=path.read_bytes()
    magic, version, total=struct.unpack_from('<4sII',raw,0)
    if magic != b'glTF' or version != 2 or total != len(raw): raise ValueError('invalid GLB')
    jl,jt=struct.unpack_from('<II',raw,12)
    if jt != 0x4E4F534A: raise ValueError('bad JSON chunk')
    doc=json.loads(raw[20:20+jl].decode().rstrip(' \\t\\r\\n\\0'))
    cursor=20+jl
    bl,bt=struct.unpack_from('<II',raw,cursor)
    if bt != 0x004E4942: raise ValueError('bad BIN chunk')
    binary=bytearray(raw[cursor+8:cursor+8+bl])
    cursor+=8+bl
    if cursor != len(raw): raise ValueError('extra chunks')
    return doc,binary

def write_glb(path,doc,binary):
    doc['buffers'][0]['byteLength']=len(binary)
    while len(binary)%4: binary.append(0)
    js=json.dumps(doc,separators=(',',':'),ensure_ascii=False).encode()
    js+=b' '*((4-len(js)%4)%4)
    chunks=struct.pack('<II',len(js),0x4E4F534A)+js+struct.pack('<II',len(binary),0x004E4942)+bytes(binary)
    path.write_bytes(b'glTF'+struct.pack('<II',2,12+len(chunks))+chunks)

def trs(node):
    if 'matrix' in node: return np.array(node['matrix'],dtype=np.float64).reshape((4,4),order='F')
    t=np.array(node.get('translation',[0,0,0]),dtype=np.float64)
    x,y,z,w=node.get('rotation',[0,0,0,1])
    R=np.array([
      [1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w),0],
      [2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w),0],
      [2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y),0],
      [0,0,0,1]
    ],dtype=np.float64)
    s=np.array(node.get('scale',[1,1,1]),dtype=np.float64)
    S=np.diag([s[0],s[1],s[2],1])
    T=np.eye(4);T[:3,3]=t
    return T@R@S

def add_tips(path, character):
    if character not in ('spider-gwen','spider-man-2099'): return 0
    doc,binary=read_glb(path)
    nodes=doc['nodes']; skin=doc['skins'][0]
    joint_set=set(skin['joints'])
    parent={}
    for i,node in enumerate(nodes):
        for child in node.get('children',[]):
            if child in parent: raise ValueError(f'node {child} has multiple parents')
            parent[child]=i
    added=[]
    for side in ('L','R'):
        for digit,finger in enumerate(FINGERS):
            name=f'Bip001 {side} Finger{digit}1_end'
            existing=next((i for i,node in enumerate(nodes) if node.get('name')==name),None)
            if existing is not None:
                node_index=existing
            else:
                if character!='spider-man-2099': raise ValueError(f'missing endpoint {name}')
                parent_name=f'Bip001 {side} Finger{digit}1'
                parent_index=next((i for i,node in enumerate(nodes) if node.get('name')==parent_name),None)
                if parent_index is None: raise ValueError(f'missing parent finger bone {parent_name}')
                node_index=len(nodes)
                nodes.append({'name':name,'translation':[0,FINGER_LENGTHS[digit],0]})
                nodes[parent_index].setdefault('children',[]).append(node_index)
                parent[node_index]=parent_index
            if node_index not in joint_set:
                added.append(node_index);joint_set.add(node_index)
    if not added: return 0

    accessor=doc['accessors'][skin['inverseBindMatrices']]
    view=doc['bufferViews'][accessor['bufferView']]
    offset=view.get('byteOffset',0)+accessor.get('byteOffset',0)
    stride=view.get('byteStride',64)
    old_count=accessor['count']
    old_matrices=[]
    for k in range(old_count):
        chunk=bytes(binary[offset+k*stride:offset+k*stride+64])
        if len(chunk)!=64: raise ValueError('truncated inverse bind matrix accessor')
        old_matrices.append(chunk)

    joint_positions={node_index:i for i,node_index in enumerate(skin['joints']) if node_index in joint_set}
    ibm_by_node={}
    for node_index,k in joint_positions.items():
        ibm_by_node[node_index]=np.frombuffer(old_matrices[k],dtype='<f4').reshape((4,4),order='F').astype(np.float64)

    new_matrices=[]
    for index in added:
        p=parent.get(index)
        if p is None or p not in ibm_by_node:
            raise ValueError(f'finger tip parent is not a skin joint: {nodes[index].get("name")}')
        inv=np.linalg.inv(trs(nodes[index]))@ibm_by_node[p]
        new_matrices.append(np.asarray(inv,dtype='<f4').tobytes(order='F'))

    while len(binary)%4: binary.append(0)
    new_offset=len(binary)
    matrix_blob=b''.join(old_matrices+new_matrices)
    binary.extend(matrix_blob)
    views=doc['bufferViews']; new_view=len(views)
    views.append({'buffer':0,'byteOffset':new_offset,'byteLength':len(matrix_blob)})
    accessors=doc['accessors']; new_accessor=len(accessors)
    accessors.append({'bufferView':new_view,'componentType':5126,'count':old_count+len(added),'type':'MAT4'})
    skin['inverseBindMatrices']=new_accessor
    skin['joints'].extend(added)
    doc['animations']=[]
    write_glb(path,doc,binary)
    return len(added)

if __name__ == '__main__':
    import sys
    if len(sys.argv) != 3: raise SystemExit('usage: extend-bip-finger-tips.py <model.glb> <character-id>')
    model_path=Path(sys.argv[1])
    character_id=sys.argv[2]
    print(f'{character_id}: added {add_tips(model_path,character_id)} distal finger joints')
