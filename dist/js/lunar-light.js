// A fixed marine moon for orientation, independent of the civil date.
// The cloud transmission applies to the whole disc as well as the halo.
export const moonGLSL=`
vec3 lunarLight(vec3 d,vec3 moon,float visibility){
  float mu=clamp(dot(d,moon),0.,1.);
  float disc=smoothstep(.999976,.999991,mu);
  return vec3(.73,.84,1.)*visibility*(2.5*disc+.105*pow(mu,1250.)+.028*pow(mu,55.));
}`;
