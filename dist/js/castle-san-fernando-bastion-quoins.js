// Read the large stones at the two visible edges of the northern bastion
// from San Fernando. The return is drawn only on the edge nearest the gate;
// elevations, widths and relief describe the photographed appearance.
export function appendSanFernandoBastionQuoins(pier,north,south){
  const front=-4.4, courses=[
    [.70,1.20,.47,.38],[1.40,1.92,.66,.27],[2.12,2.57,.42,.43],
    [2.77,3.39,.60,.28],[3.58,4.14,.47,.44],[4.39,4.88,.63,.24],
    [5.12,5.69,.41,.40],[5.96,6.51,.59,.24],[6.76,7.30,.46,.39],
    [7.54,7.89,.54,.27]
  ];
  for(const [i,[low,high,long,short]] of courses.entries()){
    const shade=.91+(i%4)*.036, d=.047+(i%3)*.008;
    pier(south-long,south+d,front-d,front+.038,low,high,'worn-ashlar',shade);
    pier(south-.026,south+d,front+.038,front+short,low,high,'worn-ashlar',shade-.025);
    // On the far edge only the exposed face is documented. Avoid mirroring
    // the near corner or continuing it on the unseen side.
    const a=long*(i%3===0?1.13:.78), y=low+(i%2?.13:-.09);
    pier(north+.018,north+a,front-d+.004,front+.026,y,high+(i%2?.035:-.04),'worn-ashlar',shade-.035);
  }
}
