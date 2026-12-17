// Institut Cartogràfic Valencià, LiDAR PNOA 2015, MDT 0668, EPSG:25830, CC BY 4.0.
// Native 1 m specimen, centimetre packing; placement and transitions are interpretive.
// See docs/sagunto-miniatura/visita16-espolon-secciones.md.
import {polygonDistance} from './urban-surface.js';
const origin=[-0.28382601929, 39.67724076525], east=[-0.283814372, 39.67724049264], south=[-0.28382637208, 39.67723176509];
const cols=64,rows=47;
const packed="LzpCOk06Zzp3Ooo6nDqoOrY6xDrXOuI68jr6OgY7DDsmOyM7GjseOxo7HzsiOyY7Lzs7O1A7ajt/O587tjvSO9475zsAPPM7DTw+PD08NTw/PEA8OTwkPBw8CTwDPNo7zTseO0Y6NTojOgs69jncOcU5sDmZOWk5RjkrORY5AzlJOlw6azqBOpM6ozqvOro6yTrcOuk6BDsUOxo7KTs0O0Y7UTtOO1A7SjtHO0k7VTthO3I7ijumO8M73Dv8Oxg8LDwpPCY8PjxnPHI8fjx7PIk8lDyRPGM8Rjw6PDM8mTx0PN47zzo+O2w6OzojOgk68znSObc5kDlmOVM5QzkoOWg6ejqSOqM6rTq2OsI60TrkOvg6CjsfOz07TDthO3I7gzuDO4I7hzuAO3k7hzuSO587pju9O9k79DsFPB48NDxQPGE8bTyKPK08vDzDPM48zDzVPM08rDySPIs8hTwuPS49hjwdPJ476zpzOlA6LToTOvI50zm3OZA5ezlhOUE5kTqgOrY6ujrCOss63Tr1Og87GTsuO0Y7YDt5O5g7qDuwO6w7rDurO6k7sTvCO8k7zjvUO+47CzwyPFQ8izyIPIw8nTy2PNA81jzdPOI85zznPOc85DzePMY8xTzUPKw9rD1qPW08CDxwO/I6czpMOio6DTrxOdg5vTmeOYk5YzmbOq86ujrAOs464joAOxc7OTs8O0w7ZjuCO6M7ujvIO8s7zDvOO8872DvjO+87BDw6PHI8oDyrPLE8yTzZPNM8zTzdPOI85TzmPOc86zzzPO486zzrPPY8+zz+PGQ9dj5LPiA+kT1bPAg8tzvfOmQ6VjpNOhw6/jnkOc85zzmlOaA6sTq9Oss63Tr4Oho7MTtCO1M7ZjuAO587wjvXO9876jvtO+s78Dv4Owg8Gzw0PFA8fTyxPM482TzkPO088jz1PO486TzjPOI84TzsPPI88Tz7PAE9KD0zPVg9vj1VPu0+vz46Phg9bzwhPI47EjujOk86Tjo1Oh86/jnkOcY5qzq5OsM61jryOhQ7MztBO047azuDO5k7tzvUO+s7+jsEPAo8BzwVPCg8PDxRPGU8jDyxPMw84DzrPPM89zz1PPI87TzoPOI85TzoPO486TwHPRo9Oj1UPW09jj36PaI+Mz9EP6k+zD0PPbc8VDwAPJE7qzqrOmg6Vzo0Og867jm0OsE61jrpOg47NTs/O1A7ZzuCO5k7sTvJO+M7ADwTPCI8KTxEPGk8tzzWPEo93DzCPNU83DzvPAU9AD3/PAE9+zz5PPA87Tz8PPs8/zwEPRs9Sz1nPYk9rj10PiU/cD+NP4o/LT95Ppw9IT3cPKA8Ljx7Oz07vzqLOmI6PTolOsc63zr2OhA7JztBO1M7Yjt5O4s7qDu7O9o7GTwkPEQ8YTxfPIY8yTyiPSk+bT5uPgs+pz0tPRg9IT0VPQg9DD0IPQ89ET0KPRo9Ej0cPTA9PT1fPY49sj3cPaY+1D+3P6Q/oj/DPy4/MT5VPV89CT37PGA84TubO547ADt0Olw63Tr6OhM7KztCO1w7YDtwO4Y7nTvWO/s7BjwyPEQ8azyWPJs8tTwWPWM+Iz9TP9Q/wz/HP68/wT6wPk8+AT6FPWc9RT03PT49WD1FPVo9aD1tPZI9sj3iPRs+rz/2P/Y/vD/BP9U/8j8kP/Q+rj5fPT09Bj2QPEA8RDwmPAk7tjrtOgY7Hjs8O1A7WTtoO307ljuvO/A7TTxTPGM8aTx/PJ48sjzUPII9XT/gP/g/FEA1QC1AKEAgQPs/4D/4P5I/LT9PPm8+LT4xPsY92j2cPZw9uD3VPfY9iz6UP/Y/AkDjP9U/5T/tP+w/sj++PiA+nT1bPRI9sDyGPFc82DuTO/o6FjsxO0Q7VDtkO3I7jju5O9s7IzxpPG88gjyOPJA8pDzDPBc9sD7CP+g/AkAZQDdASkBSQD9A/j/0P/I/xz+vP0g/vj+AP1g/4z6EPlc+nD49Puk9RT67PgtAHEAOQPQ/8z/+P+M/0D+8P1I/kD4CPr89bT0yPdI8mzxLPPk7AzseOzY7RztfO287jjugO+Y7NzxdPGI8hDyTPJc8nDyiPBs98D1jP8Y/5z8JQCBAN0BDQD1AE0D1P+k/4D/bP9Q/yj/KP8U/vj9rPwc/lz8pPyA/9D46P7E/DEAYQCJACkAAQOE/xz+yP5U/dz/xPmY+Rj4rPuQ9dT0dPd08nzwJOyU7OztdO5k7xDvWO+07LzxpPFc8VjyoPL48qTxEPYU9Gz7BPqc/1j/wPwxAIEApQCxAFkD1P+g/3T/XP9Q/0T/JP7w/rD+cP5M/jD+VP54/oD+kP8M/1D/mP/0/DUALQANA3T+yP5E/cj8/P+A+dT53Pnc+bD7wPYs9zz1EPQw7LjtCO187ozsJPEI8cDyaPKw82DwnPbw9Gz6iPrg+pT5mPoI/5j/wPwxAHkAmQCJAHUD7P+o/4T/ZP9Q/0T/OP8s/xj+4P6E/jz9yP3A/hj+UP5c/qz+2P8s/5z/xP/g/6z/MP5A/az9CP9w+cT50PnY+dz52Pk8+/z00Pjc+DjsvO0o7YzuTO947RjyQPN08ET05PT8+8D5UP3Y/oT+iP3c/DEAGQBNAH0AtQCpALUAOQPY/7z/kP9o/1j/WP9c/1D/PP8o/Yz8pP18/az9hP20/cD+KP5c/jz+lP7k/vT+xP5E/YD8/Pw0/cz5wPnM+dz53PnY+UD4rPig+LD4NOzE7UjttO4k7uDsOPHw82zwkPdo9Gj+kPwRADkARQBdAFkAaQB5AKEAzQD1ANUAlQPs/8j/qP+I/2z/ZP9s/2j/VP9I/pT+lPlo+jz7APgE/Ij84P1A/ZT9iP18/bz9wP2Q/UT8yPxE/rj5tPnA+cz52PnY+Vz40PiE+Hz4gPg87NjtWO3A7kjuwO9g7SDzQPKQ9aT5EP/s/CkAMQA9AFEAZQB5AIEAvQEdARkA3QApA9D/qP+U/3z/YP9k/2j/UP9M/1T8oPyw+0T3YPRA+cT6XPtE+JT86Pzs/OD87PyU/Hj8cP/I+oz5rPms+cD5zPnU+bD5FPiY+HT4YPhY+DTszO1Y7dDuVO7Q71DsIPKQ8oj2UPpo/C0ALQAxAD0AUQBtAHkAgQClAMkAuQB5A9z/sP+U/3j/YP9c/1z/WP9Q/1D/XP+Q+0D3MPdM93z3xPSQ+ZD7LPhU/Dz8QPwo//j77Pvc+zz6bPnQ+cj5vPnM+dj5vPjs+JD4ZPhM+FT4KOyw7TTttO447uDvUO/A7QzwbPQk+Sz//PwtAC0AOQBJAE0AZQBlAFUATQApA+T/vP+c/4T/bP9Y/1D/UP9Y/1T/YP9c/5T3UPc891T3gPe499z33PVs+7T4OP+s+4D7aPts+2j6yPoQ+ez5wPms+eT5xPk0+Lj4cPhc+Ez4TPgI7JjtLO2Y7iTu0O9o79jsQPIw82z0DPwhABkAJQAxADUANQA9ACkAHQARA+z/xP+s/5D/eP9Y/1T/TP9U/1j/WP9g/Hj/ePdM90z3YPeM98D34PQA+Ez57PtI++D7dPso+vD64PqE+ij5yPmQ+XD5sPmQ+Qj4pPhk+FT4SPg8+/TogO0Q7YjuIO6871zv7Oxc8LTy6PUs/uz8KQAhADkANQA5ADUD9P/o//D/1P/A/6j/hP9o/1D/UP9Q/1j/WP9c/8D7fPdI9yz3SPeE97D3yPfo9Bj4WPh8+KT5RPrE+mT6TPqs+oj6HPnQ+XT5VPlU+VD42PiU+GT4TPhA+DT74Oh47QjteO4M7rjvVO/w7FzwvPD49XD5sP+8/HEASQBRAG0AYQP8//D/4P/M/7j/pP+E/2D/UP9Q/1T/VP9Y/2D+lPs49yT3KPdA94j30Pfg9/T0FPg4+Gj4hPis+Mz48Plc+jj6bPpI+fT5gPlU+Tj5CPjQ+Jj4aPhI+Dz4OPvE6GTtAO1w7gDuqO9M79DsUPG08aD02PhM/DUAdQBdAHEA1QBBAA0D+P/U/8D/rP+U/3D/YP9Y/1D/VP9U/1j/IPtw90z3NPcs9zj3lPfE99z37PQA+CT4XPiA+Jz4xPjs+Rj5wPo8+ij5+Pmo+VT5NPkU+NT4oPhw+Ez4PPg8+6DoKOzE7Uzt1O587xjvmOwQ8TTxEPYk+gD/vPwxAJUAqQEVAHkADQPo/8z/vP+o/4z/bP9g/1z/WP9U/1T/VP+894z3bPdQ9zT3QPeA96z30Pfs9/j0KPho+Ij4nPjE+Pj5OPmQ+dj5/Pn0+cT5fPk8+RT44Pi0+Iz4ZPhE+FD7aOgA7JztIO2g7jzuzO9M7CDwQPfM9IT/OP/E/EEAjQC5ARUA8QAZA+T/zP/A/7D/lP98/2j/WP9Q/1T/VPwk/7D3oPd491D3MPco92T3pPfI9+T0DPhM+ID4kPic+Mj5BPlI+Yz5wPnY+dj5xPmI+Uj5FPjo+NT4rPh0+FD4ZPss68TobO0A7XTt5O5o7zDuIPG892j7AP+E//T8WQCxANEA9QD1AC0D+P/k/9T/wP+c/3z/YP9U/1T/XP9g//j3ePd491j3QPcs9zj3ZPeQ97z33PQI+Ej4UPho+JD4vPj4+TT5YPmE+Yj5nPmg+Yj5TPkc+QD4+PjE+HT4XPh4+ujrgOgk7MTtSO2g7gDubO+o8Az5AP/w//T8WQCdAOkA5QDVAL0AOQANAAkABQPg/6z/fP9c/0z/VP9Y/fz7IPc09zz3LPcs9yz3MPdY94D3pPfE9/D0FPgw+Ez4ePio+ND4/Pkc+Tj5TPlY+YD5ePlQ+Sj5EPkI+OT4mPiE+Jz6sOs866DoRO0E7UztqOwY8Tz2MPr4/HUAkQDFAQkBEQD1AL0AfQBJABkAIQAlAAkDxP+A/1z/UP9M/ET/TPc09xz3IPcg9yj3MPc090T3cPeU97z33Pf89CD4PPhk+Jj4zPj0+Qz5IPkw+TT5TPlc+Uz5PPks+Rz4+PjQ+Lj4vPqA6vDrUOu46Fjs8O1k7fDuePI4+2z8GQDlASEBUQFRAR0AlQBdADkAGQApAEkAHQPU/5D/VP9M/1D8NPtk9zz3HPcY9yT3KPco9zT3RPdo94D3oPfA9+j0GPg8+Gz4qPjY+Oz5FPkk+Sz5LPk4+UD5PPk8+Tj5JPkQ+QD45Pjg+iDqoOsI62jr5Ohs7PDtjO307RT33Pp0/SEBcQGxAYkA8QBZAC0AGQAJACUAOQAhA8j/hP9Y/0z/cPuE91z3LPcg9xz3JPck9yj3OPdM92j3gPeU97j34PQQ+Dz4aPiY+LD4zPj8+ST5MPk4+Tj5PPk4+UT5QPkw+Sz5IPkQ+OT5ZOok6qDrDOt06/jodO0M7aTvpO3Q98j6hP21AcUBPQBtAAkD6P/o/9j/9PwBA9z/qP90/1D/UP9M9zz3JPcY9xT3GPcc9yD3JPc090z3YPd495D3tPfo9CD4WPiM+LD4xPjU+PT5EPko+Tj5PPk0+Tz5RPlI+Uz5SPlE+Sz5EPjo6ZTqVOq86yDrbOgA7KTtMO2I7NDyzPco+3T9/QE9A/T/zP+0/7T/rP+o/6T/mP98/1j/BP/0+xD3GPcU9xD3EPcQ9xT3GPck9zT3SPdc93j3mPe89+j0IPhc+Kj4zPjw+QD4+PkE+Rj5KPk4+Tz5QPlM+VD5WPlc+VT5UPk4+9jlPOns6nTq0Os463joKOxs7ODtWO2s8vj2+PglA9T/qP+Y/4z/hP90/3T/bP9g/1T/RPxM/Ej7HPcQ9xD3DPcI9wz3EPcY9xz3MPdE91z3ePek98z39PQg+FD4kPjI+Oz5CPkI+RD5FPkg+Sz5NPlA+Uj5VPlc+Wj5aPlo+Wj6HORg6Qzp6OqQ6wDrOOug6/joWOyc7TzuOPJw9tz7vP94/3j/aP9c/1T/RP9A/zz/OP9A/Qz/NPcc9wz3DPcM9wz3EPcU9xz3IPcs90D3XPeA96j32PQA+Cj4VPiQ+MD46Pj0+Qz5FPkc+SD5SPlM+Uz5VPlc+WT5bPl0+YD5gPg85kjkZOlE6fDrBOr86xTrWOvY6GjtHO7k7pjyyPfc+IUDaP9Q/0D/OP8k/xz/KP80/1D9bPsk9xD3CPcM9wz3EPcQ9xD3HPck9yz3QPdg94z3qPfY9AT4MPho+JT4vPjY+PD5CPkU+Rz5MPlE+Vz5YPlo+XT5ePl4+Xz5hPmI+xDgdOb05KjpROq86qDq3OsY63Dr8OjA7eDvlO4Q8kz00PwRAzz/JP8Y/wD++P8M/yj9PP8I9wT3APcA9wj3EPcQ9xT3EPcc9yT3MPdE92D3fPeg98z0BPg0+Gz4nPi8+ND47PkE+RD5JPk4+Uz5YPlw+YD5hPmI+Yz5jPmQ+ZT6zOKo4UDnoOTk6ZjqAOos68DrPOuM6DztOO4E7rTsmPNY9gj/ZP8M/vT+3P64/sT+SPsg9wT3BPcQ9xT3LPc09xz3GPcM9xj3KPc890j3XPd495j3xPf49Cz4aPig+MT4zPjk+QD5FPkw+Uj5XPlw+Xz5jPmk+aT5qPmo+az5sPpw4nDjXOHE5CjoxOkY6hjoNO+E61Dr6Ojc7cDuVO6w7hDwuPr4/xT+5P64/pD+mP8A/ND5ZPsc9zj3TPeE93j3QPcg9xz3FPcw90D3TPdc93j3oPfI9/T0KPho+KT4wPjQ+OD5BPlU+XT5dPl8+YT5mPmo+bj5vPnA+cD5zPnQ+hDiJOKg4+TiROWQ56TmjOq46wzrLOto6EztRO4Y7nTuvO9U8Zz6hP6A/qj+bP5A/mT9MP+Y+Tj7tPfM9/j33Pd491D3RPc89zT3SPdU92T3hPek98j3/PQ4+HD4oPi0+MT45PlA+XT5lPmo+bD5qPmw+dD51PnU+dj53Pnk+ez5TOHE4kzi8OOo4AzlnOT86vTq5Or46yjr5Oks7cDuPO6U7uTsvPWw+CD97P5g/iD+EP4Q/az9hP40+sz45Ph4+Aj7xPeM94T3WPdQ92T3dPeM96j3zPQI+Dz4cPiQ+Kz4xPjs+SD5XPmg+bj5zPng+dz54Pns+ej58Pn4+gD5/Ph04OjhoOJ445zjlOMk5CDpZOqA6xDrOOt06ITtSO2o7jjuiO+s7ST27PiQ/cz+FP3c/cz9wP14/Lj/LPpY+Zj5FPiY+Ej7+Pes92j3cPeM95z3tPfY9Az4PPhs+Ij4pPjA+Pj5PPl8+Zz5sPnU+fj6BPoc+gD59Pn8+gj6DPoU+5jcEOFE4hTirOPM4UDlzOTs6djqdOrs64DoGOyo7TzteO3k7jjs0PD89pT77Pns/cD9lP2E/Vj8xPxA/Az/MPpY+eD5KPig+BT71Pek97D3uPfA9+z0GPhE+Gj4fPig+Lj41Pj8+Vj5jPmk+dz58Pog+hT6BPn8+fz6APoI+hT66N9M3ajiROJ44AjkIOQo56zk2OnU6kzq4OuM6/zowO047YDuFO5I7bjynPZo+Ez9qP1k/VT9KPz8/Mj8jPxE/5j7LPpY+aT46Ph8+CT7+Pfg9/D0CPgo+FD4bPiA+Jz4sPi4+OD5HPls+ZT52PoA+fj6DPoI+hT6APn0+fz6BPq83uTdbOKk40DjWOMo4ljmKOeg5PjqAOo86qDrfOgg7JztOO387nDvCO7A8zT0CP1E/Tz9IP0A/ND8mPxo/DT8AP/Q+1D7KPpQ+WT46PiM+HD4PPhQ+Ez4ZPh8+Iz4oPiw+Lj4yPj4+SD5SPmM+bz52Pn4+hz6DPnw+dz56Pn8+fTfQNx84ZDiJOJI4pTi/OOQ4AzkWOl06bTqHOrg65zoHOyE7Ujt+O547XjzuPb4+QT9EP0A/Oj8tPx8/Ez8HP/s+8j7qPt8+0j6jPnU+XD48Pi8+Ij4gPiM+Jj4qPis+LT4uPjA+Nj5APkk+WD5mPnA+eT5/Pn0+cz5yPnQ+eT5bN6c36Tf0N2s4eDi4OMo4zTjsODE5EDpBOmU6izrHOuU6+jocO0Q7gjvFPNc+Hz81PzM/MT8xPys/Gj8OPwQ/+D7uPuM+0z7IPrs+oT6NPmQ+UD5BPjE+Mj4zPjI+Mj4wPi8+Lj4yPjg+Rj5PPls+ZT5rPmw+aj5oPmg+az5xPg==";
const outline=[[[24.49,45.0],[27.5,43.7],[27.97,41.5],[23.87,37.5],[25.52,36.5],[26.22,33.5],[34.5,20.27],[36.12,16.0],[37.5,15.19],[47.5,17.25],[50.5,16.66],[54.5,13.33],[53.57,10.0],[49.5,6.56],[46.5,7.7],[44.58,12.0],[42.5,12.98],[39.5,12.25],[38.5,12.99],[36.5,11.45],[23.5,9.11],[20.5,10.42],[17.5,15.33],[13.5,15.46],[11.83,16.5],[11.49,21.5],[12.71,23.5],[10.06,29.5],[18.5,38.84],[24.0,43.33]],[[33.4,12.6],[41.3,13.9],[49.5,16.8],[58,27.4],[56,30.6],[48.1,23.9],[39.3,19.2],[32.6,18.1]]];

const wallFootprint=[{"x":36.213,"z":11.243},{"x":22.64,"z":7.566},{"x":20.217,"z":10.928},{"x":18.082,"z":15.27},{"x":16.617,"z":14.526},{"x":15.209,"z":14.235},{"x":12.732,"z":14.677},{"x":11.747,"z":16.151},{"x":11.688,"z":18.475},{"x":12.298,"z":20.457},{"x":13.262,"z":21.972},{"x":14.192,"z":22.621},{"x":12.743,"z":23.81},{"x":11.32,"z":26.164},{"x":10.647,"z":28.029},{"x":12.66,"z":30.979},{"x":24.315,"z":43.614},{"x":22.638,"z":47.476},{"x":22.796,"z":49.005},{"x":24.354,"z":50.28},{"x":29.736,"z":51.639},{"x":36.783,"z":53.014},{"x":85,"z":61},{"x":85,"z":-28}];
const retaining=[{"x":23.699999999953434,"z":37.59999999962747},{"x":27.25,"z":31.84999999962747},{"x":31.400000000023283,"z":24.299999999813735},{"x":35.15000000002328,"z":17.75}];
let elevations;
const limit=(v,min,max)=>Math.max(min,Math.min(max,v));
export function createEspolonGround(project){
 const o=project(...origin),e=project(...east),s=project(...south);
 const a=e.x-o.x,b=s.x-o.x,c=e.z-o.z,d=s.z-o.z,delta=a*d-b*c;
 const world=(u,v)=>({x:o.x+a*u+b*v,z:o.z+c*u+d*v});
 const corners=[world(0,0),world(cols,0),world(0,rows),world(cols,rows)];
 const bounds={minX:Math.min(...corners.map(p=>p.x)),maxX:Math.max(...corners.map(p=>p.x)),
  minZ:Math.min(...corners.map(p=>p.z)),maxZ:Math.max(...corners.map(p=>p.z))};
 const uv=(x,z)=>{const u=x-o.x,v=z-o.z;return [(d*u-b*v)/delta,(a*v-c*u)/delta];};
 const rings=outline.map(q=>q.map(([u,v])=>({x:u,z:v})));
 function survey(u,v){
  if(!elevations){const raw=atob(packed),view=new DataView(new ArrayBuffer(raw.length));
   for(let i=0;i<raw.length;i++)view.setUint8(i,raw.charCodeAt(i));
   elevations=Int16Array.from({length:cols*rows},(_,i)=>view.getInt16(i*2,true));}
  const x=limit(u-.5,0,cols-1),z=limit(v-.5,0,rows-1),ix=Math.min(cols-2,Math.floor(x)),iz=Math.min(rows-2,Math.floor(z)),k=iz*cols+ix;
  const fx=x-ix,fz=z-iz,ya=elevations[k],yb=elevations[k+1],yc=elevations[k+cols],yd=elevations[k+cols+1];
  return ((ya+(yb-ya)*fx)*(1-fz)+(yc+(yd-yc)*fx)*fz)*.01;
 }
 function edgeDistance(x,z,ring){
  let nearest=Infinity;
  for(let i=0,k=ring.length-1;i<ring.length;k=i++){
   const a=ring[k],b=ring[i],dx=b.x-a.x,dz=b.z-a.z,u=limit(((x-a.x)*dx+(z-a.z)*dz)/(dx*dx+dz*dz),0,1);
   nearest=Math.min(nearest,Math.hypot(x-a.x-u*dx,z-a.z-u*dz));
  }
  return nearest;
 }
 function grade(x,z,raw){
  if(x<=bounds.minX||x>=bounds.maxX||z<=bounds.minZ||z>=bounds.maxZ)return raw;
  const [u,v]=uv(x,z);
  if(u<=0||v<=0||u>=cols||v>=rows)return raw;
  // Stop the raised platform at the defensive footprint, not beyond the
  // outer face. The final mesh then meets it from inside the wall thickness.
  if(polygonDistance(u,v,wallFootprint)>1e-6)return raw;
  const outer=limit(edgeDistance(u,v,wallFootprint)/1.20,0,1);
  let retainingLimit=1,chain=0;
  const smooth=t=>{const x=limit(t,0,1);return x*x*(3-2*x);};
  for(let i=1;i<retaining.length;i++){
   const a=retaining[i-1],b=retaining[i],dx=b.x-a.x,dz=b.z-a.z,len=Math.hypot(dx,dz),start=chain;
   chain+=len;
   const p=((u-a.x)*dx+(v-a.z)*dz)/(len*len);
   if(p<0||p>1)continue;
   const distance=(dx*(v-a.z)-dz*(u-a.x))/len;
   // The original taper left a low strip just behind the interior lining.
   // Widen the platform support only opposite the three measured sections,
   // under the back of the existing crest. The outer face and floor stay fixed.
   const station=start+p*len,contact=smooth((station-3.1)/2.0)*smooth((19.5-station)/2.1);
   const innerStart=-1.75+.70*contact,outerStop=-.45-.29*contact;
   const endWeight=limit((i===1?p*len:i===retaining.length-1?(1-p)*len:2)/1.25,0,1);
   if(distance>innerStart)retainingLimit=Math.min(retainingLimit,1-endWeight*(1-limit((outerStop-distance)/(outerStop-innerStart),0,1)));
  }
  const distance=Math.min(...rings.map(r=>polygonDistance(u,v,r))),collar=2.75;
  if(distance>=collar)return raw;
  const h=survey(u,v);
  // Only restore the lost platform; do not lower or level the existing rock.
  // Max-cap blend is idempotent and goes to zero at the outer border.
  const taper=Math.max(0,1-distance/collar),allowance=8.5*(1-taper*taper);
  return Math.max(raw,h-allowance-9*(1-Math.min(outer,retainingLimit)));
 }
 return {bounds,grade,heightAt:(x,z)=>survey(...uv(x,z)),uv};
}
