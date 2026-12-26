"""Light maps and documented interior camera for the assembled visit."""
from pathlib import Path
import json
import numpy as np
from geometry import emit,sha,y_up


class Interior:
    def __init__(self,report,snapshot,folder):
        self.data=None
        if not folder:
            return
        self.folder=folder=Path(folder)
        self.visit=report['nativeVisit']
        self.state=report['interior']
        self.camera=self.state['camera']
        assert snapshot.sha==report['sha256']
        assert np.allclose(self.camera['originEPSG25830'],snapshot.origin,rtol=0,atol=.000001)
        assert np.allclose(self.camera['eyeEPSG25830'],snapshot.origin+self.camera['eye'],rtol=0,atol=.00001)
        self.check=json.loads((folder/'check.json').read_text('utf8'))
        assert self.check['source']==snapshot.sha
        self.data=dict(np.load(folder/'light-uv.npz',allow_pickle=False))
        assert str(self.data['sha'])==snapshot.sha
        self.seen=set()

    def uv(self,ob):
        if not self.data or ob['group']!='interior' or ob['mode']!='inside':
            return None
        assert ob['name'] in self.check['names']
        self.seen.add(ob['name'])
        return self.data[str(int(Path(ob['file']).stem))]

    def publish(self,entry,public):
        if not self.data:
            return
        assert self.seen==set(self.check['names'])
        prefix=self.visit
        entry['lighting']={'aoMap':prefix+'-contactos','lightMap':prefix+'-luz'}
        inventory=json.loads((self.folder/'lightmap.json').read_text('utf8'))
        def ship(stem):
            data=(self.folder/(stem+'.webp')).read_bytes()
            assert sha(data)==inventory[stem]['sha256']
            return emit(public,stem,'webp',data)
        for stem in entry['lighting'].values():
            entry['textures'][stem]={**ship(stem),'compact':ship(stem+'-movil')}
        eye=y_up(np.asarray(self.camera['eye']))
        aim=y_up(np.asarray(self.camera['target']))
        entry['interior']=dict(stop=self.state['stop'],eye=eye.tolist(),target=aim.tolist(),
                                fov=self.camera['verticalFovDeg'],near=self.camera['nearM'],
                                floor=self.camera['floorLocalM'],meshes=len(self.seen))
