import sys
from PIL import Image
d,cw,cols,out=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),sys.argv[4]
n=sys.argv[5].split(',') if len(sys.argv)>5 else "top store radio fuse library bench pipboy trailer speed door end".split()
i=[Image.open(f"{d}/{k}.jpg") for k in n]; i=[x.resize((cw,x.height*cw//x.width),Image.LANCZOS) for x in i]; h=i[0].height
s=Image.new("RGB",(cw*cols,h*(-(-len(i)//cols))))
for j,x in enumerate(i): s.paste(x,((j%cols)*cw,(j//cols)*h))
s.save(out,quality=88)
