import cv2,numpy as np
exec(open('corta.py').read().split("import os;")[0].replace("S={","S0={").replace("N={","N0={"))
S={'t1':'f0d2dd37','t2':'b5ae5ba0','t3':'63d79e44','t4':'9b370ea5','t5':'bffd2aa4','t6':'ada7a767'}
N={'t1':['trinchera','puente'],'t2':['pueblo','fabrica2'],'t3':['cripta','muralla'],'t4':['islacasa','islacastillo'],'t5':['mina2','tren'],'t6':['barco','templo']}
src=open('corta.py').read().split("import os;")[1]
src=src.replace("/ (170 if k!='ruinas' else 230)","/2000").replace("p/tam.json","p/tam2.json"); exec("import os;"+src)
