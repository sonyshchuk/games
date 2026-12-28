import bpy,sys,numpy as np
a=sys.argv[sys.argv.index('--')+1:]; ims=[]
for f in a[1:]: i=bpy.data.images.load(f); w,h=i.size; ims.append(np.array(i.pixels[:],np.float32).reshape(h,w,4))
W=max(i.shape[1] for i in ims); ims=[np.pad(i,((0,0),(0,W-i.shape[1]),(0,0)),constant_values=1) for i in ims][::-1]; A=np.concatenate(ims,0); o=bpy.data.images.new('x',W,A.shape[0]); o.pixels.foreach_set(A.ravel()); o.filepath_raw=a[0]; o.file_format='PNG'; o.save()
