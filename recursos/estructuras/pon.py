import sys,subprocess;sys.path.insert(0,'/tmp')
from ed import E
subprocess.run(['python3','mete.py'],check=True)
e=E('/home/claude/clubcampestre/worms/index.html');g=open('gwmd.js').read()
a=e.t.index('/* ================= GENERADOR POR TROZOS');b=e.t.index('/* ================= HITOS =================');e.t=e.t[:a]+g+e.t[b:];e.save()
# relieve_motor.js: motor de planos con parallax, a la espera de las láminas
