import sys,glob
from PIL import Image
def foglio(nomi,out,h=1000,taglio=1560):
    ims=[Image.open(n).convert('RGB') for n in nomi]; ims=[i.crop((0,0,i.width,min(i.height,taglio))) for i in ims]
    k=h/taglio; ims=[i.resize((int(i.width*k),int(i.height*k))) for i in ims]; W=sum(i.width for i in ims)+10*(len(ims)-1); f=Image.new('RGB',(W,h),(120,120,120)); x=0
    for i in ims: f.paste(i,(x,0)); x+=i.width+10
    f.save(out)
if __name__=='__main__':
    out=sys.argv[1]; foglio(sys.argv[2:],out)
