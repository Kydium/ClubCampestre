src=open('corta.py').read()
pre,post=src.split("import os;")
exec(pre)
S={'rv1':'306d101e','rv2':'7a121160','casa2':'8ff3dc32','gran':'e5a9dba5'}
N={'rv1':['ra1','ra2','ra3','ra4','ra5','ra6','ra7','ra8'],'rv2':['rb1','rb2','rb3','rb4','rb5','rb6','rb7','rb8'],'casa2':['refugio','refugio_in'],'gran':['fortaleza','refineria']}
exec("import os;"+post.replace("/ (170 if k!='ruinas' else 230)","/ (520 if k[:2]=='rv' else 3000)").replace("p/tam.json","p/tam3.json"))
