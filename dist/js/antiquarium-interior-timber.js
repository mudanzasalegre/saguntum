// Internal joinery photographed by Xavier de Jauréguiberry (23-08-2017)
// and the west window in TRIKINEITOR (09-01-2018). Visible architecture,
// not an inventory of timber or proof of the current interior arrangement.
export function buildAntiquariumInteriorTimber({box,beam,length,depth,roofY}) {
  const centre=depth(0)*.5,joinery='gallery-timber';
  // Five recessed timber pieces in front of the existing iron grille.
  // Leave the glazing transparent in the model and do not close the aperture.
  for(const s of [-1,1])box(joinery,.18,1.625,centre+s*.575,.105,1.45,.086,.78);
  for(const y of [.949,1.625,2.297])box(joinery,.18,y,centre,.105,.087,1.08,.78);
  // A low wall plate plus a sequence of knee braces under the main rafters.
  // Braces are read as a rhythm in the photo; their number and offsets are
  // illustrative. The lower part remains well above exhibits and aisle.
  const at=(u,delta)=>depth(u)-delta;
  const seat=u=>roofY(at(u,.24))-1.22;
  const from=.16+(length-.32)*3/27,to=.16+(length-.32)*27/27;
  beam(joinery,[from,seat(from)+.045,at(from,.31)],[to,seat(to)+.045,at(to,.31)],.138,.118,.91);
  for(let i=3;i<27;i+=3){
    const u=.16+(length-.32)*i/27;
    const back=at(u,.27),tip=at(u,1.46),foot=seat(u);
    // Straight through-post and the diagonal visible above the rear displays.
    const head=roofY(back)-.075;
    box(joinery,u,(head+foot)/2,back,.14,head-foot,.15,.94);
    beam(joinery,[u,foot+.15,back-.045],[u,roofY(tip)-.15,tip],.133,.151,.93);
  }
}
