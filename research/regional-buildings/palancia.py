"""Riverside walks. ICV 2025, the two OSM cycleways and the inland DTM.

The slope of a five-metre bare-earth raster spans several metres onto
the street. X and Z follow the top edge of the walk. The third value is
an inferred continuation of the adjacent dry ground, below the paving.
"""
import math
from shapely.geometry import LineString, Point, Polygon

WEST = [
    [3526.2,-1057.29,45.83],[3544,-1051.65,45.81],[3564,-1045.1,45.72],
    [3602,-1032.79,45.12],[3625,-1025.56,44.98],[3650,-1017.44,44.94],
    [3690,-1004.46,44.61],[3725,-993.46,43.98],[3765,-980.45,43.86],
    [3785,-974.08,43.72],[3812,-965.43,43.26],[3827,-960.71,43.08],
    [3840,-962.75,43.06],[3849.1,-964.07,43.05]
]
EAST = [
    [3863.67,-957.5,43.05],[3872.6,-948.38,42.71],[3885.06,-943.29,42.30],
    [3898,-940.29,42.03],[3913,-935.74,41.76],[3935,-927.18,41.33],
    [3957,-919.28,40.46],[3976,-912.04,39.99],[4002,-902.35,39.93],
    [4042,-887.35,39.78],[4076,-874.74,39.15],[4101,-865.16,38.94],
    [4121,-858.35,38.89],[4137,-852.17,38.86],[4153.71,-845.56,38.8]
]
# Keep at least a path half-width outside the mapped centreline.
for p in EAST[6:]:
    p[1] -= 2.19
TORRES = [
    [2882,-1016,47.31],[2896,-1033,47.02],[2924,-1054,46.94],
    [2944,-1069,46.94],[2968,-1082,46.96],[2983,-1088.3,47],
    [2994,-1092.32,47.07]
]
CENTRE = [
    [3002,-1094.11,47],[3028,-1099.65,46.57],[3051,-1101.3,46.18],
    [3074,-1101.5,46.09],[3108,-1099.94,45.91],[3144,-1098.73,45.25],
    [3185,-1096.31,45],[3226,-1094.1,44.98],[3279,-1093.76,44.97],
    [3348,-1089.26,45.31],[3385,-1087.59,45.83],[3420,-1084.16,45.96],
    [3455,-1079.97,46.74],[3480,-1073.4,46.94],[3503,-1067.53,46.47]
]
NORTH1 = [
    [2784,-1119.22,50.84,-1],[2791,-1124.81,50.96],[2828,-1152.3,50.96],
    [2867.2,-1181.3,50.98],[2884,-1187.97,50.98],[2911,-1199.8,50.96],
    [2938,-1210.7,50.96],[2947,-1211.35,50.94],[2955,-1207.28,50.95],
    [2968.79,-1203.6,50.65]
]
NORTH2 = [
    [2975.67,-1204.03,50.62,-1],[2981,-1206.28,50.89],[2987,-1210.8,50.86],
    [2991.76,-1219.98,50.44],[3009,-1220.35,50.29],[3041,-1219.45,50.06],
    [3084,-1217.85,50],[3132,-1215.69,50],[3186,-1212.58,49.92],
    [3230,-1210.78,49.27],[3275,-1212.37,48.93],[3338,-1213.89,48.12],
    [3394,-1213.56,47.78],[3445,-1213.9,47.03]
]
# An optional fourth entry sets the direction from the wall towards town.
EDGES = [WEST,EAST,TORRES,CENTRE,NORTH1,NORTH2]
def bank_dir(row):
    return -1 if len(row[0])>3 and row[0][3]<0 else 1

CIRCLES = {30477633,261713618,1291000559,1291000560,1291000561,1291000562,1365046486,
           144777753,1291000573,1291000574,1291000575,1291000576,1291000577,1291000578,
           1291000579,77449234,*range(1288640997,1288641005),163690325,*range(1291000592,1291000604)}
APPROACH = {30477635,113712357,30477637,113712356,144777751,708132023,
            163690308,554575447,1429458162,1330191731,163690309,1093754831}
# Outer and inner radii of the three paved rings.
ISLANDS = [((3546.85,-1218.92),24.38,15.10), ((3896.24,-1102.12),22.90,12.74),
           ((3847.21,-938.28),17.57,9.12),
           ((2760.29,-1097.02),16.33,9.89), ((2966.12,-1226.25),23.14,14.67)]


def path(row):
    return LineString([p[:2] for p in row])


def pavement():
    return [path(edge).buffer(width*bank_dir(edge),single_sided=True)
            for edge,width in zip(EDGES,[15.7,11.9,12.1,13.2,14.8,13.45])]+[
            LineString([(2999.3,-1088.3),(2998,-1093.2)]).buffer(3.84,quad_segs=2),
            LineString([(2972,-1200.4),(2969.5,-1211.67)]).buffer(3.85,quad_segs=2)]


def channel():
    # Keep the near-vertical revetment. Leave the actual channel and the
    # lower trail below it free, including the opening beside each bridge.
    return [Polygon([p[:2] for p in row]+[(p[0],p[1]-13*bank_dir(row)) for p in reversed(row)]) for row in EDGES]


def rails(fixture):
    for row in EDGES:
        line=path(row)
        count=round(line.length/2.39)
        for i in range(count):
            u=(i+.5)*line.length/count
            a,b=line.interpolate(u-1),line.interpolate(u+1)
            angle=math.atan2(b.y-a.y,b.x-a.x)
            pt=line.interpolate(u)
            x,z=pt.x-.23*bank_dir(row)*math.sin(angle),pt.y+.23*bank_dir(row)*math.cos(angle)
            if fixture.ground.distance(Point(x,z))<.32:
                continue
            fixture.items.append(('rail',x,z,angle))
            fixture.block('rail',x,z,.35)
    for i,((x,z),_,r) in enumerate(ISLANDS):
        if i==4:
            # Keep the axial paths through the planted crown clear.
            for j in range(8):
                t=(j+.5)*math.pi/4-.212
                fixture.items.append(('light-disc',x+(r-2.9)*math.cos(t),z+(r-2.9)*math.sin(t),t))
        elif i==0:
            # Four radial flower beds and a low planted perimeter.
            for j in range(4):
                t=j*math.pi*.5+.35
                for d in (4.6,6.1,7.6):
                    fixture.items.append(('roundBush',x+d*math.cos(t),z+d*math.sin(t),t))
        else:
            fixture.items.append(('islandTree',x,z,i*1.1))
            for j in range(11 if i==1 else 6):
                a=j*2*math.pi/(11 if i==1 else 6)
                fixture.items.append(('roundBush',x+r*.62*math.cos(a),z+r*.62*math.sin(a),a))


# The cadastral median is almost 24 m wide. The pink promenade and
# the unpaved strip along it have a different alignment from the road.
# West of the school a kink joins the footway at the railway end.
WALK = [(2913.9,-1577.85),(2930.56,-1579.38),(2931.85,-1565.5),
        (2943.91,-1444.02),(2956.64,-1315.34),(2961.42,-1267.42),(2963.68,-1244.63)]
RED = [(2913.9,-1577.85),(2931.01,-1579.46),(2931.6,-1570.68),
       (2925.1,-1570.22),(2937.67,-1443.3),(2950.61,-1314.78),(2955.41,-1266.76),
       (2961.7,-1267.45),(2963.68,-1244.63)]
CROSS = [[(2931.67,-1566.42),(2950.91,-1568.13)],[(2927.48,-1442.62),(2962.31,-1445.49)],
         [(2940.17,-1313.8),(2974.63,-1316.83)],[(2944.86,-1265.77),(2979.21,-1269.38)]]
def median():
    return LineString(WALK[1:]).buffer(11.62,cap_style=2,join_style=2)


def agermanats(beds,layers,clean,union):
    # The short walk to the footbridge has a separate path and a planting
    # bed to either side. Never replace a marked crossing or the road.
    core=beds.pop('agermanats',None)
    if core is None:
        return
    paths=union([LineString(row).buffer(2.03,quad_segs=3,join_style=2) for row in [RED]+CROSS])
    red=clean(core.intersection(paths))
    main=LineString(WALK[1:]).buffer(1.71,cap_style=2,join_style=2)
    sand=clean(core.intersection(main.difference(paths)))
    # Double edge of clipped hedge along the west promenade.
    belt=LineString(RED[3:7]).buffer(3.82,cap_style=2)
    planted=clean(core.intersection(belt.difference(union([paths,main]))))
    field=clean(core.difference(union([red,sand,planted])))
    layers['rose']=union([layers.get('rose',Polygon()),red])
    layers['cream']=union([layers['cream'],sand])
    layers['garden']=union([layers['garden'],planted])
    layers['earth']=union([layers['earth'],field])


def trees(fixture):
    for i,(p,q) in enumerate(zip(WALK[2:],WALK[3:])):
        line=LineString([p,q])
        theta=math.atan2(q[1]-p[1],q[0]-p[0])
        def offset(t,r,a=0):
            pt=line.interpolate(t)
            return pt.x+math.sin(theta)*r,pt.y-math.cos(theta)*r,theta+a
        for j in range(5,round(line.length)-3,8):
            for r in [2.83,8.37]:
                fixture.put('plane' if j%3==0 else 'small',offset(j,r),.54,5.17,True)
            if j%3==1:
                fixture.put('light-disc',offset(j,-3.18,-math.pi*.5),.13,18.75,True)
            if j%3==2:
                fixture.put('bench',offset(j,4.94,math.pi*.5),.81,16,True)
        for t in range(4,round(line.length)-2,3):
            for r in ([-9.16,-3.10] if i<3 else [-7.3,6.36]):
                fixture.put('hedge',offset(t,r),.342,2.025,True)
