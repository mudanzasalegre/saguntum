// Sagunto ICV 2024/25: the seven light roof spines are in three groups.
// Coordinates below are readings in the longitudinal/cartographic frame, not
// a survey of pillar feet. Cross registration remains in the activity band
// so the clear pedestrian strip, retaining edge and cycle route are unchanged.
export const paseoCentre=s=>-1-(s+125)*2.1/592.29;
export const paseoFloor=s=>s< -30?1.8+(s+125)*3.8/95:s<367.29?5.6:5.6+(s-367.29)*3.2/100;
export const roofTrace=[
 {g:1,h:7.2,slats:75,knots:[[-18,4],[-13,4.7],[-4,-2.1],[-1,-2.4],[15,3.8],[20,3.8]],posts:[-14,-6,4,13]},
 {g:1,h:8.3,slats:119,knots:[[16,-.7],[21,-1.7],[40,5.9],[43,5.4],[52,-1.8],[55,-1.7],[68,3.5],[72,4],[76,3]],posts:[24,36,51,67]},
 {g:2,h:9.4,slats:75,knots:[[122,-.9],[127,-1.7],[144,5.1],[147,5.2],[156,-1.6],[160,-1.3]],posts:[125,132,147,157]},
 {g:2,h:7.8,slats:85,knots:[[132,-2.7],[137,-2.1],[147,-9],[150,-9.5],[167,-2.6],[172,-3],[175,-3.6]],posts:[135,145,155,168]},
 {g:2,h:10.2,slats:71,knots:[[175,-2.5],[179,-2.5],[195,5],[198,4.7],[207,-2.3],[211,-2.4]],posts:[178,188,198,207]},
 {g:3,h:8.6,slats:76,knots:[[290,-3.2],[295,-3.5],[313,3.9],[315,4.1],[326,-3.2],[329,-3.1]],posts:[296,307,317,325]},
 {g:3,h:7,slats:99,knots:[[327,2.4],[332,2.7],[349,-4.4],[352,-5],[361,1.9],[362,2.1],[379,-3.6],[383,-3.3]],posts:[333,344,358,377]},
].map(({knots,...r})=>({...r,knots:knots.map(([s,c])=>[s,paseoCentre(s)+.52*c-6.15]),start:knots[0][0],end:knots.at(-1)[0]}));
export const canopyHalfWidth=3.75,atSpine=(spine,s)=>{
 const i=spine.findIndex(k=>k[0]>=s);
 if(i<=0)return spine[i<0?spine.length-1:0][1];
 const [a,c]=spine[i-1],[b,d]=spine[i];
 return c+(d-c)*(s-a)/(b-a);
};

// Mapped present support axes come from coast-pier.json; dimensions below
// describe the documented structural type in the same scene frame.
export const tripodProfile={
 top:3.15,bottom:-10,radius:.381,
 heads:[[-.63,-1.1],[-.63,1.1],[1.27,0]],
 cap:[[-3.55,4.15],[3.55,4.15],[3.55,3.45],[1.8,3.15],[1.8,2.75],[-1.8,2.75],[-1.8,3.15],[-3.55,3.45]],
 halfDepth:.85
};
export const transitionProfile={mainOffset:-2.4,pairOffset:4.1,pairHead:.35,pairFoot:3.5};
