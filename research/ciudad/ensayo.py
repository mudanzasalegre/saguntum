"""Run all public numerical checks against the production tree on disk.

No fetches, Apps, Python packages, scratch files or browser profile are needed.
Use --guardar only to collect machine-readable results in the ignored QA folder.
"""
import argparse
from pathlib import Path
import subprocess

HERE=Path(__file__).resolve().parent
def run():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--guardar',action='store_true')
    flags=['--guardar'] if cli.parse_args().guardar else []
    for script,opts in (('comprobar',[]),('comprobar',['--naves']),('contacto',[]),('equipos',[]),
                        ('cimientos',['--verify']),('mascaras',[]),
                        ('canal',[]),('canal-frente',[]),('delta',[]),('sendas',[]),
                        ('calles',['puerto','sagunto','almarda']),
                        ('celdas',[]),('acabado',[]),('copas',[]),('rebajes',[]),
                        ('cierres',[]),('flujo-cierres',[])):
        subprocess.run(['node',str(HERE/(script+'.mjs')),*opts,*flags],check=True,cwd=HERE.parents[1])

if __name__=='__main__':run()
